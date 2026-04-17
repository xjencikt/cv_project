import logging
from typing import Literal

from fastapi import APIRouter, Depends, Header, HTTPException, Request, status
from pydantic import BaseModel
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from app.api.deps import get_current_user
from app.config import settings
from app.db.database import get_db
from app.models.optimization import Payment
from app.models.user import User
from app.services import stripe_service

logger = logging.getLogger(__name__)

router = APIRouter(prefix="/api/payments", tags=["payments"])


# ---------------------------------------------------------------------------
# Pydantic schemas
# ---------------------------------------------------------------------------

class CheckoutRequest(BaseModel):
    product: Literal["payg", "pro"]


class CheckoutResponse(BaseModel):
    checkout_url: str


# ---------------------------------------------------------------------------
# Routes
# ---------------------------------------------------------------------------

@router.post("/checkout", response_model=CheckoutResponse)
async def create_checkout(
    body: CheckoutRequest,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    """Create a Stripe Checkout Session and return the redirect URL."""
    if not current_user.email_verified:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail={
                "error": "email_not_verified",
                "message": "Please verify your email address before making a purchase.",
            },
        )

    if body.product == "payg":
        price_id = settings.STRIPE_PRICE_ID_PAYG
        mode = "payment"
    else:
        price_id = settings.STRIPE_PRICE_ID_PRO
        mode = "subscription"

    success_url = f"{settings.FRONTEND_URL}/dashboard?payment=success"
    cancel_url = f"{settings.FRONTEND_URL}/profile?payment=cancelled"

    session = await stripe_service.create_checkout_session(
        user_id=str(current_user.id),
        price_id=price_id,
        mode=mode,
        success_url=success_url,
        cancel_url=cancel_url,
        customer_id=current_user.stripe_customer_id or None,
    )

    checkout_url = session.get("url")
    if not checkout_url:
        raise HTTPException(
            status_code=status.HTTP_502_BAD_GATEWAY,
            detail="Failed to create Stripe checkout session.",
        )

    return CheckoutResponse(checkout_url=checkout_url)


@router.post("/webhook", status_code=status.HTTP_200_OK)
async def stripe_webhook(
    request: Request,
    stripe_signature: str = Header(alias="stripe-signature", default=None),
    db: AsyncSession = Depends(get_db),
):
    """Receive and process Stripe webhook events.

    This endpoint is public (no JWT auth required). The Stripe signature
    header is verified against the webhook secret to ensure authenticity.
    """
    if stripe_signature is None:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Missing Stripe-Signature header.",
        )

    payload = await request.body()

    try:
        event = await stripe_service.handle_webhook_event(
            payload=payload,
            sig_header=stripe_signature,
        )
    except Exception as exc:
        logger.warning("Stripe webhook signature verification failed: %s", exc)
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Invalid webhook signature.",
        )

    event_type = event.get("type")
    event_data = event.get("data", {}).get("object", {})

    logger.info("Stripe webhook received: %s", event_type)

    if event_type == "checkout.session.completed":
        session_obj = event_data
        metadata = session_obj.get("metadata", {})
        user_id_str = metadata.get("user_id")
        payment_status = session_obj.get("payment_status")
        mode = session_obj.get("mode")  # "payment" or "subscription"
        stripe_session_id = session_obj.get("id", "")
        amount_total = session_obj.get("amount_total", 0)  # cents

        if not user_id_str:
            logger.warning("Webhook checkout.session.completed missing user_id in metadata")
            return {"status": "ok"}

        import uuid as _uuid

        try:
            user_uuid = _uuid.UUID(user_id_str)
        except ValueError:
            logger.warning("Invalid user_id in Stripe metadata: %s", user_id_str)
            return {"status": "ok"}

        result = await db.execute(select(User).where(User.id == user_uuid))
        user = result.scalar_one_or_none()

        if user is None:
            logger.warning("User not found for Stripe metadata user_id: %s", user_id_str)
            return {"status": "ok"}

        if mode == "payment" and payment_status == "paid":
            # PAYG — add 10 credits
            user.credits += 10
            db.add(user)

            payment = Payment(
                user_id=user.id,
                amount=amount_total,
                type="credit",
                stripe_id=stripe_session_id,
            )
            db.add(payment)
            logger.info("Added 10 credits to user %s", user_id_str)

        elif mode == "subscription":
            # Pro subscription — store subscription ID and clear any pending cancellation
            user.plan = "pro"
            user.subscription_ends_at = None
            subscription_id = session_obj.get("subscription")
            if subscription_id:
                user.stripe_subscription_id = subscription_id
            db.add(user)

            payment = Payment(
                user_id=user.id,
                amount=amount_total,
                type="subscription",
                stripe_id=stripe_session_id,
            )
            db.add(payment)
            logger.info("Set plan=pro for user %s (sub=%s)", user_id_str, subscription_id)

        # Store Stripe customer ID if provided
        customer_id = session_obj.get("customer")
        if customer_id and not user.stripe_customer_id:
            user.stripe_customer_id = customer_id
            db.add(user)

    elif event_type == "customer.subscription.deleted":
        # Subscription fully expired — downgrade to free
        subscription_id = event_data.get("id")
        if subscription_id:
            result = await db.execute(
                select(User).where(User.stripe_subscription_id == subscription_id)
            )
            user = result.scalar_one_or_none()
            if user:
                user.plan = "free"
                user.stripe_subscription_id = None
                user.subscription_ends_at = None
                db.add(user)
                logger.info("Downgraded user %s to free (sub %s deleted)", str(user.id), subscription_id)

    return {"status": "ok"}


@router.post("/cancel-subscription", status_code=status.HTTP_200_OK)
async def cancel_subscription(
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    """Cancel the Pro subscription at end of current billing period."""
    if current_user.plan != "pro":
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="No active Pro subscription to cancel.",
        )
    if not current_user.stripe_subscription_id:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="No Stripe subscription found. Contact support.",
        )
    if current_user.subscription_ends_at:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Subscription is already scheduled for cancellation.",
        )

    subscription = await stripe_service.cancel_subscription_at_period_end(
        current_user.stripe_subscription_id
    )

    # Record when access ends
    import datetime as _dt
    cancel_at = subscription.get("current_period_end")
    if cancel_at:
        current_user.subscription_ends_at = _dt.datetime.fromtimestamp(
            cancel_at, tz=_dt.timezone.utc
        )
        db.add(current_user)
        logger.info(
            "Subscription %s set to cancel at %s for user %s",
            current_user.stripe_subscription_id,
            current_user.subscription_ends_at,
            str(current_user.id),
        )

    return {"ends_at": current_user.subscription_ends_at}

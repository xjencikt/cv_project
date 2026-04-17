from typing import Optional

import stripe

from app.config import settings

stripe.api_key = settings.STRIPE_SECRET_KEY


async def create_customer(email: str) -> str:
    """Create a Stripe customer and return the customer ID.

    Args:
        email: Customer's email address.

    Returns:
        Stripe customer ID string.
    """
    customer = stripe.Customer.create(email=email)
    return customer.id


async def create_checkout_session(
    user_id: str,
    price_id: str,
    mode: str,
    success_url: str,
    cancel_url: str,
    customer_id: Optional[str] = None,
) -> dict:
    """Create a Stripe Checkout Session.

    Args:
        user_id: Internal user ID to attach to session metadata.
        price_id: Stripe Price ID for the product.
        mode: Either "payment" (one-time) or "subscription".
        success_url: URL to redirect to on success.
        cancel_url: URL to redirect to on cancellation.
        customer_id: Optional existing Stripe customer ID.

    Returns:
        Dict with at least "id" and "url" keys.
    """
    session_params: dict = {
        "line_items": [
            {
                "price": price_id,
                "quantity": 1,
            }
        ],
        "mode": mode,
        "success_url": success_url,
        "cancel_url": cancel_url,
        "metadata": {"user_id": user_id},
        "allow_promotion_codes": True,
    }

    if customer_id:
        session_params["customer"] = customer_id
    else:
        session_params["customer_creation"] = "always" if mode == "payment" else None

    # Remove None values
    session_params = {k: v for k, v in session_params.items() if v is not None}

    session = stripe.checkout.Session.create(**session_params)

    return {
        "id": session.id,
        "url": session.url,
        "status": session.status,
        "payment_status": getattr(session, "payment_status", None),
    }


async def cancel_subscription_at_period_end(subscription_id: str) -> dict:
    """Set a subscription to cancel at the end of the current billing period."""
    subscription = stripe.Subscription.modify(
        subscription_id,
        cancel_at_period_end=True,
    )
    return dict(subscription)


async def handle_webhook_event(payload: bytes, sig_header: str) -> dict:
    """Verify and parse an incoming Stripe webhook event.

    Args:
        payload: Raw request body bytes.
        sig_header: Value of the Stripe-Signature header.

    Returns:
        Parsed Stripe Event as a dict.

    Raises:
        stripe.error.SignatureVerificationError: If signature is invalid.
        ValueError: If the payload is malformed.
    """
    event = stripe.Webhook.construct_event(
        payload=payload,
        sig_header=sig_header,
        secret=settings.STRIPE_WEBHOOK_SECRET,
    )
    return dict(event)

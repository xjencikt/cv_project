import asyncio
import logging
import smtplib
from email.mime.multipart import MIMEMultipart
from email.mime.text import MIMEText

from app.config import settings

logger = logging.getLogger(__name__)


async def send_email(to: str, subject: str, html: str) -> None:
    """Send an HTML email via SMTP in a thread so it doesn't block the event loop."""
    if not settings.SMTP_HOST or not settings.SMTP_USER:
        logger.warning("SMTP not configured — skipping email to %s (subject: %s)", to, subject)
        return

    def _send() -> None:
        msg = MIMEMultipart("alternative")
        msg["Subject"] = subject
        msg["From"] = settings.SMTP_FROM or settings.SMTP_USER
        msg["To"] = to
        msg.attach(MIMEText(html, "html"))

        with smtplib.SMTP(settings.SMTP_HOST, settings.SMTP_PORT) as server:
            server.ehlo()
            server.starttls()
            server.login(settings.SMTP_USER, settings.SMTP_PASSWORD)
            server.sendmail(msg["From"], to, msg.as_string())
            logger.info("Email sent to %s — %s", to, subject)

    try:
        await asyncio.to_thread(_send)
    except Exception as exc:
        logger.error("Failed to send email to %s: %s", to, exc)


async def send_verification_email(to: str, token: str) -> None:
    url = f"{settings.FRONTEND_URL}/verify-email?token={token}"
    html = f"""
<!DOCTYPE html>
<html>
<body style="margin:0;padding:0;background:#1c3d29;font-family:Georgia,serif;">
  <table width="100%" cellpadding="0" cellspacing="0"
         style="background:#1c3d29;padding:40px 20px;">
    <tr>
      <td align="center">
        <table width="560" cellpadding="0" cellspacing="0"
               style="background:#f5f0e8;border-radius:4px;
                      box-shadow:0 8px 32px rgba(0,0,0,0.5);
                      border:2px solid #c8b87a;overflow:hidden;">

          <!-- Header -->
          <tr>
            <td style="background:#2a4f35;padding:24px 32px;text-align:center;">
              <span style="font-size:28px;font-weight:bold;color:#f5f0e8;
                           letter-spacing:1px;">📌 TackBoard</span>
            </td>
          </tr>

          <!-- Body -->
          <tr>
            <td style="padding:36px 32px 28px;">
              <h2 style="margin:0 0 12px;color:#3a2c10;font-size:22px;">
                Verify your email address
              </h2>
              <p style="margin:0 0 24px;color:#5a4a25;font-size:15px;line-height:1.6;">
                Thanks for joining TackBoard! Click the button below to confirm
                your email address. The link expires in <strong>24 hours</strong>.
              </p>
              <div style="text-align:center;margin:0 0 28px;">
                <a href="{url}"
                   style="display:inline-block;padding:14px 36px;
                          background:#3a2c10;color:#f5d94e;
                          text-decoration:none;border-radius:4px;
                          font-size:15px;font-weight:bold;
                          letter-spacing:0.5px;">
                  ✏️ Verify my email
                </a>
              </div>
              <p style="margin:0;color:#8a7a50;font-size:12px;line-height:1.5;">
                If you didn't create a TackBoard account you can safely ignore
                this email. The link will expire automatically.
              </p>
            </td>
          </tr>

          <!-- Footer -->
          <tr>
            <td style="padding:16px 32px;border-top:1px solid #c8b87a;
                       text-align:center;">
              <p style="margin:0;color:#8a7a50;font-size:11px;">
                TackBoard · AI-powered resume optimizer
              </p>
            </td>
          </tr>

        </table>
      </td>
    </tr>
  </table>
</body>
</html>
"""
    await send_email(to, "Verify your TackBoard email", html)


async def send_reset_email(to: str, token: str) -> None:
    url = f"{settings.FRONTEND_URL}/reset-password?token={token}"
    html = f"""
<!DOCTYPE html>
<html>
<body style="margin:0;padding:0;background:#1c3d29;font-family:Georgia,serif;">
  <table width="100%" cellpadding="0" cellspacing="0"
         style="background:#1c3d29;padding:40px 20px;">
    <tr>
      <td align="center">
        <table width="560" cellpadding="0" cellspacing="0"
               style="background:#f5f0e8;border-radius:4px;
                      box-shadow:0 8px 32px rgba(0,0,0,0.5);
                      border:2px solid #c8b87a;overflow:hidden;">

          <!-- Header -->
          <tr>
            <td style="background:#2a4f35;padding:24px 32px;text-align:center;">
              <span style="font-size:28px;font-weight:bold;color:#f5f0e8;
                           letter-spacing:1px;">📌 TackBoard</span>
            </td>
          </tr>

          <!-- Body -->
          <tr>
            <td style="padding:36px 32px 28px;">
              <h2 style="margin:0 0 12px;color:#3a2c10;font-size:22px;">
                Reset your password
              </h2>
              <p style="margin:0 0 24px;color:#5a4a25;font-size:15px;line-height:1.6;">
                We received a request to reset your TackBoard password. Click the
                button below to choose a new one. The link expires in
                <strong>1 hour</strong>.
              </p>
              <div style="text-align:center;margin:0 0 28px;">
                <a href="{url}"
                   style="display:inline-block;padding:14px 36px;
                          background:#3a2c10;color:#f5d94e;
                          text-decoration:none;border-radius:4px;
                          font-size:15px;font-weight:bold;
                          letter-spacing:0.5px;">
                  🔑 Reset my password
                </a>
              </div>
              <p style="margin:0;color:#8a7a50;font-size:12px;line-height:1.5;">
                If you didn't request a password reset, you can safely ignore
                this email. Your password will not be changed.
              </p>
            </td>
          </tr>

          <!-- Footer -->
          <tr>
            <td style="padding:16px 32px;border-top:1px solid #c8b87a;
                       text-align:center;">
              <p style="margin:0;color:#8a7a50;font-size:11px;">
                TackBoard · AI-powered resume optimizer
              </p>
            </td>
          </tr>

        </table>
      </td>
    </tr>
  </table>
</body>
</html>
"""
    await send_email(to, "Reset your TackBoard password", html)

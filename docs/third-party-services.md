# Third-party services

| Service | Used for | Configured in | If it's down |
|---|---|---|---|
| Stripe (+ Connect) | Course/marketplace payments, creator payouts, webhooks `/api/payments/webhook/*` | Admin → Payments settings (stored encrypted) | Purchases fail; existing access is unaffected |
| Firebase Cloud Messaging | Push notifications (app + web) | `.env` service-account file | No pushes; the in-app notification bell still works |
| Google Sign-In / Apple Sign-In | OAuth login | Admin → Integrations or `.env` | Password login still works |
| SMTP (nodemailer) | Password reset, welcome, notifications | Admin → Email or `.env` | Password reset emails don't arrive |
| Twilio | SMS OTP / phone verification | Admin → Integrations → SMS | Phone verification fails |
| OpenAI / Anthropic / Gemini | AI roleplay, AI content generation (admin) | Admin → AI settings (keys encrypted) | AI features show errors; lessons work |
| Google reCAPTCHA | Bot protection on login/register | Admin → Integrations → reCAPTCHA | Currently fails open (lets requests through); audit note P1-24 |
| YouTube (iframe) | "Hear it" clips (feature branch) | none | Clips don't play; the rest works |
| Google Fonts | Nunito / Rubik | index.html | System font fallback |
| ffmpeg (server binary) | Converts voice messages to .m4a | `/path/to/local/workspace/bin/ffmpeg` | Voice uploads fail |

Outbound calls to these services have no timeouts set (audit finding P1-26). A hanging provider can hold a request open.

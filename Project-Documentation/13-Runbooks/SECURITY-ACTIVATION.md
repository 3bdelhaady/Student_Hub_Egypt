# Email security activation, disabled by default

Email verification and password recovery are implemented but not activated. Admin MFA remains a recommendation, not an implemented feature. No existing verification flags, passwords, roles or statuses are changed.

## Provider adapters

The sender adapter supports two transactional providers and picks one explicitly, never by guesswork:

| Variable                   | Value                                            | Notes                                                                                             |
| -------------------------- | ------------------------------------------------ | ------------------------------------------------------------------------------------------------- |
| `AUTH_EMAIL_PROVIDER`      | `brevo` or `resend`                              | Optional. Empty means: `BREVO_API_KEY` if set, otherwise `RESEND_API_KEY`.                        |
| `BREVO_API_KEY`            | Brevo **API key** (`xkeysib-…`)                  | Not the SMTP key. Brevo sends over `POST https://api.brevo.com/v3/smtp/email`.                    |
| `RESEND_API_KEY`           | Resend sending key                               | Alternative adapter.                                                                              |
| `AUTH_EMAIL_FROM`          | `Student Hub Egypt <no-reply@studenthubeg.tech>` | Sender name is optional; the address must sit on the authenticated domain.                        |
| `AUTH_EMAIL_REQUIRED_FROM` | fixed UTC timestamp, e.g. `2026-12-22T18:00:00Z` | Activation cutoff. See below.                                                                     |
| `AUTH_EMAIL_ENABLED`       | `true`                                           | The single switch. Missing key, sender or timestamp fails startup instead of sending broken mail. |

## Activation prerequisites

1. Authenticate the sending domain with the provider and disable open/click tracking for authentication links. With Brevo: Settings → Senders, Domains, IPs → Domains → authenticate `studenthubeg.tech`, then publish the records Brevo shows (Brevo code TXT, DKIM CNAME or TXT, DMARC TXT) in the DNS of that domain. SPF is not required for domain authentication unless a dedicated IP is used.
2. Store the API key in hosting secrets only. Never commit it, never paste it in chat.
3. Choose one fixed UTC `AUTH_EMAIL_REQUIRED_FROM` timestamp for the first activation. Existing accounts created before it remain eligible to log in without verification, so demo, admin and agent accounts keep working. Never move this timestamp backwards or silently reset it on deployment. Existing accounts are not marked verified.
4. In a disposable environment test actual delivery, expired and reused links, sign-in, resend, password reset and revocation of prior sessions. Mocked integration tests do not prove provider delivery.
5. Set `AUTH_EMAIL_ENABLED=true` only when 1–4 are done, then redeploy. Keep it disabled until the owner approves activation readiness.

## Visible changes

- Signup sends a verification link and shows a verification screen with resend. New unverified accounts cannot enter application areas or start a new sign-in session. After verification, the person completes their student membership or agent request; existing university/faculty choices may need to be selected again. Verification does not activate an institutional membership or grant permissions.
- Login adds a Forgot password link. Recovery uses a generic acknowledgement, an expiring reset link, and password confirmation. Successful reset revokes earlier sessions. Reset does not verify the email or bypass membership review.
- Verification links expire after one hour; reset links after 30 minutes and are single-use. Authentication endpoints retain the database-backed rate limit. Messages are plain text and never log their token or recipient.
- Verification mail is sent on signup only, not on every sign-in: accounts older than the cutoff sign in without verification and their reserved test addresses must not receive bounce traffic. A lost link is re-sent from `/verify-email`.

## Deployment and test boundaries

`AUTH_EMAIL_ENABLED` defaults to false. Disabled pages show the not-found screen and the existing login/signup appearance remains unchanged. A fixed activation timestamp preserves old accounts, including demo/admin accounts, without a production data migration. Accounts created by operator scripts after the cutoff are unverified and are gated like any new signup, so provisioning scripts must run before the cutoff or mark their accounts verified deliberately. No external email has been sent by the development tests: the integration test intercepts the provider call in a disposable database. Provider delivery, DNS, quota monitoring and bounce handling still need operational verification.

Admin MFA needs a separate approved enrollment, recovery and lost-device plan. Database backup/PITR coverage and a successful restore must be verified at the database provider; a Git bundle is not a database backup.

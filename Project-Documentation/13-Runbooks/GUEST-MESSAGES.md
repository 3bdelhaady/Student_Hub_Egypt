# Guest contact messages

The contact section of the public landing page accepts a message from a visitor who has no account. The application stores the message and shows it in the platform admin console; it sends no email.

## What the visitor does

- The contact section asks for name, email, subject and message, plus a hidden field named `website` that a real visitor never fills. A submission that fills it returns the ordinary confirmation and stores nothing.
- Validation: name 2-80 characters with no links or angle brackets, a valid email of at most 160 characters, subject 3-160 characters, message 10-6000 characters. Anything else returns one Arabic validation message and stores nothing.
- On success the page confirms that the message arrived and that the reply goes to the address the visitor typed.

## Where it lands

- Table `guest_messages`, created by migration `0056_guest_messages.sql`: `id`, `name`, `email`, `subject`, `body`, `status` (`new`, `read`, `archived`), `ip_hash`, `created_at`, with indexes on `created_at`, `(email, created_at)` and `(ip_hash, created_at)`.
- Admin console, the guest messages page (`/manage/guest-messages`), platform admin only. Newest first, at most 200 rows per view, with a total and an unread count. Each row can be marked read, archived, or returned to new. The address is a `mailto:` link, and the team replies from its own mailbox.

## Abuse limits

- Five messages per hour per client IP, three per hour per email address, and 200 per hour across the table.
- The IP is stored only as a truncated SHA-256 hash; the raw address is never written.
- Over a limit the form returns a neutral "try again in an hour" error and stores nothing. There is no captcha, so the limits are the only brake.

## Deliberate limits

- No application email: nothing is sent, and no provider, domain or environment variable is required. Email verification and recovery stay disabled; see [security activation](SECURITY-ACTIVATION.md).
- No retention job and no automated deletion. Rows stay until an operator removes them, and there is no export or bulk action.
- Attachments are not accepted, and the typed address is unverified, so a message is an unclaimed contact rather than a verified identity.

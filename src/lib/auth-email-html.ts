// The authentication emails, built the way the TYOOF ones were approved: one narrow white card with
// side margins, type only (no images, no remote CSS, no fonts), a single button, and a plain-text
// twin. Declared light-only so a client's dark mode does not repaint the card.
export type AuthEmailKind = 'verify' | 'reset';
const escapeAttribute = (value: string) =>
  value.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const font = "'Segoe UI',Arial,'Helvetica Neue',Helvetica,sans-serif";
const copy: Record<
  AuthEmailKind,
  {
    subject: string;
    title: string;
    lead: string;
    button: string;
    expiry: string;
    preheader: string;
    footer: string;
  }
> = {
  verify: {
    subject: 'Confirm your Student Hub Egypt email address',
    title: 'Confirm your email address',
    lead: 'Confirm this address to finish creating your Student Hub Egypt account.',
    button: 'Verify my email',
    expiry:
      'This link expires in one hour. If you did not create this account, you can ignore this email.',
    preheader: 'Confirm your Student Hub Egypt email address. The link expires in one hour.',
    footer:
      'You received this email because this address was used to create a Student Hub Egypt account.',
  },
  reset: {
    subject: 'Reset your Student Hub Egypt password',
    title: 'Reset your password',
    lead: 'Choose a new password for your Student Hub Egypt account with the button below.',
    button: 'Choose a new password',
    expiry:
      'This link expires in thirty minutes and can be used once. If you did not ask for it, you can ignore this email and your password stays as it is.',
    preheader: 'Choose a new Student Hub Egypt password. The link expires in thirty minutes.',
    footer:
      'You received this email because a password reset was requested for this Student Hub Egypt account.',
  },
};
export function authEmailHtml(kind: AuthEmailKind, url: string) {
  const text = copy[kind];
  const href = escapeAttribute(url);
  return `<!DOCTYPE html>
<html lang="en" dir="ltr">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="x-apple-disable-message-reformatting">
<meta name="color-scheme" content="light only">
<meta name="supported-color-schemes" content="light only">
<title>${text.subject}</title>
<style>
  body{margin:0;padding:0;background-color:transparent;}
  .hub-card{background-color:#ffffff !important;}
</style>
</head>
<!-- The page stays transparent so the mail client's own background shows around the message;
     everything the reader sees sits on one white card that is narrower than the screen. -->
<body style="margin:0;padding:0;width:100%;background-color:transparent;">
<div style="display:none;max-height:0;max-width:0;overflow:hidden;opacity:0;font-size:1px;line-height:1px;color:#ffffff;">${text.preheader}</div>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="border-collapse:collapse;background-color:transparent;">
  <tr>
    <td align="center" style="padding:24px 12px 32px 12px;">
      <table role="presentation" width="92%" cellpadding="0" cellspacing="0" border="0" class="hub-card" bgcolor="#ffffff" style="width:92%;max-width:520px;border-collapse:separate;background-color:#ffffff;border:1px solid #e8edef;border-radius:14px;">
        <tr>
          <td style="padding:22px 22px 24px 22px;">
            <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="width:100%;border-collapse:collapse;">
              <tr>
                <td style="padding:0 0 18px 0;">
                  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="border-collapse:collapse;">
                    <tr><td style="border-top:3px solid #00687a;font-size:0;line-height:0;">&nbsp;</td></tr>
                  </table>
                </td>
              </tr>
              <tr>
                <td align="left" style="padding:0 0 4px 0;font-family:${font};font-size:17px;line-height:20px;font-weight:700;letter-spacing:4px;color:#112f39;">
                  STUDENT HUB
                </td>
              </tr>
              <tr>
                <td align="left" style="padding:0 0 24px 0;font-family:${font};font-size:12px;line-height:16px;color:#00687a;">
                  Student Hub Egypt
                </td>
              </tr>
              <tr>
                <td align="left" style="padding:0 0 14px 0;font-family:${font};font-size:19px;line-height:26px;font-weight:700;color:#112f39;">
                  ${text.title}
                </td>
              </tr>
              <tr>
                <td align="left" style="padding:0 0 10px 0;font-family:${font};font-size:15px;line-height:24px;color:#112f39;">
                  Hello,
                </td>
              </tr>
              <tr>
                <td align="left" style="padding:0 0 20px 0;font-family:${font};font-size:14px;line-height:22px;color:#5e7279;">
                  ${text.lead}
                </td>
              </tr>
              <tr>
                <td align="left" style="padding:0 0 20px 0;">
                  <table role="presentation" cellpadding="0" cellspacing="0" border="0" style="border-collapse:separate;">
                    <tr>
                      <td align="center" bgcolor="#00687a" style="border-radius:8px;background-color:#00687a;">
                        <a href="${href}" style="display:inline-block;padding:13px 28px;font-family:${font};font-size:15px;line-height:20px;font-weight:700;color:#ffffff;text-decoration:none;border-radius:8px;">${text.button}</a>
                      </td>
                    </tr>
                  </table>
                </td>
              </tr>
              <tr>
                <td align="left" style="padding:0 0 24px 0;font-family:${font};font-size:13px;line-height:20px;color:#5e7279;">
                  ${text.expiry}
                </td>
              </tr>
              <tr>
                <td align="left" style="padding:0 0 20px 0;">
                  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="border-collapse:collapse;">
                    <tr><td style="border-top:1px solid #e2e9eb;font-size:0;line-height:0;">&nbsp;</td></tr>
                  </table>
                </td>
              </tr>
              <tr>
                <td align="left" style="padding:0 0 18px 0;font-family:${font};font-size:14px;line-height:22px;color:#112f39;">
                  Student Hub Egypt keeps your courses, campus services, activities and student union in one account, so the everyday side of university life stays in one place.
                </td>
              </tr>
              <tr>
                <td align="left" style="padding:0 0 22px 0;font-family:${font};font-size:15px;line-height:24px;color:#112f39;">
                  Thank you,<br>The Student Hub Egypt team
                </td>
              </tr>
              <tr>
                <td align="left" style="padding:0;font-family:${font};font-size:11px;line-height:18px;color:#7b8f96;">
                  ${text.footer}
                </td>
              </tr>
            </table>
          </td>
        </tr>
      </table>
    </td>
  </tr>
</table>
</body>
</html>`;
}
export function authEmailText(kind: AuthEmailKind, url: string) {
  const text = copy[kind];
  return `STUDENT HUB
Student Hub Egypt

${text.title}

Hello,

${text.lead}

${url}

${text.expiry}

Student Hub Egypt keeps your courses, campus services, activities and student union in one
account, so the everyday side of university life stays in one place.

Thank you,
The Student Hub Egypt team

${text.footer}`;
}
export function authEmailSubject(kind: AuthEmailKind) {
  return copy[kind].subject;
}

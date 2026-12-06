/**
 * Escape HTML special characters before interpolating user data into email markup.
 */
export const escapeHtml = (str) => {
  if (!str) return '';
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#039;');
};

/**
 * Public base URL used for hosted email artwork in `client/public/email/`.
 */
const EMAIL_PUBLIC_BASE = (
  process.env.SITE_URL ||
  process.env.CLIENT_URL ||
  'https://nicoman-tourism.vercel.app'
).replace(/\/+$/, '');

const GITHUB_REPO_URL = 'https://github.com/Manoj8541/Nicoman-Tourism';

export const EMAIL_ASSETS = {
  headerBanner: `${EMAIL_PUBLIC_BASE}/email/header.png`,
  replyIcon: `${EMAIL_PUBLIC_BASE}/email/reply.png`,
  restoreIcon: `${EMAIL_PUBLIC_BASE}/email/restore.png`,
  deleteIcon: `${EMAIL_PUBLIC_BASE}/email/delete.png`,
  portalLogo: `${EMAIL_PUBLIC_BASE}/vite.svg`,
  githubIcon: `${EMAIL_PUBLIC_BASE}/email/github.png`,
};

/**
 * Unified, light-locked, client-safe transactional shell matching Nicoman Tourism's public email assets.
 */
const renderEmailShell = ({
  title,
  preheader,
  outerBg = '#eaf4f6',
  cardBorder = '#d5e6e8',
  shadowRgba = 'rgba(8, 76, 97, 0.08)',
  headerFallbackBg = '#0b5563',
  stripeColors = ['#0c7d73', '#0284c7', '#2ba85f'],
  footerBg = '#f3f9fa',
  footerBorder = '#e2eff1',
  dotColors = ['#0c7d73', '#0284c7', '#2ba85f'],
  bodyHtml,
  footerNote,
}) => `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<meta name="color-scheme" content="light">
<meta name="supported-color-schemes" content="light">
<title>${escapeHtml(title)}</title>
<style>
  body,table,td { -webkit-text-size-adjust:100%; -ms-text-size-adjust:100%; }
  table,td { mso-table-lspace:0pt; mso-table-rspace:0pt; }
  img { border:0; line-height:100%; outline:none; text-decoration:none; }
  a { text-decoration:none; }
  :root { color-scheme: light only; supported-color-schemes: light only; }
  @media (prefers-color-scheme: dark) {
    .bg-outer  { background:${outerBg} !important; }
    .bg-card   { background:#ffffff !important; }
    .txt-dark  { color:#0f2b27 !important; }
    .txt-muted { color:#526663 !important; }
  }
  [data-ogsc] .bg-outer  { background:${outerBg} !important; }
  [data-ogsc] .bg-card   { background:#ffffff !important; }
  [data-ogsc] .txt-dark  { color:#0f2b27 !important; }
  @media screen and (max-width:600px) {
    .container { width:100% !important; }
    .fluid-pad { padding-left:22px !important; padding-right:22px !important; }
    .stack { display:block !important; width:100% !important; text-align:center !important; padding-bottom:14px !important; }
    .hero-img { height:auto !important; }
  }
</style>
</head>
<body class="bg-outer"
  style="margin:0; padding:0; background-color:${outerBg}; font-family:-apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif;">

  <!-- Preheader -->
  <div style="display:none; max-height:0; overflow:hidden; opacity:0; mso-hide:all;">
    ${escapeHtml(preheader)}
    &#8199;&#8199;&#8199;&#8199;&#8199;&#8199;&#8199;&#8199;&#8199;&#8199;&#8199;&#8199;&#8199;&#8199;&#8199;&#8199;
  </div>

  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" class="bg-outer"
    style="background-color:${outerBg};">
    <tr>
      <td align="center" style="padding:32px 14px;">

        <table role="presentation" width="600" class="container" cellpadding="0" cellspacing="0"
          style="max-width:600px; width:100%; background:#ffffff; border-radius:20px; border:1px solid ${cardBorder}; overflow:hidden; box-shadow:0 12px 32px ${shadowRgba};">

          <!-- ===== 1. HEADER BANNER ===== -->
          <tr>
            <td bgcolor="${headerFallbackBg}" style="padding:0; line-height:0; font-size:0; background:${headerFallbackBg};">
              <a href="${EMAIL_PUBLIC_BASE}" target="_blank" style="display:block;">
                <img src="${EMAIL_ASSETS.headerBanner}"
                  alt="Nicoman Tourism — Andaman & Nicobar Islands" width="600" class="hero-img"
                  style="display:block; width:100%; max-width:600px; height:auto; border:0; outline:none;" />
              </a>
            </td>
          </tr>

          <!-- Accent hairline -->
          <tr>
            <td style="line-height:0; font-size:0; padding:0;">
              <table role="presentation" width="100%" cellpadding="0" cellspacing="0">
                <tr>
                  <td width="40%" height="3" bgcolor="${stripeColors[0]}" style="background:${stripeColors[0]};">&nbsp;</td>
                  <td width="35%" height="3" bgcolor="${stripeColors[1]}" style="background:${stripeColors[1]};">&nbsp;</td>
                  <td width="25%" height="3" bgcolor="${stripeColors[2]}" style="background:${stripeColors[2]};">&nbsp;</td>
                </tr>
              </table>
            </td>
          </tr>

          <!-- ===== 2-4. MAIN BODY ===== -->
          <tr>
            <td bgcolor="#ffffff" class="bg-card fluid-pad" style="padding:28px 40px 28px;">
              ${bodyHtml}
            </td>
          </tr>

          <!-- ===== 5. FOOTER (Portal vite.svg & GitHub Icons) ===== -->
          <tr>
            <td align="center" bgcolor="${footerBg}"
              style="background:${footerBg}; border-top:1px solid ${footerBorder}; padding:22px 24px 20px;">

              <table role="presentation" cellpadding="0" cellspacing="0" style="margin:0 auto 14px;">
                <tr>
                  <td style="padding:0 7px;">
                    <table role="presentation" cellpadding="0" cellspacing="0">
                      <tr>
                        <td width="42" height="42" align="center" valign="middle"
                          style="border-radius:50%; overflow:hidden; border:1px solid ${cardBorder}; background:#ffffff;">
                          <a href="${EMAIL_PUBLIC_BASE}" target="_blank" title="Visit Nicoman Tourism"
                            style="display:block; width:42px; height:42px;">
                            <img src="${EMAIL_ASSETS.portalLogo}" alt="Nicoman Tourism Portal"
                              width="42" height="42"
                              style="display:block; width:42px; height:42px; border:0; outline:none; border-radius:50%; object-fit:cover;" />
                          </a>
                        </td>
                      </tr>
                    </table>
                  </td>
                  <td style="padding:0 7px;">
                    <table role="presentation" cellpadding="0" cellspacing="0">
                      <tr>
                        <td width="42" height="42" align="center" valign="middle" bgcolor="#0f172a"
                          style="background:#0f172a; border-radius:50%; overflow:hidden;">
                          <a href="${GITHUB_REPO_URL}" target="_blank" title="Nicoman Tourism on GitHub"
                            style="display:block; width:42px; height:42px;">
                            <img src="${EMAIL_ASSETS.githubIcon}" alt="GitHub Repository"
                              width="42" height="42"
                              style="display:block; width:42px; height:42px; border:0; outline:none; border-radius:50%; object-fit:cover;" />
                          </a>
                        </td>
                      </tr>
                    </table>
                  </td>
                </tr>
              </table>

              <table role="presentation" cellpadding="0" cellspacing="0" style="margin:0 auto 12px;">
                <tr>
                  <td style="padding:0 3px;"><div style="width:5px; height:5px; background:${dotColors[0]}; border-radius:50%;">&nbsp;</div></td>
                  <td style="padding:0 3px;"><div style="width:5px; height:5px; background:${dotColors[1]}; border-radius:50%;">&nbsp;</div></td>
                  <td style="padding:0 3px;"><div style="width:5px; height:5px; background:${dotColors[2]}; border-radius:50%;">&nbsp;</div></td>
                </tr>
              </table>

              <p style="margin:0 0 4px; font-size:12.5px; color:#2b413e; font-weight:700;">Nicoman Tourism</p>
              <p style="margin:0; font-size:11px; line-height:1.55; color:#526663;">
                ${footerNote}
              </p>

            </td>
          </tr>

        </table>

      </td>
    </tr>
  </table>

</body>
</html>`;

/**
 * Shared `[icon] + title + subtitle` header row inside the card body.
 */
const renderCardTitleRow = ({
  iconUrl,
  iconAlt,
  iconBg,
  iconBorder,
  heading,
  subheading,
  subColor,
}) => `
  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="margin-bottom:16px;">
    <tr>
      <td width="56" valign="middle">
        <table role="presentation" cellpadding="0" cellspacing="0">
          <tr>
            <td width="54" height="54" align="center" valign="middle" bgcolor="${iconBg}"
              style="background:${iconBg}; border:1px solid ${iconBorder}; border-radius:15px;">
              <img src="${iconUrl}" alt="${escapeHtml(iconAlt)}" width="36" height="36"
                style="display:block; border:0; outline:none;" />
            </td>
          </tr>
        </table>
      </td>
      <td valign="middle" style="padding-left:14px;">
        <h1 class="txt-dark"
          style="margin:0; font-size:21px; line-height:1.28; color:#0f2b27; font-weight:800; letter-spacing:-0.2px;">
          ${heading}
        </h1>
        <p style="margin:3px 0 0; font-size:12.5px; color:${subColor}; font-weight:600;">
          ${subheading}
        </p>
      </td>
    </tr>
  </table>`;

/**
 * HTML body for admin replies to customer contact queries (`reply.png`).
 */
export const buildQueryReplyEmailHtml = ({ customerName, replyText, originalMessage, replyToken }) => {
  const safeName = escapeHtml(customerName || 'Traveler');
  const safeReply = escapeHtml(replyText);
  const safeOriginal = escapeHtml(originalMessage);
  const safeToken = escapeHtml(replyToken);

  const bodyHtml = `
    ${renderCardTitleRow({
    iconUrl: EMAIL_ASSETS.replyIcon,
    iconAlt: 'Support Team Reply',
    iconBg: '#ecfdf5',
    iconBorder: '#a7f3d0',
    heading: 'Admin Replied to your inquiry',
    subheading: `Nicoman Helpdesk on token [#${safeToken}] &#127965;&#65039;`,
    subColor: '#16a34a',
  })}

    <p class="txt-muted" style="margin:0 0 8px; font-size:14.5px; color:#4b625e;">
      Hello <strong style="color:#0f2b27;">${safeName}</strong>,
    </p>
    <p class="txt-muted" style="margin:0 0 18px; font-size:14px; color:#526663;">
      Our support team has replied to your query:
    </p>

    <!-- Admin Reply Card -->
    <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="margin-bottom:18px;">
      <tr>
        <td bgcolor="#f0fdf4"
          style="background:#f0fdf4; border:1px solid #bbf7d0; border-left:4px solid #16a34a; padding:16px 18px; border-radius:0 14px 14px 0;">
          <p style="color:#0f2b27; font-size:14.5px; line-height:1.65; margin:0; white-space:pre-wrap;">${safeReply}</p>
        </td>
      </tr>
    </table>

    <!-- Customer Original Message -->
    <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="margin-bottom:22px;">
      <tr>
        <td bgcolor="#f7fcf9"
          style="background:#f7fcf9; border:1px solid #dcfce7; border-radius:12px; padding:14px 16px;">
          <p style="color:#15803d; font-size:11.5px; margin:0 0 5px; font-weight:700; text-transform:uppercase; letter-spacing:0.6px;">
            Your Original Message
          </p>
          <p style="color:#526663; font-size:13px; margin:0; font-style:italic; line-height:1.55;">
            "${safeOriginal}"
          </p>
        </td>
      </tr>
    </table>

    <!-- Portal CTA Button -->
    <table role="presentation" cellpadding="0" cellspacing="0" style="margin-bottom:18px;">
      <tr>
        <td align="center" bgcolor="#16a34a"
          style="border-radius:12px; background:linear-gradient(135deg,#22c55e 0%,#15803d 100%); box-shadow:0 6px 16px rgba(22, 163, 74, 0.24);">
          <a href="${EMAIL_PUBLIC_BASE}" target="_blank"
            style="display:inline-block; padding:12px 30px; font-size:14px; font-weight:700; color:#ffffff; border-radius:12px; letter-spacing:0.2px;">
            Explore Nicoman Tourism &nbsp;&#8594;
          </a>
        </td>
      </tr>
    </table>

    <!-- Direct Reply Notice -->
    <table role="presentation" width="100%" cellpadding="0" cellspacing="0">
      <tr>
        <td width="20" valign="top" style="padding-top:2px;">
          <div style="width:16px; height:16px; border-radius:50%; background:#dcfce7; border:1px solid #22c55e; text-align:center; line-height:15px; font-size:10px; font-weight:800; color:#15803d; font-family:Georgia,serif;">i</div>
        </td>
        <td style="font-size:12px; line-height:1.55; color:#526663; padding-left:6px;">
          &#128172; <strong style="color:#0f2b27;">Need to reply?</strong> Simply reply directly to this email and your response will attach to reference <strong style="font-family:Consolas, Menlo, monospace; color:#15803d;">[#${safeToken}]</strong> automatically.
        </td>
      </tr>
    </table>
  `;

  return renderEmailShell({
    title: `Nicoman Tourism Support [#${safeToken}]`,
    preheader: `Our support team has replied to your query (Reference Token: [#${safeToken}]).`,
    outerBg: '#edf9f2',
    cardBorder: '#bbf7d0',
    shadowRgba: 'rgba(22, 163, 74, 0.08)',
    headerFallbackBg: '#166534',
    stripeColors: ['#16a34a', '#22c55e', '#10b981'],
    footerBg: '#f0fdf4',
    footerBorder: '#dcfce7',
    dotColors: ['#16a34a', '#22c55e', '#10b981'],
    bodyHtml,
    footerNote: `Reference Token: [#${safeToken}] &middot; Andaman &amp; Nicobar Islands Portal &middot; Reply directly to continue this conversation.`,
  });
};

/**
 * HTML body sent when a deleted user account is restored by an admin (`restore.png`).
 */
export const buildAccountRestoredEmailHtml = ({ fullName, email, actionUrl }) => {
  const safeName = escapeHtml(fullName || 'Traveler');
  const safeEmail = escapeHtml(email);
  const safeUrl = escapeHtml(actionUrl);

  const bodyHtml = `
    ${renderCardTitleRow({
    iconUrl: EMAIL_ASSETS.restoreIcon,
    iconAlt: 'Account Restored',
    iconBg: '#fff7ed',
    iconBorder: '#fed7aa',
    heading: 'Welcome back to Nicoman! &#127965;&#65039;',
    subheading: 'Account Restored Successfully & Ready to explore &#127881;',
    subColor: '#ea580c',
  })}

    <p class="txt-muted" style="margin:0 0 10px; font-size:14.5px; color:#4b625e;">
      Hello <strong style="color:#0f2b27;">${safeName}</strong>,
    </p>
    <p class="txt-muted" style="margin:0 0 20px; font-size:14.5px; line-height:1.68; color:#4b625e;">
      Good news! Your deleted Nicoman Tourism account (<strong style="color:#0f2b27;">${safeEmail}</strong>) has been reviewed and restored by our team.
    </p>

    <!-- Login Instructions -->
    <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="margin-bottom:22px;">
      <tr>
        <td bgcolor="#fffaf5"
          style="background:#fffaf5; border:1px solid #fed7aa; border-left:4px solid #f97316; padding:15px 18px; border-radius:0 14px 14px 0;">
          <p style="color:#9a3412; font-size:13.5px; margin:0 0 8px; font-weight:700;">How to log in:</p>
          <ul style="color:#334155; font-size:13px; margin:0; padding-left:18px; line-height:1.7;">
            <li><strong>Google Sign-In:</strong> Simply click "Sign in with Google" on the login page.</li>
            <li><strong>Email &amp; Password:</strong> Click the button below to set your password.</li>
          </ul>
        </td>
      </tr>
    </table>

    <!-- Primary Restore CTA -->
    <table role="presentation" cellpadding="0" cellspacing="0" style="margin-bottom:20px;">
      <tr>
        <td align="center" bgcolor="#ea580c"
          style="border-radius:12px; background:linear-gradient(135deg,#f97316 0%,#ea580c 100%); box-shadow:0 6px 16px rgba(234, 88, 12, 0.26);">
          <a href="${safeUrl}"
            style="display:inline-block; padding:13px 32px; font-size:14.5px; font-weight:700; color:#ffffff; border-radius:12px; letter-spacing:0.2px;">
            Set Your Password &amp; Log In &nbsp;&#8594;
          </a>
        </td>
      </tr>
    </table>

    <!-- Fallback URL Box -->
    <p style="margin:0 0 6px; font-size:12px; color:#748885; font-weight:600;">
      Button not working? Copy and paste this link:
    </p>
    <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="margin-bottom:16px;">
      <tr>
        <td bgcolor="#fffaf5"
          style="background:#fffaf5; border:1px solid #fed7aa; border-radius:10px; padding:10px 13px;">
          <span style="font-size:11.5px; color:#c2410c; word-break:break-all; font-family:Consolas, Menlo, monospace; line-height:1.45;">${safeUrl}</span>
        </td>
      </tr>
    </table>

    <!-- Security Notice -->
    <table role="presentation" width="100%" cellpadding="0" cellspacing="0">
      <tr>
        <td width="20" valign="top" style="padding-top:2px;">
          <div style="width:16px; height:16px; border-radius:50%; background:#ffedd5; border:1px solid #f97316; text-align:center; line-height:15px; font-size:10px; font-weight:800; color:#9a3412; font-family:Georgia,serif;">i</div>
        </td>
        <td style="font-size:12px; line-height:1.55; color:#6b7f7b; padding-left:6px;">
          If you did not request this restoration, please contact our support team at <a href="mailto:nicomantourism.myth520@silomails.com" style="color:#c2410c; font-weight:700;">nicomantourism.myth520@silomails.com</a>.
        </td>
      </tr>
    </table>
  `;

  return renderEmailShell({
    title: 'Welcome Back to Nicoman Tourism! Account Restored Successfully',
    preheader: `Good news! Your deleted Nicoman Tourism account (${safeEmail}) has been reviewed and restored by our team.`,
    outerBg: '#fff7ed',
    cardBorder: '#fed7aa',
    shadowRgba: 'rgba(234, 88, 12, 0.08)',
    headerFallbackBg: '#9a3412',
    stripeColors: ['#f97316', '#ea580c', '#f59e0b'],
    footerBg: '#fff7ed',
    footerBorder: '#fed7aa',
    dotColors: ['#f97316', '#ea580c', '#f59e0b'],
    bodyHtml,
    footerNote:
      'You are receiving this notification because your Nicoman Tourism account access was restored. This is an auto-generated mail.',
  });
};

/**
 * Full HTML confirmation notice sent after permanent account erasure (`delete.png`).
 */
export const generatePermanentDeletionEmailHtml = ({ fullName, email, purgeRef, purgeDateFormatted }) => {
  const safeName = escapeHtml(fullName || 'Traveler');
  const safeEmail = escapeHtml(email);
  const safeRef = escapeHtml(purgeRef);
  const safeDate = escapeHtml(purgeDateFormatted);

  const removedItems = [
    {
      dot: '#0c7d73',
      title: 'Account &amp; Login Credentials',
      desc: 'Your profile, login details and contact information have been completely wiped.',
    },
    {
      dot: '#e06a3d',
      title: 'Bookings &amp; Trip History',
      desc: 'All past hotel reservations, ferry tickets and travel records have been cleared.',
    },
    {
      dot: '#2ba85f',
      title: 'Customer Support &amp; Messages',
      desc: 'All inquiry messages, feedback and customer support threads have been removed.',
    },
  ];

  const removedRowsHtml = removedItems
    .map(
      (item, idx) => `
        <tr>
          <td width="16" valign="top" style="padding-top:5px;">
            <div style="width:7px; height:7px; background:${item.dot}; border-radius:50%;">&nbsp;</div>
          </td>
          <td style="font-size:12.5px; color:#1f2e2b; font-weight:600; padding-left:6px;${idx < removedItems.length - 1 ? ' padding-bottom:9px;' : ''}">
            ${item.title}
            <span style="display:block; font-size:11.5px; font-weight:400; color:#64748b; margin-top:2px;">${item.desc}</span>
          </td>
        </tr>`
    )
    .join('');

  const bodyHtml = `
    ${renderCardTitleRow({
    iconUrl: EMAIL_ASSETS.deleteIcon,
    iconAlt: 'Account Permanently Purged',
    iconBg: '#fff7ed',
    iconBorder: '#fed7aa',
    heading: 'Account &amp; Data Permanently Deleted',
    subheading: 'Completed User Data Deletion &#128737;&#65039;',
    subColor: '#be123c',
  })}

    <p class="txt-muted" style="margin:0 0 10px; font-size:14.5px; color:#4b625e;">
      Hello <strong style="color:#0f2b27;">${safeName}</strong>,
    </p>
    <p class="txt-muted" style="margin:0 0 20px; font-size:14px; line-height:1.68; color:#4b625e;">
      Your Nicoman Tourism account registered with <strong style="color:#0f2b27;">${safeEmail}</strong> and all associated data records have been <strong>permanently and irreversibly purged</strong> from our databases. Thank you for using our service! Your journey with Nicoman may have paused, but the islands will always be waiting for you. If you ever wish to explore the emerald seas again, you are always warmly welcomed with open arms to create a new account anytime &#127796;&#128153;
    </p>

    <!-- What Was Removed Summary -->
    <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="margin-bottom:18px;">
      <tr>
        <td bgcolor="#fff8f9"
          style="background:#fff8f9; border:1px solid #f5d0d7; border-radius:12px; padding:14px 16px;">
          <p style="margin:0 0 10px; font-size:11px; font-weight:700; letter-spacing:1.2px; color:#be123c; text-transform:uppercase;">
            &#10003;&nbsp; What Was Removed
          </p>
          <table role="presentation" width="100%" cellpadding="0" cellspacing="0">
            ${removedRowsHtml}
          </table>
        </td>
      </tr>
    </table>

    <!-- Audit Reference Box -->
    <p style="margin:0 0 6px; font-size:12px; color:#64748b; font-weight:600;">
      Permanent Data Deletion Audit Reference:
    </p>
    <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="margin-bottom:20px;">
      <tr>
        <td bgcolor="#fff8f9"
          style="background:#fff8f9; border:1px solid #f5d0d7; border-radius:10px; padding:11px 14px;">
          <div style="font-size:12px; color:#be123c; font-weight:700; font-family:Consolas, Menlo, monospace; word-break:break-all;">
            REF: ${safeRef}
          </div>
          <div style="font-size:11.5px; color:#64748b; margin-top:4px; font-family:Consolas, Menlo, monospace;">
            Purge Timestamp: ${safeDate}
          </div>
        </td>
      </tr>
    </table>

    <!-- Optional Return CTA -->
    <table role="presentation" cellpadding="0" cellspacing="0" style="margin-bottom:18px;">
      <tr>
        <td align="center" bgcolor="#be123c"
          style="border-radius:12px; background:linear-gradient(135deg,#e11d48 0%,#be123c 100%); box-shadow:0 6px 16px rgba(190, 18, 60, 0.24);">
          <a href="${EMAIL_PUBLIC_BASE}" target="_blank"
            style="display:inline-block; padding:12px 30px; font-size:14px; font-weight:700; color:#ffffff; border-radius:12px; letter-spacing:0.2px;">
            Visit Nicoman Tourism &nbsp;&#8594;
          </a>
        </td>
      </tr>
    </table>

    <!-- Permanent Erasure Legal Note -->
    <table role="presentation" width="100%" cellpadding="0" cellspacing="0">
      <tr>
        <td width="20" valign="top" style="padding-top:2px;">
          <div style="width:16px; height:16px; border-radius:50%; background:#fef3c7; border:1px solid #f59e0b; text-align:center; line-height:15px; font-size:10px; font-weight:800; color:#92400e; font-family:Georgia,serif;">i</div>
        </td>
        <td style="font-size:12px; line-height:1.55; color:#6b7f7b; padding-left:6px;">
          This deletion is permanent and cannot be restored. Thank you sincerely for having been a part of the Nicoman family. Whenever you're ready for your next island getaway, we would love to warmly welcome you back with a brand new account anytime.
        </td>
      </tr>
    </table>
  `;

  return renderEmailShell({
    title: 'Security Confirmation · Account Permanently Deleted · Nicoman Tourism',
    preheader: 'Security Notice: Your Nicoman Tourism account has permanently eradicated from our databases.',
    outerBg: '#fdf2f4',
    cardBorder: '#f5d0d7',
    shadowRgba: 'rgba(190, 18, 60, 0.08)',
    headerFallbackBg: '#881337',
    stripeColors: ['#be123c', '#f59e0b', '#0c7d73'],
    footerBg: '#fdf2f4',
    footerBorder: '#f5d0d7',
    dotColors: ['#be123c', '#f59e0b', '#0c7d73'],
    bodyHtml,
    footerNote:
      "You're receiving this confirmation that your account and data were permanently deleted under privacy regulations. This is an auto-generated notice; please do not reply to this mail.",
  });
};

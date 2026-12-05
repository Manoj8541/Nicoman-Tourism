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
 * HTML body for admin replies to customer contact queries.
 */
export const buildQueryReplyEmailHtml = ({ customerName, replyText, originalMessage, replyToken }) => {
  const safeName = escapeHtml(customerName || 'Traveler');
  const safeReply = escapeHtml(replyText);
  const safeOriginal = escapeHtml(originalMessage);
  const safeToken = escapeHtml(replyToken);

  return `
            <div style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; max-width: 600px; margin: 0 auto; color: #1e293b; background: #ffffff; border: 1px solid #e2e8f0; border-radius: 16px; overflow: hidden;">
              <div style="background: linear-gradient(135deg, #14b8a6, #06b6d4); padding: 28px 32px;">
                <h1 style="color: #ffffff; margin: 0; font-size: 20px; font-weight: 700; letter-spacing: -0.02em;">Nicoman Tourism Support</h1>
                <p style="color: rgba(255, 255, 255, 0.9); margin: 4px 0 0 0; font-size: 13px;">Reference Token: [#${safeToken}]</p>
              </div>
              <div style="padding: 28px 32px;">
                <p style="color: #475569; font-size: 14px; margin: 0 0 12px 0;">Hello <strong>${safeName}</strong>,</p>
                <p style="color: #475569; font-size: 14px; margin: 0 0 20px 0;">Our support team has replied to your query:</p>

                <div style="background: #f0fdfa; border-left: 4px solid #14b8a6; padding: 16px 20px; border-radius: 0 12px 12px 0; margin-bottom: 24px;">
                  <p style="color: #0f172a; font-size: 15px; line-height: 1.6; margin: 0; white-space: pre-wrap;">${safeReply}</p>
                </div>

                <div style="background: #f8fafc; border: 1px solid #e2e8f0; border-radius: 12px; padding: 16px; margin-bottom: 20px;">
                  <p style="color: #64748b; font-size: 12px; margin: 0 0 6px 0; font-weight: 600;">Your Original Message:</p>
                  <p style="color: #94a3b8; font-size: 13px; margin: 0; font-style: italic; line-height: 1.5;">"${safeOriginal}"</p>
                </div>

                <div style="padding-top: 16px; border-top: 1px solid #f1f5f9; text-align: center;">
                  <p style="color: #94a3b8; font-size: 12px; margin: 0;">
                    💬 <strong>Need to reply?</strong> Simply reply directly to this email and your response will attach to this thread automatically.
                  </p>
                </div>
              </div>
            </div>
          `;
};

/**
 * HTML body sent when a deleted user account is restored by an admin.
 */
export const buildAccountRestoredEmailHtml = ({ fullName, email, actionUrl }) => {
  const safeName = escapeHtml(fullName || 'Traveler');
  const safeEmail = escapeHtml(email);
  const safeUrl = escapeHtml(actionUrl);

  return `
            <div style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; max-width: 600px; margin: 0 auto; color: #1e293b; background: #ffffff; border: 1px solid #e2e8f0; border-radius: 16px; overflow: hidden;">
              <div style="background: linear-gradient(135deg, #14b8a6, #06b6d4); padding: 28px 32px; text-align: center;">
                <h1 style="color: #ffffff; margin: 0; font-size: 22px; font-weight: 800;">Welcome Back to Nicoman Tourism! 🏝️</h1>
                <p style="color: rgba(255, 255, 255, 0.9); margin: 6px 0 0 0; font-size: 14px;">Account Restored Successfully</p>
              </div>
              <div style="padding: 28px 32px;">
                <p style="color: #475569; font-size: 15px; margin: 0 0 16px 0;">Hello <strong>${safeName}</strong>,</p>
                <p style="color: #475569; font-size: 14px; line-height: 1.6; margin: 0 0 20px 0;">
                  Good news! Your deleted Nicoman Tourism account (<strong>${safeEmail}</strong>) has been reviewed and restored by our team.
                </p>
                <div style="background: #f0fdfa; border-left: 4px solid #14b8a6; padding: 16px 20px; border-radius: 0 12px 12px 0; margin-bottom: 24px;">
                  <p style="color: #0f172a; font-size: 14px; margin: 0 0 6px 0; font-weight: 700;">How to log in:</p>
                  <ul style="color: #334155; font-size: 13px; margin: 0; padding-left: 18px; line-height: 1.6;">
                    <li><strong>Google Sign-In:</strong> Simply click "Sign in with Google" on the login page.</li>
                    <li><strong>Email & Password:</strong> Click the button below to set your password.</li>
                  </ul>
                </div>
                <div style="text-align: center; margin: 28px 0;">
                  <a href="${safeUrl}" style="background: linear-gradient(135deg, #14b8a6, #06b6d4); color: #ffffff; text-decoration: none; padding: 12px 28px; border-radius: 12px; font-weight: 700; font-size: 14px; display: inline-block; box-shadow: 0 4px 12px rgba(20, 184, 166, 0.3);">
                    Set Your Password & Log In →
                  </a>
                </div>
                <p style="color: #94a3b8; font-size: 12px; text-align: center; margin: 0;">
                  If you did not request this restoration, please contact our support team at <a href="mailto:nicomantourism.myth520@silomails.com" style="color: #14b8a6;">nicomantourism.myth520@silomails.com</a>.
                </p>
              </div>
            </div>
          `;
};

/**
 * Full HTML confirmation notice sent after permanent account erasure.
 */
export const generatePermanentDeletionEmailHtml = ({ fullName, email, purgeRef, purgeDateFormatted }) => {
  const safeName = escapeHtml(fullName || 'Traveler');
  const safeEmail = escapeHtml(email);
  const safeRef = escapeHtml(purgeRef);
  const safeDate = escapeHtml(purgeDateFormatted);

  return `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<meta name="color-scheme" content="light">
<meta name="supported-color-schemes" content="light">
<title>Security Confirmation · Account Permanently Deleted · Nicoman Tourism</title>
<style>
  body,table,td { -webkit-text-size-adjust:100%; -ms-text-size-adjust:100%; }
  table,td { mso-table-lspace:0pt; mso-table-rspace:0pt; }
  img { border:0; line-height:100%; outline:none; text-decoration:none; }
  a { text-decoration:none; }
  :root { color-scheme: light only; supported-color-schemes: light only; }
  @media (prefers-color-scheme: dark) {
    .bg-outer  { background:#eef7f5 !important; }
    .bg-card   { background:#ffffff !important; }
    .txt-dark  { color:#12302c !important; }
    .txt-muted { color:#63756f !important; }
  }
  [data-ogsc] .bg-outer  { background:#eef7f5 !important; }
  [data-ogsc] .bg-card   { background:#ffffff !important; }
  [data-ogsc] .txt-dark  { color:#12302c !important; }
  @media screen and (max-width:600px) {
    .container { width:100% !important; }
    .fluid-pad { padding-left:24px !important; padding-right:24px !important; }
    .stack { display:block !important; width:100% !important; text-align:center !important; }
  }
</style>
</head>
<body class="bg-outer" style="margin:0; padding:0; background-color:#eef7f5; font-family:'Helvetica Neue', Arial, sans-serif;">

  <div style="display:none; max-height:0; overflow:hidden; opacity:0; mso-hide:all;">
    Security Notice: Your Nicoman Tourism account has permanently eradicated from our databases.
    &#8199;&#8199;&#8199;&#8199;&#8199;&#8199;&#8199;&#8199;&#8199;&#8199;&#8199;&#8199;&#8199;&#8199;&#8199;&#8199;
  </div>

  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" class="bg-outer" style="background-color:#eef7f5;">
    <tr>
      <td align="center" style="padding:40px 16px;">

        <table role="presentation" width="600" class="container" cellpadding="0" cellspacing="0" style="max-width:600px; width:100%;">

          <!-- ===== Top accent stripe ===== -->
          <tr>
            <td style="border-radius:20px 20px 0 0; overflow:hidden; line-height:0; font-size:0;">
              <table role="presentation" width="100%" cellpadding="0" cellspacing="0"><tr>
                 <td width="34%" height="6" bgcolor="#1a4fa0" style="background:#1a4fa0;">&nbsp;</td>
                 <td width="33%" height="6" bgcolor="#ff8a5c" style="background:#ff8a5c;">&nbsp;</td>
                 <td width="33%" height="6" bgcolor="#ffc857" style="background:#ffc857;">&nbsp;</td>
              </tr></table>
            </td>
          </tr>

          <!-- ===== Header ===== -->
          <tr>
            <td bgcolor="#1a4fa0" style="background:linear-gradient(135deg,#2563c7 0%,#103d80 100%); padding:38px 40px 46px;" class="fluid-pad">
              <table role="presentation" width="100%" cellpadding="0" cellspacing="0">
                <tr>
                  <td valign="middle" width="76">
                    <!-- Logo badge: palm + sun + shore, built with CSS shapes -->
                    <table role="presentation" cellpadding="0" cellspacing="0">
                      <tr>
                        <td width="64" height="64" align="center" valign="middle" bgcolor="#ffffff" style="background:#ffffff; border-radius:50%;">
                          <table role="presentation" cellpadding="0" cellspacing="0" style="margin:0 auto;">
                            <tr>
                              <td align="center" style="position:relative; padding:0;">
                                <div style="position:absolute; top:-2px; right:2px; width:10px; height:10px; background:#ffc857; border-radius:50%; box-shadow:0 0 0 3px rgba(255,200,87,0.30);">&nbsp;</div>
                              </td>
                            </tr>
                            <tr>
                              <td align="center">
                                <div style="width:34px; height:26px; background:linear-gradient(135deg,#22b79f,#0c7d73); border-radius:60% 40% 55% 45% / 55% 60% 40% 45%; margin:6px auto 0;">&nbsp;</div>
                              </td>
                            </tr>
                            <tr>
                              <td align="center">
                                <div style="width:5px; height:12px; background:linear-gradient(180deg,#b17b47,#7a4d28); border-radius:2px; margin:-3px auto 0;">&nbsp;</div>
                              </td>
                            </tr>
                            <tr>
                              <td align="center">
                                <div style="width:28px; height:6px; background:#f4dcb2; border-radius:50%; margin:0 auto;">&nbsp;</div>
                              </td>
                            </tr>
                          </table>
                        </td>
                      </tr>
                    </table>
                  </td>
                  <td valign="middle" style="padding-left:6px;">
                    <span style="font-size:24px; font-weight:700; color:#ffffff; letter-spacing:-0.3px;">Nicoman</span><br>
                    <span style="font-size:10.5px; font-weight:600; letter-spacing:2.6px; color:#b8d0f5;">TOURISM</span>
                  </td>
                </tr>
              </table>
            </td>
          </tr>

          <!-- ===== Wave transition ===== -->
          <tr>
            <td bgcolor="#103d80" style="line-height:0; font-size:0; padding:0;">
              <div style="width:calc(100% + 40px); margin:0 -20px; height:34px; background:#ffffff; border-radius:50% 50% 0 0 / 100% 100% 0 0;">&nbsp;</div>
            </td>
          </tr>

          <!-- ===== MAIN CARD BODY ===== -->
          <tr>
            <td bgcolor="#ffffff" class="bg-card fluid-pad" style="padding:4px 44px 32px;">

              <!-- Security pill tag -->
              <table role="presentation" cellpadding="0" cellspacing="0">
                <tr>
                  <td style="background:linear-gradient(135deg,#e8eeff,#f0f4ff); border-radius:20px; padding:5px 16px; border:1px solid #d0d9ff;">
                    <span style="font-size:11px; font-weight:700; letter-spacing:1.6px; color:#4a6cf7; text-transform:uppercase;">&#9733; Security Confirmation</span>
                  </td>
                </tr>
              </table>

              <!-- Big hero banner strip -->
              <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="margin-top:24px;">
                <tr>
                  <td style="background:linear-gradient(135deg,#f0f4ff 0%,#e8f8f6 100%); border-radius:16px; padding:28px 28px 22px; border-left:4px solid #4a6cf7;">

                    <!-- Icon row -->
                    <table role="presentation" cellpadding="0" cellspacing="0" style="margin-bottom:16px;">
                      <tr>
                        <!-- Shield check icon -->
                        <td width="48" height="48" align="center" valign="middle" bgcolor="#ffffff" style="background:#ffffff; border-radius:12px; box-shadow:0 2px 8px rgba(74,108,247,0.12);">
                          <table role="presentation" cellpadding="0" cellspacing="0">
                            <tr>
                              <td align="center">
                                <div style="width:20px; height:24px; background:linear-gradient(135deg,#4a6cf7,#2563c7); border-radius:3px 3px 10px 10px; margin:0 auto; text-align:center; line-height:24px; color:#ffffff; font-size:11px; font-weight:bold;">&#10003;</div>
                              </td>
                            </tr>
                          </table>
                        </td>
                        <td style="padding-left:14px;" valign="middle">
                          <div style="font-size:11px; font-weight:700; letter-spacing:0.8px; color:#4a6cf7; text-transform:uppercase; margin-bottom:2px;">Account Purge Confirmation</div>
                          <div style="font-size:12px; color:#8a9a97; line-height:1.4;">Right to Erasure &amp; Complete User Data Purge</div>
                        </td>
                      </tr>
                    </table>

                    <h2 style="margin:0 0 10px; font-size:23px; line-height:1.35; color:#0f2b27; font-weight:700;">
                      Account &amp; Data are Permanently Deleted
                    </h2>
                    <p style="margin:0; font-size:15px; line-height:1.75; color:#5c6e6a;">
                      Hello <strong style="color:#0f2b27;">${safeName}</strong>,<br><br>
                      Your Nicoman Tourism account registered with <strong style="color:#0f2b27;">${safeEmail}</strong> and all associated data records have been <strong>permanently and irreversibly purged</strong> from our databases. Thank you for using our service! Your journey with Nicoman may have paused, but the islands will always be waiting for you. If you ever wish to explore the emerald seas again, you are always warmly welcomed with open arms to create a new account anytime🌴💙
                    </p>
                  </td>
                </tr>
              </table><br>

              <!-- Status badge -->
              <table role="presentation" width="100%" cellpadding="0" cellspacing="0">
                <tr>
                  <td align="center">
                    <table role="presentation" cellpadding="0" cellspacing="0">
                      <tr>
                        <td
                          align="center"
                          bgcolor="#2ba85f"
                          style="border-radius:30px; background:linear-gradient(135deg,#22b79f,#0c7d73); padding:13px 36px; box-shadow:0 3px 12px rgba(12,125,115,0.22);"
                        >
                          <span
                            style="display:inline-block; font-size:14px; line-height:20px; font-weight:700; color:#ffffff; letter-spacing:0.3px;"
                          >
                            &#10003;&nbsp; What was removed?
                          </span>
                        </td>
                      </tr>
                    </table>
                  </td>
                </tr>
              </table>

              <!-- What was purged strip -->
              <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="margin-top:28px;">
                <tr>
                  <td style="background:#f9fbfa; border-radius:12px; padding:18px 20px;">
                    <table role="presentation" width="100%" cellpadding="0" cellspacing="0">

                      <!-- row 1 -->
                      <tr>
                        <td width="28" valign="top" style="padding-top:1px;">
                          <div style="width:20px; height:20px; background:#eaf6f4; border-radius:50%; text-align:center; line-height:20px;">
                            <div style="width:8px; height:8px; background:#0c7d73; border-radius:50%; margin:6px auto;">&nbsp;</div>
                          </div>
                        </td>
                        <td style="font-size:13.5px; color:#3a4a47; font-weight:600; padding-left:8px; padding-bottom:12px;">
                          Account &amp; Login Credentials
                          <div style="font-size:12px; font-weight:400; color:#8a9a97; margin-top:2px;">Your profile, login details and contact information have been completely wiped.</div>
                        </td>
                      </tr>

                      <!-- row 2 -->
                      <tr>
                        <td width="28" valign="top" style="padding-top:1px;">
                          <div style="width:20px; height:20px; background:#fff1ea; border-radius:50%; text-align:center; line-height:20px;">
                            <div style="width:8px; height:8px; background:#e06a3d; border-radius:50%; margin:6px auto;">&nbsp;</div>
                          </div>
                        </td>
                        <td style="font-size:13.5px; color:#3a4a47; font-weight:600; padding-left:8px; padding-bottom:12px;">
                          Bookings &amp; Trip History
                          <div style="font-size:12px; font-weight:400; color:#8a9a97; margin-top:2px;">All past hotel reservations, ferry tickets and travel records have been cleared.</div>
                        </td>
                      </tr>

                      <!-- row 3 -->
                      <tr>
                        <td width="28" valign="top" style="padding-top:1px;">
                          <div style="width:20px; height:20px; background:#eafaf1; border-radius:50%; text-align:center; line-height:20px;">
                            <div style="width:8px; height:8px; background:#2ba85f; border-radius:50%; margin:6px auto;">&nbsp;</div>
                          </div>
                        </td>
                        <td style="font-size:13.5px; color:#3a4a47; font-weight:600; padding-left:8px;">
                          Customer Support &amp; Messages
                          <div style="font-size:12px; font-weight:400; color:#8a9a97; margin-top:2px;">All inquiry messages, feedback and customer support threads have been removed.</div>
                        </td>
                      </tr>

                    </table>
                  </td>
                </tr>
              </table>

              <!-- Audit verification token box -->
              <p style="margin:26px 0 6px; font-size:12.5px; color:#8a9a97;">
                Permanent Data Deletion Audit Reference:
              </p>
              <table role="presentation" width="100%" cellpadding="0" cellspacing="0">
                <tr>
                  <td bgcolor="#f5f8f7" style="background:#f5f8f7; border:1px solid #dce8e5; border-radius:10px; padding:12px 14px;">
                    <div style="font-size:12px; color:#1a4fa0; font-weight:700; font-family:Consolas, Menlo, monospace; word-break:break-all;">
                      REF: ${safeRef}
                    </div>
                    <div style="font-size:11.5px; color:#63756f; margin-top:4px; font-family:Consolas, Menlo, monospace;">
                      Purge Timestamp: ${safeDate}
                    </div>
                  </td>
                </tr>
              </table>

              <!-- Notice -->
              <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="margin-top:20px;">
                <tr>
                  <td width="22" valign="top">
                    <div style="width:16px; height:16px; border-radius:50%; background:#ffc857; text-align:center; line-height:16px; font-size:10px; font-weight:700; color:#6b4b00; font-family:Georgia,serif;">i</div>
                  </td>
                  <td style="font-size:12.5px; line-height:1.6; color:#8a9a97; padding-left:4px;">
                    This deletion is permanent and cannot be restored. Thank you sincerely for having been a part of the Nicoman family. Whenever you're ready for your next island getaway, we would love to warmly welcome you back with a brand new account anytime.
                  </td>
                </tr>
              </table>

              <div style="height:1px; background:#edf2f1; margin:30px 0 0;">&nbsp;</div>
            </td>
          </tr>

          <!-- ===== FEATURE STRIP ===== -->
          <tr>
            <td bgcolor="#ffffff" class="bg-card" style="padding:24px 30px 38px; border-radius:0 0 20px 20px;">

              <p style="margin:0 0 18px; font-size:11px; letter-spacing:1.8px; text-transform:uppercase; color:#9ab0ab; text-align:center; font-weight:700;">What Awaits You</p>

              <table role="presentation" width="100%" cellpadding="0" cellspacing="0">
                <tr>

                  <!-- Privacy -->
                  <td align="center" width="33%" class="stack" style="padding:8px;">
                    <table role="presentation" cellpadding="0" cellspacing="0" style="margin:0 auto;">
                      <tr>
                        <td width="50" height="50" align="center" valign="middle" bgcolor="#eaf3ff" style="background:#eaf3ff; border-radius:14px;">
                          <table role="presentation" cellpadding="0" cellspacing="0">
                            <tr><td align="center">
                              <div style="width:2px; height:8px; background:#2f7fd6; margin:0 auto;">&nbsp;</div>
                              <div style="width:0;height:0;border-left:4px solid transparent;border-right:4px solid transparent;border-bottom:4px solid #ff8a5c; margin:0 auto;">&nbsp;</div>
                            </td></tr>
                            <tr><td>
                              <div style="width:26px; height:9px; background:#2f7fd6; border-radius:0 0 13px 13px; margin:0 auto;">&nbsp;</div>
                            </td></tr>
                          </table>
                        </td>
                      </tr>
                    </table>
                    <p style="margin:10px 0 2px; font-size:12px; color:#2a3a36; font-weight:700;">Ferry Schedules</p>
                    <p style="margin:0; font-size:11px; color:#9aaba7;">Real-time timings</p>
                  </td>

                  <!-- Security -->
                  <td align="center" width="33%" class="stack" style="padding:8px;">
                    <table role="presentation" cellpadding="0" cellspacing="0" style="margin:0 auto;">
                      <tr>
                        <td width="50" height="50" align="center" valign="middle" bgcolor="#fff1ea" style="background:#fff1ea; border-radius:14px;">
                          <table role="presentation" cellpadding="0" cellspacing="0">
                            <tr><td align="center">
                              <div style="width:0;height:0;border-left:11px solid transparent;border-right:11px solid transparent;border-bottom:9px solid #e06a3d;">&nbsp;</div>
                            </td></tr>
                            <tr><td align="center">
                              <div style="width:18px; height:11px; background:#f2a37a; border-radius:0 0 2px 2px;">
                                <div style="width:4px; height:6px; background:#c45c2a; border-radius:1px; margin:5px auto 0;">&nbsp;</div>
                              </div>
                            </td></tr>
                          </table>
                        </td>
                      </tr>
                    </table>
                    <p style="margin:10px 0 2px; font-size:12px; color:#2a3a36; font-weight:700;">Verified Stays</p>
                    <p style="margin:0; font-size:11px; color:#9aaba7;">Handpicked resorts</p>
                  </td>

                  <!-- Return -->
                  <td align="center" width="33%" class="stack" style="padding:8px;">
                    <table role="presentation" cellpadding="0" cellspacing="0" style="margin:0 auto;">
                      <tr>
                        <td width="50" height="50" align="center" valign="middle" bgcolor="#eafaf1" style="background:#eafaf1; border-radius:14px;">
                          <table role="presentation" cellpadding="0" cellspacing="0">
                            <tr><td align="center">
                              <div style="width:16px; height:16px; background:#2ba85f; border-radius:50% 50% 50% 0; margin:0 auto; transform:rotate(-45deg);">
                                <div style="width:6px; height:6px; background:#eafaf1; border-radius:50%; margin:5px auto;">&nbsp;</div>
                              </div>
                            </td></tr>
                          </table>
                        </td>
                      </tr>
                    </table>
                    <p style="margin:10px 0 2px; font-size:12px; color:#2a3a36; font-weight:700;">Mapped Routes</p>
                    <p style="margin:0; font-size:11px; color:#9aaba7;">Island to island</p>
                  </td>

                </tr>
              </table>
            </td>
          </tr>

          <!-- ===== FOOTER ===== -->
          <tr>
            <td align="center" style="padding:30px 20px 14px;">

              <table role="presentation" cellpadding="0" cellspacing="0" style="margin:0 auto 20px;">
                <tr>
                  <td style="padding:0 5px;">
                    <div style="width:32px; height:32px; background:#0c7d73; border-radius:50%; text-align:center; line-height:32px; font-size:13px; color:#ffffff; font-weight:700; font-family:Arial,sans-serif;">f</div>
                  </td>
                  <td style="padding:0 5px;">
                    <div style="width:32px; height:32px; background:#e06a3d; border-radius:50%; text-align:center; line-height:32px; font-size:11px; color:#ffffff; font-weight:700; font-family:Arial,sans-serif;">ig</div>
                  </td>
                  <td style="padding:0 5px;">
                    <div style="width:32px; height:32px; background:#1d9bf0; border-radius:50%; text-align:center; line-height:32px; font-size:12px; color:#ffffff; font-weight:700; font-family:Arial,sans-serif;">x</div>
                  </td>
                </tr>
              </table>

              <table role="presentation" cellpadding="0" cellspacing="0" style="margin:0 auto 18px;">
                <tr>
                  <td style="padding:0 3px;"><div style="width:5px;height:5px;background:#0c7d73;border-radius:50%;">&nbsp;</div></td>
                  <td style="padding:0 3px;"><div style="width:5px;height:5px;background:#ff7f50;border-radius:50%;">&nbsp;</div></td>
                  <td style="padding:0 3px;"><div style="width:5px;height:5px;background:#ffc857;border-radius:50%;">&nbsp;</div></td>
                </tr>
              </table>

              <p style="margin:0 0 5px; font-size:12.5px; color:#4a5e5a; font-weight:700;">Nicoman Tourism</p>
              <p style="margin:0 0 18px; font-size:11px; line-height:1.6; color:#000000;">
                You're receiving this confirmation that your account and data were permanently deleted under privacy regulations. This is an auto-generated notice; please do not reply to this mail.
              </p>
            </td>
          </tr>

        </table>
      </td>
    </tr>
  </table>

</body>
</html>`;
};

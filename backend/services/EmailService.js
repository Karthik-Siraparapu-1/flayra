const nodemailer = require('nodemailer');

const smtpPort = Number(process.env.EMAIL_PORT) || 587;
const transporter = nodemailer.createTransport({
  host: process.env.EMAIL_HOST || 'smtp.gmail.com',
  port: smtpPort,
  secure: smtpPort === 465,
  connectionTimeout: 8000,
  greetingTimeout: 8000,
  socketTimeout: 10000,
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASS,
  },
});

const sendViaProvider = async ({ to, subject, html, text }) => {
  // 1. Optional Brevo HTTPS API (300 free emails/day, works on Render free tier, allows verified Gmail sender with NO custom domain!)
  if (process.env.BREVO_API_KEY) {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 8000);
    try {
      const senderEmail = process.env.BREVO_SENDER_EMAIL || process.env.EMAIL_USER;
      const senderName = process.env.BREVO_SENDER_NAME || 'Flayra';
      const resp = await fetch('https://api.brevo.com/v3/smtp/email', {
        method: 'POST',
        headers: {
          'api-key': process.env.BREVO_API_KEY,
          'Content-Type': 'application/json',
          Accept: 'application/json',
        },
        body: JSON.stringify({
          sender: { name: senderName, email: senderEmail },
          to: [{ email: to }],
          subject,
          htmlContent: html,
          textContent: text,
        }),
        signal: controller.signal,
      });
      if (!resp.ok) {
        const body = await resp.text().catch(() => '');
        throw new Error(`Brevo API error ${resp.status}: ${body}`);
      }
      return await resp.json();
    } finally {
      clearTimeout(timer);
    }
  }

  // 2. Optional Resend HTTPS API (works on hosts that block outbound SMTP ports like Render free tier)
  if (process.env.RESEND_API_KEY) {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 8000);
    try {
      const resp = await fetch('https://api.resend.com/emails', {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${process.env.RESEND_API_KEY}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          from: process.env.EMAIL_FROM || 'Flayra <onboarding@resend.dev>',
          to: [to],
          subject,
          html,
          text,
        }),
        signal: controller.signal,
      });
      if (!resp.ok) {
        const body = await resp.text().catch(() => '');
        throw new Error(`Resend API error ${resp.status}: ${body}`);
      }
      return await resp.json();
    } finally {
      clearTimeout(timer);
    }
  }

  return transporter.sendMail({
    from: `"Flayra" <${process.env.EMAIL_USER}>`,
    to,
    subject,
    html,
    text,
  });
};

const APP_NAME = 'FLAYRA';
const APP_URL = process.env.APP_URL || 'http://localhost:8081';

/**
 * Base email wrapper — Royal Obsidian & Champagne Gold theme (email-client safe)
 */
const emailWrapper = (content, preheader = '') => `
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>${APP_NAME}</title>
</head>
<body style="margin:0;padding:0;background-color:#09090B;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Inter,Arial,sans-serif;color:#E4E4E7;">
  <div style="display:none;max-height:0;overflow:hidden;opacity:0;">${preheader}</div>
  <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="background-color:#09090B;padding:36px 16px;">
    <tr>
      <td align="center">
        <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="max-width:560px;background-color:#121216;border:1px solid rgba(212,175,55,0.28);border-radius:20px;overflow:hidden;box-shadow:0 24px 60px rgba(0,0,0,0.65);">
          <!-- Top Accent Bar -->
          <tr>
            <td style="height:4px;background:linear-gradient(90deg,#96781E 0%,#F5E298 50%,#D4AF37 100%);font-size:0;line-height:0;">&nbsp;</td>
          </tr>
          <!-- Brand Header -->
          <tr>
            <td align="center" style="padding:36px 32px 24px;background:linear-gradient(180deg,#1A1610 0%,#121216 100%);border-bottom:1px solid rgba(255,255,255,0.06);">
              <div style="display:inline-block;width:54px;height:54px;line-height:54px;border-radius:27px;background:rgba(212,175,55,0.14);border:1px solid rgba(212,175,55,0.45);font-size:26px;margin-bottom:14px;">&#128293;</div>
              <h1 style="margin:0;color:#F5E298;font-size:28px;font-weight:900;letter-spacing:8px;text-transform:uppercase;">${APP_NAME}</h1>
              <p style="margin:8px 0 0;color:#A1A1AA;font-size:11px;font-weight:700;letter-spacing:3px;text-transform:uppercase;">Verified Campus Society</p>
            </td>
          </tr>
          <!-- Body Content -->
          <tr>
            <td style="padding:34px 32px 30px;color:#E4E4E7;font-size:15px;line-height:1.65;">
              ${content}
            </td>
          </tr>
          <!-- Footer -->
          <tr>
            <td align="center" style="padding:22px 32px;background-color:#0D0D10;border-top:1px solid rgba(255,255,255,0.06);">
              <p style="margin:0;color:#71717A;font-size:12px;line-height:1.6;">
                &copy; ${new Date().getFullYear()} Flayra &bull; Verified University Network<br />
                Exclusively for accredited .edu, .ac.in &amp; .edu.in students.
              </p>
            </td>
          </tr>
        </table>
      </td>
    </tr>
  </table>
</body>
</html>
`;

const goldButton = (label, href = APP_URL) => `
  <table role="presentation" cellspacing="0" cellpadding="0" border="0" style="margin:28px auto 6px;">
    <tr>
      <td align="center" style="border-radius:12px;background:linear-gradient(135deg,#F5E298 0%,#D4AF37 60%,#B89228 100%);">
        <a href="${href}" target="_blank" rel="noopener noreferrer" style="display:inline-block;padding:14px 34px;font-size:14px;font-weight:800;letter-spacing:1.5px;text-transform:uppercase;color:#09090B;text-decoration:none;">${label}</a>
      </td>
    </tr>
  </table>
`;

exports.sendOTPEmail = async (email, otp, type = 'signup') => {
  const subject = type === 'signup' ? 'Flayra — Your Verification Code' : 'Flayra — Your Login Code';
  const title = type === 'signup' ? 'Verify Your Campus Email' : 'Welcome Back to Flayra';
  const message = type === 'signup'
    ? 'Use the 6-digit verification code below to activate your student account and enter your campus society.'
    : 'Use the one-time access code below to sign in securely to your Flayra account.';

  const html = emailWrapper(`
    <h2 style="margin:0 0 12px;color:#FFFFFF;font-size:22px;font-weight:800;text-align:center;">${title}</h2>
    <p style="margin:0 0 26px;color:#A1A1AA;font-size:15px;text-align:center;">${message}</p>
    <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="margin:0 0 24px;">
      <tr>
        <td align="center" style="background-color:#181611;border:1px dashed rgba(212,175,55,0.55);border-radius:14px;padding:24px 16px;">
          <div style="font-family:'SFMono-Regular',Consolas,'Liberation Mono',Menlo,monospace;font-size:38px;font-weight:900;letter-spacing:12px;color:#F5E298;padding-left:12px;">${otp}</div>
          <p style="margin:10px 0 0;color:#D4AF37;font-size:12px;font-weight:700;letter-spacing:1px;text-transform:uppercase;">Expires in 5 minutes</p>
        </td>
      </tr>
    </table>
    <p style="margin:0;color:#71717A;font-size:13px;text-align:center;">
      Never share this code with anyone. If you didn&apos;t request it, you can safely ignore this email.
    </p>
  `, `Your Flayra verification code is ${otp}`);

  return sendViaProvider({
    to: email,
    subject,
    html,
    text: `Your Flayra verification code is: ${otp} (expires in 5 minutes).`,
  });
};

exports.sendWelcomeEmail = async (email, firstName) => {
  const html = emailWrapper(`
    <h2 style="margin:0 0 12px;color:#FFFFFF;font-size:22px;font-weight:800;text-align:center;">Welcome to Flayra, ${firstName}</h2>
    <p style="margin:0 0 22px;color:#A1A1AA;font-size:15px;text-align:center;">
      Your university email is verified. You&apos;re officially part of the campus society built for real connections.
    </p>
    <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="background-color:#18181F;border:1px solid rgba(255,255,255,0.07);border-radius:14px;padding:18px 20px;">
      <tr><td style="padding:6px 0;color:#E4E4E7;font-size:14px;"><strong style="color:#F5E298;">01 &nbsp;</strong>Complete your profile with your vibe &amp; photo.</td></tr>
      <tr><td style="padding:6px 0;color:#E4E4E7;font-size:14px;"><strong style="color:#F5E298;">02 &nbsp;</strong>Explore <strong>Discover</strong> &amp; the live <strong>Campus Radar</strong>.</td></tr>
      <tr><td style="padding:6px 0;color:#E4E4E7;font-size:14px;"><strong style="color:#F5E298;">03 &nbsp;</strong>Join voice <strong>Communities</strong>, post <strong>Reels</strong> &amp; vote on <strong>Crushh</strong>.</td></tr>
    </table>
    ${goldButton('Enter Flayra', APP_URL)}
    <p style="margin:14px 0 0;color:#71717A;font-size:12px;text-align:center;">
      Or open directly: <a href="${APP_URL}" style="color:#D4AF37;text-decoration:none;">${APP_URL}</a>
    </p>
  `, `Welcome to Flayra, ${firstName}! Your student account is verified.`);

  return sendViaProvider({
    to: email,
    subject: 'Welcome to Flayra — You\'re In',
    html,
    text: `Welcome to Flayra, ${firstName}! Your account is verified. Open Flayra: ${APP_URL}`,
  });
};

exports.sendWelcomeBackEmail = async (email, firstName) => {
  const html = emailWrapper(`
    <h2 style="margin:0 0 12px;color:#FFFFFF;font-size:22px;font-weight:800;text-align:center;">Good to see you again, ${firstName}</h2>
    <p style="margin:0 0 22px;color:#A1A1AA;font-size:15px;text-align:center;">
      You&apos;ve signed back into your Flayra account. Here&apos;s what&apos;s waiting for you on campus today:
    </p>
    <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="background-color:#18181F;border:1px solid rgba(255,255,255,0.07);border-radius:14px;padding:18px 20px;">
      <tr><td style="padding:6px 0;color:#E4E4E7;font-size:14px;">&#10024; New Aura Chemistry matches in <strong>Discover</strong></td></tr>
      <tr><td style="padding:6px 0;color:#E4E4E7;font-size:14px;">&#127916; Trending campus <strong>Reels</strong> &amp; live voice rooms</td></tr>
      <tr><td style="padding:6px 0;color:#E4E4E7;font-size:14px;">&#128172; Latest messages &amp; nearby <strong>Hangout Pings</strong></td></tr>
    </table>
    ${goldButton('Open Flayra', APP_URL)}
  `, `Welcome back to Flayra, ${firstName}!`);

  return sendViaProvider({
    to: email,
    subject: 'Welcome Back to Flayra',
    html,
    text: `Welcome back to Flayra, ${firstName}! Open Flayra: ${APP_URL}`,
  });
};

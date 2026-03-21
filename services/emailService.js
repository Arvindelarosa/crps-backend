const nodemailer = require('nodemailer');
const fs = require('fs');
const path = require('path');

const generateOtp = () => String(Math.floor(100000 + Math.random() * 900000));

const createTransporter = () => nodemailer.createTransport({
  host: process.env.SMTP_HOST || 'smtp.gmail.com',
  port: parseInt(process.env.SMTP_PORT || '587'),
  secure: false,
  auth: { user: process.env.SMTP_USER, pass: process.env.SMTP_PASS },
});

// Load LGU logo as Base64 so it embeds inline in the email
const getLogoBase64 = () => {
  try {
    const logoPath = path.join(__dirname, '../../imageslogos/lgumambulogo.png');
    const data = fs.readFileSync(logoPath);
    return data.toString('base64');
  } catch (e) {
    return null;
  }
};

const sendOtpEmail = async (email, otp, fullName) => {
  if (!process.env.SMTP_USER || !process.env.SMTP_PASS) {
    console.log(`[DEV] OTP for ${email}: ${otp}`);
    return;
  }
  const transporter = createTransporter();

  // Safely format the sender so it doesn't get rejected by strict SMTP servers
  const senderEmail = process.env.SMTP_FROM || process.env.SMTP_USER;
  const from = `"CRPS System" <${senderEmail}>`;

  // Provide both HTML (with Logo) and plain text fallback
  const textContent = `Magandang araw, ${fullName}!\n\nYour One-Time Password (OTP) for CRPS Login is: ${otp}\n\nThis OTP is valid for 10 minutes. Do not share it with anyone.`;

  const logoBase64 = getLogoBase64();
  // Use CID inline attachment if logo file is available, otherwise fallback to external URL
  const logoSrc = logoBase64
    ? 'cid:lgumambulogo'
    : 'https://upload.wikimedia.org/wikipedia/commons/thumb/c/ca/Ph_seal_occidental_mindoro_mamburao.png/240px-Ph_seal_occidental_mindoro_mamburao.png';

  const htmlContent = `
    <div style="font-family:Arial,sans-serif;max-width:520px;margin:auto;border:1px solid #e0e0e0;border-radius:10px;overflow:hidden;background-color:#ffffff;">
      <!-- HEADER -->
      <div style="background:linear-gradient(135deg, #1B4F72, #154360);padding:28px 24px;text-align:center;">
        <img src="${logoSrc}" alt="LGU Mamburao Official Seal" style="width:80px;height:80px;object-fit:contain;display:block;margin:0 auto 14px;border-radius:50%;background:#fff;padding:4px;"/>
        <h2 style="color:#ffffff;margin:0;font-size:18px;letter-spacing:0.5px;font-weight:700;">Centralized Residents Profiling System</h2>
        <p style="color:#AED6F1;margin:5px 0 0;font-size:13px;">LGU Mamburao, Occidental Mindoro</p>
      </div>

      <!-- BODY -->
      <div style="padding:32px 28px;">
        <p style="font-size:16px;color:#1a1a1a;margin:0 0 8px;">Magandang araw, <strong>${fullName}</strong>!</p>
        <p style="font-size:14px;color:#555;margin:0 0 24px;">Narito ang iyong <strong>One-Time Password (OTP)</strong> para sa iyong pag-login sa CRPS:</p>

        <!-- OTP BOX -->
        <div style="text-align:center;margin:0 0 24px;background-color:#F0F6FF;padding:20px;border-radius:10px;border:2px dashed #1B4F72;">
          <span style="font-size:44px;font-weight:900;letter-spacing:14px;color:#1B4F72;font-family:'Courier New',monospace;display:inline-block;margin-left:14px;">${otp}</span>
        </div>

        <p style="color:#DC2626;font-size:13px;font-weight:bold;text-align:center;margin:0 0 8px;">
          ⏱️ Ang OTP na ito ay valid lamang ng <u>10 minuto</u>.
        </p>
        <p style="color:#888;font-size:13px;text-align:center;margin:0 0 24px;">
          Huwag ibahagi ang code na ito sa kahit sino. Kung hindi ikaw ang humiling nito, balewalain ang email na ito.
        </p>

        <hr style="border:none;border-top:1px solid #E2E8F0;margin:0 0 20px;"/>

        <!-- FOOTER -->
        <div style="text-align:center;">
          <img src="${logoSrc}" alt="LGU Mamburao" style="width:36px;height:36px;object-fit:contain;vertical-align:middle;margin-right:6px;border-radius:50%;background:#f0f0f0;padding:2px;"/>
          <span style="color:#1B4F72;font-size:12px;font-weight:600;vertical-align:middle;">LGU Mamburao – CRPS Official System</span>
          <p style="color:#94A3B8;font-size:11px;margin:8px 0 0;">Ito ay awtomatikong mensahe. Mangyaring huwag sumagot.</p>
        </div>
      </div>
    </div>
  `;

  // Build attachments array — attach logo as inline CID if available
  const attachments = logoBase64
    ? [
        {
          filename: 'lgumambulogo.png',
          content: logoBase64,
          encoding: 'base64',
          cid: 'lgumambulogo', // matches src="cid:lgumambulogo" in HTML
          contentDisposition: 'inline',
        },
      ]
    : [];

  await transporter.sendMail({
    from,
    to: email,
    subject: '🔐 CRPS Login Verification Code – LGU Mamburao',
    text: textContent,
    html: htmlContent,
    attachments,
  });
};

const sendApprovalEmail = async (email, fullName) => {
  if (!process.env.SMTP_USER || !process.env.SMTP_PASS) {
    console.log(`[DEV] Approval Email for ${email}`);
    return;
  }
  const transporter = createTransporter();
  const senderEmail = process.env.SMTP_FROM || process.env.SMTP_USER;
  const from = `"CRPS System" <${senderEmail}>`;

  const logoBase64 = getLogoBase64();
  const logoSrc = logoBase64 ? 'cid:lgumambulogo' : 'https://upload.wikimedia.org/wikipedia/commons/thumb/c/ca/Ph_seal_occidental_mindoro_mamburao.png/240px-Ph_seal_occidental_mindoro_mamburao.png';

  const htmlContent = `
    <div style="font-family:Arial,sans-serif;max-width:520px;margin:auto;border:1px solid #e0e0e0;border-radius:10px;overflow:hidden;background-color:#ffffff;">
      <div style="background:linear-gradient(135deg, #1B4F72, #154360);padding:28px 24px;text-align:center;">
        <img src="${logoSrc}" alt="LGU Mamburao Official Seal" style="width:80px;height:80px;object-fit:contain;display:block;margin:0 auto 14px;border-radius:50%;background:#fff;padding:4px;"/>
        <h2 style="color:#ffffff;margin:0;font-size:20px;font-weight:700;">Account Approved!</h2>
        <p style="color:#AED6F1;margin:5px 0 0;font-size:13px;">Centralized Residents Profiling System</p>
      </div>
      <div style="padding:32px 28px;text-align:center;">
        <p style="font-size:16px;color:#1a1a1a;margin:0 0 10px;">Magandang araw, <strong>${fullName}</strong>!</p>
        <p style="font-size:14px;color:#555;line-height:1.5;margin:0 0 25px;">
          Ang iyong account ay matagumpay na na-activate ng aming administrator. 
          Maaari mo na ngayong i-access at gamitin ang system.
        </p>
        <div style="margin:0 0 30px;">
           <a href="${process.env.FRONTEND_URL || 'http://localhost:5173'}/login" 
              style="background-color:#1B4F72;color:white;padding:14px 30px;text-decoration:none;border-radius:8px;font-weight:bold;display:inline-block;box-shadow:0 4px 6px rgba(0,0,0,0.1);">
              LOGIN TO CRPS
           </a>
        </div>
        <hr style="border:none;border-top:1px solid #E2E8F0;margin:0 0 20px;"/>
        <div style="color:#64748B;font-size:12px;">
           <p style="margin:0 0 5px;">Mula sa LGU Mamburao,</p>
           <p style="margin:0;color:#1B4F72;font-weight:bold;">Arvin Dela Rosa</p>
           <p style="margin:2px 0 0;font-style:italic;">System Developer & Owner</p>
        </div>
      </div>
    </div>
  `;

  const attachments = logoBase64 ? [{
    filename: 'lgumambulogo.png',
    content: logoBase64,
    encoding: 'base64',
    cid: 'lgumambulogo',
    contentDisposition: 'inline',
  }] : [];

  await transporter.sendMail({
    from,
    to: email,
    subject: '✅ Account Approved – Centralized Residents Profiling System',
    html: htmlContent,
    attachments
  });
};

module.exports = { generateOtp, sendOtpEmail, sendApprovalEmail };

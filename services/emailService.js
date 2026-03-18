const nodemailer = require('nodemailer');

const generateOtp = () => String(Math.floor(100000 + Math.random() * 900000));

const createTransporter = () => nodemailer.createTransport({
  host: process.env.SMTP_HOST || 'smtp.gmail.com',
  port: parseInt(process.env.SMTP_PORT || '587'),
  secure: false,
  auth: { user: process.env.SMTP_USER, pass: process.env.SMTP_PASS },
});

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
  
  const htmlContent = `
    <div style="font-family:Arial,sans-serif;max-width:480px;margin:auto;border:1px solid #e0e0e0;border-radius:8px;overflow:hidden;background-color:#ffffff;">
      <div style="background:linear-gradient(135deg, #1B4F72, #154360);padding:24px;text-align:center;">
        <img src="https://upload.wikimedia.org/wikipedia/commons/thumb/c/ca/Ph_seal_occidental_mindoro_mamburao.png/240px-Ph_seal_occidental_mindoro_mamburao.png" alt="Mamburao Logo" style="width:70px;height:70px;margin-bottom:12px;display:block;margin-left:auto;margin-right:auto;"/>
        <h2 style="color:#ffffff;margin:0;font-size:20px;letter-spacing:0.5px;">Centralized Residents Profiling System</h2>
        <p style="color:#AED6F1;margin:6px 0 0;font-size:14px;">LGU Mamburao, Occidental Mindoro</p>
      </div>
      <div style="padding:32px 24px;">
        <p style="font-size:16px;color:#333;">Magandang araw, <strong>${fullName}</strong>!</p>
        <p style="font-size:15px;color:#555;">Your One-Time Password (OTP) for secure login verification is:</p>
        
        <div style="text-align:center;margin:32px 0;background-color:#F8FAFC;padding:16px;border-radius:8px;border:1px dashed #CBD5E1;">
          <span style="font-size:42px;font-weight:900;letter-spacing:12px;color:#1B4F72;font-family:monospace;display:inline-block;margin-left:12px;">${otp}</span>
        </div>
        
        <p style="color:#DC2626;font-size:13px;font-weight:bold;text-align:center;">
          ⏱️ This verification code is valid for 10 minutes.
        </p>
        <p style="color:#888;font-size:13px;text-align:center;">
          Do not share this code with anyone. If you did not request this login, please ignore this email.
        </p>
        
        <hr style="border:none;border-top:1px solid #E2E8F0;margin:32px 0 24px;"/>
        <p style="color:#94A3B8;font-size:11px;text-align:center;margin:0;">
          This is an automated message from the CRPS System. Please do not reply.
        </p>
      </div>
    </div>
  `;

  await transporter.sendMail({
    from,
    to: email,
    subject: 'CRPS Login Verification Code',
    text: textContent,
    html: htmlContent,
  });
};

module.exports = { generateOtp, sendOtpEmail };

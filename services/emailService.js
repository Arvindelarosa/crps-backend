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
  await transporter.sendMail({
    from: process.env.SMTP_FROM || 'CRPS System <noreply@crps.gov.ph>',
    to: email,
    subject: 'CRPS Login OTP',
    html: `
      <div style="font-family:Arial,sans-serif;max-width:480px;margin:auto;border:1px solid #e0e0e0;border-radius:8px;overflow:hidden;">
        <div style="background:#1B4F72;padding:20px;text-align:center;">
          <h2 style="color:#fff;margin:0;">CRPS – Centralized Residents Profiling System</h2>
          <p style="color:#AED6F1;margin:4px 0 0;">Mamburao, Occidental Mindoro</p>
        </div>
        <div style="padding:24px;">
          <p>Magandang araw, <strong>${fullName}</strong>!</p>
          <p>Your One-Time Password (OTP) for login is:</p>
          <div style="text-align:center;margin:24px 0;">
            <span style="font-size:36px;font-weight:bold;letter-spacing:8px;color:#1B4F72;font-family:monospace;">${otp}</span>
          </div>
          <p style="color:#888;font-size:13px;">This OTP is valid for <strong>10 minutes</strong>. Do not share it with anyone.</p>
          <hr style="border:none;border-top:1px solid #eee;"/>
          <p style="color:#aaa;font-size:11px;text-align:center;">CRPS – Official Use Only | Mamburao, Occidental Mindoro</p>
        </div>
      </div>
    `,
  });
};

module.exports = { generateOtp, sendOtpEmail };

const axios = require('axios');

const sendOtpSms = async (phone, otp) => {
  const apiKey = process.env.SEMAPHORE_API_KEY;
  if (!apiKey) {
    console.log(`[DEV] SMS OTP for ${phone}: ${otp}`);
    return;
  }
  try {
    await axios.post('https://api.semaphore.co/api/v4/messages', {
      apikey: apiKey,
      number: phone,
      message: `Your CRPS login OTP is: ${otp}. Valid for 10 minutes. Do not share.`,
      sendername: process.env.SEMAPHORE_SENDER_NAME || 'CRPS',
    });
  } catch (err) {
    console.error('SMS send failed:', err.message);
  }
};

module.exports = { sendOtpSms };

const axios = require('axios');

/**
 * Sends an SMS using the Semaphore API.
 * 50 free credits available for new accounts.
 * Signup at semaphore.co to get your API KEY.
 */
const sendSms = async (phoneNumber, message) => {
  const apiKey = process.env.SEMAPHORE_API_KEY;
  const senderName = process.env.SEMAPHORE_SENDER_NAME || 'SEMAPHORE';

  if (!apiKey) {
    console.warn('⚠️ [SMS Service] SEMAPHORE_API_KEY is not set in .env.');
    console.log(`[SMS MOCK] To: ${phoneNumber} | Msg: ${message}`);
    return false;
  }

  try {
    console.log(`📲 Sending Semaphore SMS to ${phoneNumber}...`);
    
    const response = await axios.post('https://api.semaphore.co/api/v4/messages', {
      apikey: apiKey,
      number: phoneNumber,
      message: message,
      sendername: senderName
    });

    if (response.data && response.status === 200) {
      console.log(`✅ SMS successfully sent via Semaphore!`);
      return true;
    }
    
    return false;
  } catch (error) {
    console.error('❌ [SMS Service] Semaphore API error:', error.response?.data || error.message);
    return false;
  }
};

/**
 * Special wrapper for OTP (Legacy support)
 */
const sendOtpSms = async (phone, otp) => {
  const message = `Your CRPS login OTP is: ${otp}. Valid for 10 minutes. Do not share.`;
  return await sendSms(phone, message);
};

module.exports = {
  sendSms,
  sendOtpSms
};

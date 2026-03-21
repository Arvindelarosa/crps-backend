const crypto = require('crypto');

// Must be 32 bytes for aes-256-cbc
const ENCRYPTION_KEY = process.env.KP_ENCRYPTION_SECRET 
  ? Buffer.from(process.env.KP_ENCRYPTION_SECRET, 'hex') 
  : crypto.randomBytes(32); 

const IV_LENGTH = 16; // For AES, this is always 16

/**
 * Encrypts a string into a colon-separated string of IV:EncryptedData
 * @param {string} text 
 * @returns {string} 
 */
function encrypt(text) {
  if (!text) return text;
  try {
    const iv = crypto.randomBytes(IV_LENGTH);
    const cipher = crypto.createCipheriv('aes-256-cbc', ENCRYPTION_KEY, iv);
    let encrypted = cipher.update(text);
    encrypted = Buffer.concat([encrypted, cipher.final()]);
    return iv.toString('hex') + ':' + encrypted.toString('hex');
  } catch (err) {
    console.error('Encryption error:', err);
    return text;
  }
}

/**
 * Decrypts a string formatted as IV:EncryptedData
 * @param {string} text 
 * @returns {string}
 */
function decrypt(text) {
  if (!text || !text.includes(':')) return text;
  try {
    const textParts = text.split(':');
    const iv = Buffer.from(textParts.shift(), 'hex');
    const encryptedText = Buffer.from(textParts.join(':'), 'hex');
    const decipher = crypto.createDecipheriv('aes-256-cbc', ENCRYPTION_KEY, iv);
    let decrypted = decipher.update(encryptedText);
    decrypted = Buffer.concat([decrypted, decipher.final()]);
    return decrypted.toString();
  } catch (err) {
    // If it fails to decrypt, it might not be encrypted yet
    return text;
  }
}

module.exports = { encrypt, decrypt };

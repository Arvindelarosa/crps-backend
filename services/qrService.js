const QRCode = require('qrcode');
const path = require('path');
const fs = require('fs');

const QR_DIR = path.join(__dirname, '../uploads/qrcodes');

const generateQR = async (residentId, data) => {
  if (!fs.existsSync(QR_DIR)) fs.mkdirSync(QR_DIR, { recursive: true });
  const filePath = path.join(QR_DIR, `${residentId}.png`);
  await QRCode.toFile(filePath, typeof data === 'string' ? data : JSON.stringify(data), {
    color: { dark: '#1B4F72', light: '#FFFFFF' },
    width: 300, margin: 2,
  });
  return filePath;
};

module.exports = { generateQR };

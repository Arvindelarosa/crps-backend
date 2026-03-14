const mysql = require('mysql2/promise');
require('dotenv').config();

async function updateEmail() {
  try {
    const connection = await mysql.createConnection({
      host: process.env.DB_HOST || 'localhost',
      user: process.env.DB_USER || 'root',
      password: process.env.DB_PASS || '',
      database: 'crps_db',
      port: process.env.DB_PORT || 3306
    });
    
    await connection.query('UPDATE users SET email = ? WHERE username = ?', ['arvinadelarosa@gmail.com', 'superadmin']);
    console.log('✅ Admin email updated to arvinadelarosa@gmail.com');
    process.exit(0);
  } catch (error) {
    console.error('❌ Failed to update email:', error.message);
    process.exit(1);
  }
}

updateEmail();

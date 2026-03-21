require('dotenv').config();
const bcrypt = require('bcryptjs');
const { Barangay, User } = require('../models');

const run = async () => {
  try {
    const barangays = await Barangay.findAll();
    let count = 0;

    for (const b of barangays) {
      // Exclude Poblacion 1 since it already has superadmin
      const shortName = b.barangay_name.split(' (')[0].toLowerCase().replace(/\s/g, '');
      const username = `admin_${shortName}`;
      
      const exists = await User.findOne({ where: { username } });
      
      if (!exists) {
        const hash = await bcrypt.hash(`${shortName}@2024`, 12);
        
        await User.create({
          barangay_id: b.id,
          username,
          password_hash: hash,
          full_name: `${b.barangay_name} Admin`,
          role: 'barangay_admin',
          position: 'Barangay Administrator',
          is_active: 1
        });
        console.log(`✅ Created: ${username} | Pass: ${shortName}@2024 | Barangay: ${b.barangay_name}`);
        count++;
      }
    }

    console.log(`\n🎉 Seeded ${count} new barangay admin accounts!`);
    process.exit(0);
  } catch (err) {
    console.error('❌ Failed:', err);
    process.exit(1);
  }
};

run();

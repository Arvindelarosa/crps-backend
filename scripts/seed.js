require('dotenv').config();
const bcrypt = require('bcryptjs');
const { sequelize, Barangay, User } = require('../models');

const seed = async () => {
  try {
    await sequelize.authenticate();
    console.log('Connected to MySQL...');

    // Seed barangays
    const barangays = [
      { barangay_code: 'BRY-BAL', barangay_name: 'Balansay' },
      { barangay_code: 'BRY-FAT', barangay_name: 'Fatima (Tii)' },
      { barangay_code: 'BRY-PAY', barangay_name: 'Payompon' },
      { barangay_code: 'BRY-SLU', barangay_name: 'San Luis (Ligang)' },
      { barangay_code: 'BRY-TAL', barangay_name: 'Talabaan' },
      { barangay_code: 'BRY-TAN', barangay_name: 'Tangkalan' },
      { barangay_code: 'BRY-TAY', barangay_name: 'Tayamaan' },
      { barangay_code: 'BRY-PB1', barangay_name: 'Poblacion 1' },
      { barangay_code: 'BRY-PB2', barangay_name: 'Poblacion 2' },
    ];
    for (const b of barangays) {
      await Barangay.findOrCreate({ where: { barangay_code: b.barangay_code }, defaults: b });
    }
    console.log('✅ Barangays seeded');

    // Create super admin
    const firstBarangay = await Barangay.findOne({ where: { barangay_code: 'BRY-PB1' } });
    const existingAdmin = await User.findOne({ where: { username: 'superadmin' } });
    if (!existingAdmin) {
      const hash = await bcrypt.hash('Admin@1234', 12);
      await User.create({
        barangay_id: firstBarangay.id,
        username: 'superadmin',
        password_hash: hash,
        full_name: 'System Administrator',
        role: 'super_admin',
        email: 'admin@crps.gov.ph',
        position: 'System Administrator',
        is_active: 1,
      });
      console.log('✅ Super admin created (username: superadmin, password: Admin@1234)');
    } else {
      console.log('ℹ️  Super admin already exists');
    }

    console.log('\n🎉 Seed complete! You can now start the server with: npm run dev');
    process.exit(0);
  } catch (err) {
    console.error('❌ Seed failed:', err);
    process.exit(1);
  }
};

seed();

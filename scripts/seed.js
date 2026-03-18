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
      { barangay_code: 'BRY-FAT', barangay_name: 'Fatima' },
      { barangay_code: 'BRY-PAY', barangay_name: 'Payompon' },
      { barangay_code: 'BRY-PB1', barangay_name: 'Poblacion 1' },
      { barangay_code: 'BRY-PB2', barangay_name: 'Poblacion 2' },
      { barangay_code: 'BRY-PB3', barangay_name: 'Poblacion 3' },
      { barangay_code: 'BRY-PB4', barangay_name: 'Poblacion 4' },
      { barangay_code: 'BRY-PB5', barangay_name: 'Poblacion 5' },
      { barangay_code: 'BRY-PB6', barangay_name: 'Poblacion 6' },
      { barangay_code: 'BRY-PB7', barangay_name: 'Poblacion 7' },
      { barangay_code: 'BRY-PB8', barangay_name: 'Poblacion 8' },
      { barangay_code: 'BRY-SLU', barangay_name: 'San Luis' },
      { barangay_code: 'BRY-TAL', barangay_name: 'Talabaan' },
      { barangay_code: 'BRY-TAN', barangay_name: 'Tangkalan' },
      { barangay_code: 'BRY-TAY', barangay_name: 'Tayamaan' }
    ];
    for (const b of barangays) {
      await Barangay.findOrCreate({ where: { barangay_code: b.barangay_code }, defaults: b });
    }
    console.log('✅ Barangays seeded');

    const firstBarangay = await Barangay.findOne({ where: { barangay_code: 'BRY-PB1' } });

    // Create super admin
    const existingAdmin = await User.findOne({ where: { username: 'superadmin' } });
    if (!existingAdmin) {
      const hash = await bcrypt.hash('Admin@1234', 12);
      await User.create({
        barangay_id: firstBarangay.id,
        username: 'superadmin',
        password_hash: hash,
        full_name: 'System Administrator',
        role: 'super_admin',
        email: 'arvinadelarosa@gmail.com',
        position: 'System Administrator',
        is_active: 1,
      });
      console.log('✅ Super admin created   (username: superadmin,    password: Admin@1234)');
    } else {
      console.log('ℹ️  Super admin already exists');
    }

    // Create LGU viewer demo account (cross-barangay read-only)
    const existingLgu = await User.findOne({ where: { username: 'lgu_mamburao' } });
    if (!existingLgu) {
      const hash = await bcrypt.hash('LGU@1234', 12);
      await User.create({
        barangay_id: firstBarangay.id,
        username: 'lgu_mamburao',
        password_hash: hash,
        full_name: 'LGU Mamburao Admin',
        role: 'lgu_viewer',
        email: 'arvinadelarosa@gmail.com',
        position: 'Municipal Planning Officer',
        is_active: 1,
      });
      console.log('✅ LGU viewer created    (username: lgu_mamburao,  password: LGU@1234)');
    } else {
      console.log('ℹ️  LGU viewer already exists');
    }

    console.log('\n🎉 Seed complete! Start the server with: npm run dev');
    process.exit(0);
  } catch (err) {
    console.error('❌ Seed failed:', err);
    process.exit(1);
  }
};

seed();

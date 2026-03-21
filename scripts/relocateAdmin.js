require('dotenv').config();
const { sequelize, Barangay, User } = require('../models');

async function relocate() {
  try {
    await sequelize.authenticate();
    
    // 1. Ensure DILG/Municipal Barangay exists
    const [dilg, created] = await Barangay.findOrCreate({
      where: { barangay_code: 'MUN-DILG' },
      defaults: {
        barangay_code: 'MUN-DILG',
        barangay_name: 'DILG - Municipal Office',
        municipality: 'Mamburao',
        province: 'Occidental Mindoro',
        captain_name: 'MLGOO',
        contact_number: 'N/A',
        email: 'dilg.mamburao@gmail.com'
      }
    });
    
    if (created) console.log('✅ Created DILG - Municipal Office entity');
    else console.log('ℹ️ DILG - Municipal Office entity already exists');

    // 2. Relocate Super Admin
    const superAdmin = await User.findOne({ where: { role: 'super_admin' } });
    if (superAdmin) {
      await superAdmin.update({ barangay_id: dilg.id });
      console.log(`✅ Relocated Super Admin (${superAdmin.username}) to DILG Office.`);
    }

    // 3. Optional: Create a demo Brgy Secretary for testing if needed
    // (Already exists in seed.js as barangay_admin)

    console.log('\n🎉 Relocation complete!');
    process.exit(0);
  } catch (err) {
    console.error('❌ Error relocating:', err);
    process.exit(1);
  }
}

relocate();

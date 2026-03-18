const { sequelize, User } = require('../models');

const updateEmail = async () => {
  try {
    await sequelize.authenticate();
    console.log('Connected to MySQL...');

    const user = await User.findOne({ where: { username: 'lgu_mamburao' } });
    if (user) {
      await user.update({ email: 'arvinadelarosa@gmail.com' });
      console.log('✅ Successfully updated lgu_mamburao email to arvinadelarosa@gmail.com!');
      
      const admin = await User.findOne({ where: { username: 'superadmin' } });
      if (admin) {
           await admin.update({ email: 'arvinadelarosa@gmail.com' });
           console.log('✅ Also updated superadmin email to arvinadelarosa@gmail.com!');
      }

    } else {
      console.log('❌ User lgu_mamburao not found in database.');
    }
    
    process.exit(0);
  } catch (err) {
    console.error('❌ Update failed:', err);
    process.exit(1);
  }
};

updateEmail();

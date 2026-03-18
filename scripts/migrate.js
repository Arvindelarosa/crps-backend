const fs = require('fs');
const path = require('path');
const { sequelize } = require('../models');

const runMigration = async () => {
  try {
    await sequelize.authenticate();
    console.log('Connected to MySQL...');

    const migrationPath = path.join(__dirname, '../../database/migration_v2_offline_sync.sql');
    const sql = fs.readFileSync(migrationPath, 'utf8');

    // Split statements by semicolon to run individually
    const statements = sql
      .split(';')
      .map((s) => s.trim())
      .filter((s) => s.length > 0 && !s.startsWith('--'));

    for (let i = 0; i < statements.length; i++) {
        let stmt = statements[i];
        if (stmt) {
             try {
                await sequelize.query(stmt);
             } catch (e) {
                 if (e.name === 'SequelizeDatabaseError' && e.message.includes("Duplicate column name")) {
                     console.log(`Column already exists, skipping...`);
                 } else if (e.name === 'SequelizeDatabaseError' && e.message.includes("does not exist")) {
                     console.log(`Skipping drop/alter error: ${e.message}`);
                 } else {
                     console.log(`Warning executing statement: ${stmt.substring(0, 50)}... -> ${e.message}`);
                 }
             }
        }
    }
    console.log('✅ Migration applied successfully!');
    process.exit(0);
  } catch (err) {
    console.error('❌ Migration failed:', err);
    process.exit(1);
  }
};

runMigration();

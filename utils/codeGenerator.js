const { Resident } = require('../models');

const BARANGAY_SHORT_MAP = {
  'BRY-BAL': 'BAL', 'BRY-FAT': 'FAT', 'BRY-PAY': 'PAY',
  'BRY-SLU': 'SLU', 'BRY-TAL': 'TAL', 'BRY-TAN': 'TAN',
  'BRY-TAY': 'TAY', 'BRY-PB1': 'PB1', 'BRY-PB2': 'PB2',
};

const generateResidentCode = async (barangayCode, barangayId) => {
  const short = BARANGAY_SHORT_MAP[barangayCode] || barangayCode.replace('BRY-', '');
  const year = new Date().getFullYear();
  const count = await Resident.count({ where: { barangay_id: barangayId } });
  return `${short}-${year}-${String(count + 1).padStart(5, '0')}`;
};

module.exports = { generateResidentCode, BARANGAY_SHORT_MAP };

const fs = require('fs');
const path = require('path');

const filesToUpdate = [
  "c:/mambu/crps/frontend/src/pages/Settings.jsx",
  "c:/mambu/crps/frontend/src/pages/Residents.jsx",
  "c:/mambu/crps/frontend/src/pages/Reports.jsx",
  "c:/mambu/crps/frontend/src/pages/KPCases.jsx",
  "c:/mambu/crps/frontend/src/pages/Households.jsx",
  "c:/mambu/crps/frontend/src/pages/Dashboard.jsx",
  "c:/mambu/crps/frontend/src/pages/Certificates.jsx",
  "c:/mambu/crps/frontend/src/pages/BarangayID.jsx",
  "c:/mambu/crps/frontend/src/components/settings/UserForm.jsx",
  "c:/mambu/crps/frontend/src/components/residents/ResidentForm.jsx",
  "c:/mambu/crps/frontend/src/components/kp/KPCaseForm.jsx",
  "c:/mambu/crps/frontend/src/components/households/HouseholdForm.jsx",
  "c:/mambu/crps/frontend/src/components/certificates/CertificateForm.jsx"
];

for (const filePath of filesToUpdate) {
  if (fs.existsSync(filePath)) {
    let content = fs.readFileSync(filePath, 'utf-8');
    
    // Replace alert( with toast.error(
    if (content.includes('alert(')) {
      content = content.replace(/alert\(/g, 'toast.error(');
      
      // Inject import if not exists
      if (!content.includes("import toast from 'react-hot-toast'")) {
         content = "import toast from 'react-hot-toast';\n" + content;
      }
      
      fs.writeFileSync(filePath, content);
      console.log('Replaced in:', filePath);
    }
  } else {
    console.log('File not found:', filePath);
  }
}

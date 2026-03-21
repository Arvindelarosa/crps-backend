require('dotenv').config();
const { sequelize, Barangay } = require('../models');

const barangayData = {
  'Balansay': { lat: 13.2091, lng: 120.6448, img: 'https://images.unsplash.com/photo-1577083552431-6e5fd01988ec?auto=format&fit=crop&w=800&q=80' },
  'Fatima':   { lat: 13.1709, lng: 120.6649, img: 'https://images.unsplash.com/photo-1589923188900-85dae523342b?auto=format&fit=crop&w=800&q=80' },
  'Payompon': { lat: 13.2200, lng: 120.6004, img: 'https://images.unsplash.com/photo-1517245386807-bb43f82c33c4?auto=format&fit=crop&w=800&q=80' },
  'Poblacion 1': { lat: 13.2238, lng: 120.5968, img: 'https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?auto=format&fit=crop&w=800&q=80' },
  'Poblacion 2': { lat: 13.2235, lng: 120.5975, img: 'https://images.unsplash.com/photo-1497366216548-37526070297c?auto=format&fit=crop&w=800&q=80' },
  'Poblacion 3': { lat: 13.2245, lng: 120.5952, img: 'https://images.unsplash.com/photo-1554469384-e58fac16e23a?auto=format&fit=crop&w=800&q=80' },
  'Poblacion 4': { lat: 13.2239, lng: 120.5937, img: 'https://images.unsplash.com/photo-1560179707-f14e90ef3623?auto=format&fit=crop&w=800&q=80' },
  'Poblacion 5': { lat: 13.2240, lng: 120.5920, img: 'https://images.unsplash.com/photo-1554469384-e58fac16e23a?auto=format&fit=crop&w=800&q=80' },
  'Poblacion 6': { lat: 13.2250, lng: 120.5920, img: 'https://images.unsplash.com/photo-1497366216548-37526070297c?auto=format&fit=crop&w=800&q=80' },
  'Poblacion 7': { lat: 13.2249, lng: 120.5891, img: 'https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?auto=format&fit=crop&w=800&q=80' },
  'Poblacion 8': { lat: 13.2267, lng: 120.5939, img: 'https://images.unsplash.com/photo-1517245386807-bb43f82c33c4?auto=format&fit=crop&w=800&q=80' },
  'San Luis':    { lat: 13.2559, lng: 120.6179, img: 'https://images.unsplash.com/photo-1577083552431-6e5fd01988ec?auto=format&fit=crop&w=800&q=80' },
  'Talabaan':    { lat: 13.1495, lng: 120.6896, img: 'https://images.unsplash.com/photo-1589923188900-85dae523342b?auto=format&fit=crop&w=800&q=80' },
  'Tangkalan':   { lat: 13.2752, lng: 120.6236, img: 'https://images.unsplash.com/photo-1517245386807-bb43f82c33c4?auto=format&fit=crop&w=800&q=80' },
  'Tayamaan':    { lat: 13.2316, lng: 120.5658, img: 'https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?auto=format&fit=crop&w=800&q=80' },
};

async function seed() {
  try {
    await sequelize.authenticate();
    console.log('Connected to MySQL.');

    for (const [name, data] of Object.entries(barangayData)) {
      const barangay = await Barangay.findOne({ where: { barangay_name: name } });
      if (barangay) {
        await barangay.update({
          latitude: data.lat,
          longitude: data.lng,
          image_url: data.img
        });
        console.log(`✅ Updated ${name} at [${data.lat}, ${data.lng}]`);
      } else {
        console.warn(`⚠️ Barangay not found in DB: ${name}`);
      }
    }
    console.log('\n🎉 Barangay location seeding complete!');
    process.exit(0);
  } catch (err) {
    console.error('❌ Error seeding:', err);
    process.exit(1);
  }
}

seed();


const axios = require('axios');

async function testApi() {
  try {
    const res = await axios.post('http://localhost:5000/api/predict', {
      city: 'Mumbai',
      panelCapacity: 10,
      panelEfficiency: 25,
      tiltAngle: 20
    });
    console.log('Keys:', Object.keys(res.data));
    console.log('DEBUG:', res.data.DEBUG_V5_STABLE);
    console.log('v5Stats Intensity:', res.data.v5Stats?.intensity);
  } catch (err) {
    console.error('API Error:', err.response?.data || err.message);
  }
}

testApi();


const axios = require('axios');

async function testApi() {
  try {
    const res = await axios.post('http://localhost:5000/api/predict', {
      city: 'Mumbai',
      panelCapacity: 10,
      panelEfficiency: 25,
      tiltAngle: 20
    });
    console.log('Response Structure:', Object.keys(res.data));
    console.log('v5Stats:', res.data.v5Stats);
    console.log('v4_stats:', res.data.v4_stats);
  } catch (err) {
    console.error('API Error:', err.response?.data || err.message);
  }
}

testApi();

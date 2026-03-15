/**
 * Predict Controller (v5 Stable)
 */
const predictService = require("../services/predictService");
const weatherService = require("../services/weatherService");
const { getUltraRecommendations, getV5Stats } = require("../services/recommendationService");
const { getCityCoords, getCities } = require("../services/cityService");

exports.predict = async (req, res) => {
  try {
    let { city, panelCapacity, panelEfficiency, tiltAngle } = req.body;

    const targetCity = (city || "Mumbai").trim();
    const capacity = Number(panelCapacity) || 5;
    const efficiency = Number(panelEfficiency) || 18;
    const tilt = (tiltAngle !== undefined && tiltAngle !== "") ? Number(tiltAngle) : null;

    const cityData = getCityCoords(targetCity);
    const lat = cityData ? cityData.lat : 20.0;

    const weather = await weatherService.fetchWeather(targetCity);
    
    const predictionData = await predictService.getPrediction({
      temperature: weather.temperature,
      clouds: weather.clouds,
      humidity: weather.humidity,
      panelCapacity: capacity,
      panelEfficiency: efficiency,
      latitude: lat,
      tiltAngle: (tilt !== null) ? tilt : lat
    });

    const recommendations = getUltraRecommendations(predictionData, capacity, weather);
    const v5Stats = getV5Stats(predictionData, capacity, weather, efficiency, (tilt !== null) ? tilt : lat);

    const peakSunHours = Number((predictionData.predictedSolarOutput / (capacity || 1) * 5.5).toFixed(1));
    const monthlySavings = predictionData.predictedSolarOutput * 5 * 30 * 0.15;
    const roiMonths = Math.round((capacity * 1000) / (monthlySavings || 1)) || 0;
    const carbonOffset = Number((predictionData.predictedSolarOutput * 365 * 0.4).toFixed(1));

    const finalResponse = {
      ...predictionData,
      weather,
      recommendations,
      v5Stats,
      v4_stats: {
        peakSunHours,
        roiMonths,
        carbonOffset,
        currency: "USD"
      }
    };
    
    res.setHeader('X-Debug-V5', 'STABLE_ALPHA');
    console.log("[PredictController] Responding with Orchestrated Object. Keys:", Object.keys(finalResponse));
    return res.json(finalResponse);
  } catch (err) {
    console.error("[PredictController] Critical Error:", err.message);
    return res.status(500).json({ error: err.message });
  }
};

exports.listCities = (req, res) => {
  res.json(getCities());
};

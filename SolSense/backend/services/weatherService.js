/**
 * Weather Service
 * Calls OpenWeatherMap API and extracts relevant fields.
 */

const axios = require("axios");

const API_KEY = process.env.OPENWEATHER_API_KEY;
const BASE_URL = "https://api.openweathermap.org/data/2.5/weather";

/**
 * Fetch current weather for a city.
 * @param {string} city — city name (e.g. "Mumbai")
 * @returns {Object} simplified weather object
 */
async function fetchWeather(city) {
  const apiKey = process.env.OPENWEATHER_API_KEY;
  const baseUrl = "https://api.openweathermap.org/data/2.5/weather";

  console.log(`[WeatherService] Calling OWM for ${city} with key: ${apiKey ? apiKey.substring(0, 4) + '...' : 'MISSING'}`);

  if (!apiKey || apiKey === "YOUR_API_KEY_HERE" || apiKey === "") {
    throw new Error(
      "OpenWeatherMap API key is not set. Add OPENWEATHER_API_KEY to backend/.env"
    );
  }

  try {
    const response = await axios.get(baseUrl, {
      params: {
        q: city,
        appid: apiKey,
        units: "metric", // Celsius
      },
    });

    const data = response.data;
    return {
      city: data.name,
      country: data.sys.country,
      temperature: data.main.temp,           // °C
      feelsLike: data.main.feels_like,       // °C
      humidity: data.main.humidity,           // %
      clouds: data.clouds.all,               // %
      windSpeed: data.wind.speed,            // m/s
      description: data.weather[0].description,
      icon: data.weather[0].icon,
      sunrise: data.sys.sunrise,             // UNIX timestamp
      sunset: data.sys.sunset,               // UNIX timestamp
    };
  } catch (err) {
    if (err.response && (err.response.status === 401 || err.response.status === 403 || err.response.status === 404)) {
      const is404 = err.response.status === 404;
      console.warn(`[WeatherService] ${is404 ? 'City not found (404)' : 'Invalid API key (401)'}. Falling back to MOCK data for ${city}.`);
      
      return {
        city: city + (is404 ? " (Region)" : " (Demo)"),
        country: "OWM",
        temperature: 24.5,
        feelsLike: 26.2,
        humidity: 45,
        clouds: 0, // Clear sky for cities not found
        windSpeed: 3.5,
        description: is404 ? "local microclimate (Mock)" : "clear sky (Demo Mode - Invalid API Key)",
        icon: "01d",
        sunrise: Math.floor(Date.now() / 1000) - 10000,
        sunset: Math.floor(Date.now() / 1000) + 10000,
        isMock: true
      };
    }
    
    if (err.response) {
      console.error(`[WeatherService] OWM Error ${err.response.status}:`, JSON.stringify(err.response.data));
    }
    throw err;
  }
}

module.exports = { fetchWeather };

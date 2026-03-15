/**
 * DashboardPage (v5 - Amber Glow)
 * Standardized for v5 tech metrics and theme.
 */

import { useState, useEffect } from "react";
import { listCities } from "../services/weatherService";
import { getPrediction } from "../services/predictService";
import { listProfiles } from "../services/profileService";
import WeatherCard from "../components/WeatherCard";
import PredictionCard from "../components/PredictionCard";
import SolarChart from "../components/SolarChart";
import DayPlanner from "../components/DayPlanner";

export default function DashboardPage() {
  const [profiles, setProfiles] = useState([]);
  const [cities, setCities] = useState([]);
  const [selectedProfileId, setSelectedProfileId] = useState("");

  const [city, setCity] = useState("Mumbai");
  const [panelCapacity, setPanelCapacity] = useState("5");
  const [panelEfficiency, setPanelEfficiency] = useState("18");
  const [tiltAngle, setTiltAngle] = useState("");
  
  const [prediction, setPrediction] = useState(null);
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    const initPage = async () => {
      try {
        const [profData, cityData] = await Promise.all([listProfiles(), listCities()]);
        setProfiles(profData);
        setCities(cityData);
      } catch (err) {
        console.error("Init failed:", err);
      }
    };
    initPage();
  }, []);

  const handleProfileSelect = (e) => {
    const id = e.target.value;
    setSelectedProfileId(id);
    if (!id) return;

    const profile = profiles.find(p => String(p.id) === String(id));
    if (profile) {
      setCity(profile.locationCity || "Mumbai");
      setPanelCapacity(String(profile.panelCapacity || "5"));
      setPanelEfficiency(String(profile.panelEfficiency || "18"));
      setTiltAngle(profile.tiltAngle ? String(profile.tiltAngle) : "");
    }
  };

  const handleAnalyze = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError("");

    try {
      const predData = await getPrediction({
        city,
        panelCapacity: Number(panelCapacity),
        panelEfficiency: Number(panelEfficiency),
        tiltAngle: tiltAngle ? Number(tiltAngle) : undefined
      });
      
      console.log("[Dashboard] Analysis Result:", predData);
      setPrediction(predData);

      const profileName = profiles.find(p => p.id === selectedProfileId)?.profileName || city;
      setHistory((prev) => [
        ...prev,
        {
          label: `${profileName} (${new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })})`,
          output: predData.predictedSolarOutput,
        },
      ].slice(-10));

    } catch (err) {
      setError(err.response?.data?.error || "Analysis failed.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="page-container">
      <div className="flex flex-col lg:flex-row justify-between items-end mb-12 gap-8">
        <div>
          <h1 className="section-title">Solar IQ Ultra</h1>
          <p className="text-gray-400 font-bold text-lg mt-1 lowercase italic">Advanced energy intelligence & monitoring.</p>
        </div>
        
        <div className="bg-white/50 p-4 rounded-2xl border border-amber-50">
          <label className="block text-[9px] font-black text-amber-500 uppercase mb-2 ml-1">System Profile</label>
          <select 
            value={selectedProfileId}
            onChange={handleProfileSelect}
            className="bg-white border-amber-100 rounded-xl px-4 py-2 text-sm font-bold text-[#2D241E]"
          >
            <option value="">-- Manual Configuration --</option>
            {profiles.map(p => (
              <option key={p.id} value={p.id}>{p.profileName}</option>
            ))}
          </select>
        </div>
      </div>

      <form onSubmit={handleAnalyze} className="glass-card p-8 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-6 items-end mb-12 border-amber-50">
        <div>
          <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-2 ml-1">City</label>
          <select value={city} onChange={(e) => {setCity(e.target.value); setSelectedProfileId("");}} className="input-field">
            {cities.map(c => <option key={c.name} value={c.name}>{c.name}</option>)}
          </select>
        </div>
        <div>
          <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-2 ml-1">Capacity (kW)</label>
          <input type="number" step="0.1" value={panelCapacity} onChange={(e) => {setPanelCapacity(e.target.value); setSelectedProfileId("");}} className="input-field" />
        </div>
        <div>
          <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-2 ml-1">Efficiency (%)</label>
          <input type="number" step="0.1" value={panelEfficiency} onChange={(e) => {setPanelEfficiency(e.target.value); setSelectedProfileId("");}} className="input-field" />
        </div>
        <div>
          <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-2 ml-1">Tilt Angle (°)</label>
          <input type="number" step="1" value={tiltAngle} onChange={(e) => {setTiltAngle(e.target.value); setSelectedProfileId("");}} placeholder="Auto" className="input-field" />
        </div>
        <button type="submit" className="btn-primary h-[54px]" disabled={loading}>
          {loading ? "Analyzing..." : "Run AI Analysis"}
        </button>
      </form>

      {error && <div className="glass-card p-6 mb-12 border-orange-100 bg-orange-50 text-orange-600 text-sm font-bold">⚠️ {error}</div>}

      {prediction && (
        <div className="space-y-12 mb-12">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            <div className="lg:col-span-4">
              <WeatherCard weather={prediction.weather} />
            </div>
            <div className="lg:col-span-8">
              <PredictionCard prediction={prediction} />
            </div>
          </div>
          <DayPlanner hourlyData={prediction.recommendations.hourlyPlanner} />
        </div>
      )}

      <div className="mb-20">
        <SolarChart history={history} />
      </div>
    </div>
  );
}

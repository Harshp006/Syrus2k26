/**
 * Solar Profile Service (v5 Stable)
 */
const fs = require('fs');
const path = require('path');
const { v4: uuidv4 } = require('uuid');

const PROFILES_FILE = path.join(__dirname, '../data/profiles.json');

function initDatabase() {
  const dataDir = path.dirname(PROFILES_FILE);
  if (!fs.existsSync(dataDir)) {
    fs.mkdirSync(dataDir, { recursive: true });
  }
  if (!fs.existsSync(PROFILES_FILE)) {
    fs.writeFileSync(PROFILES_FILE, JSON.stringify([]));
  }
}

function loadProfiles() {
  try {
    const data = fs.readFileSync(PROFILES_FILE, 'utf8');
    return JSON.parse(data);
  } catch (err) {
    return [];
  }
}

function saveProfiles(profiles) {
  fs.writeFileSync(PROFILES_FILE, JSON.stringify(profiles, null, 2));
}

function createProfile(data) {
  const profiles = loadProfiles();
  const newProfile = {
    id: uuidv4(),
    ...data,
    createdAt: new Date().toISOString()
  };
  profiles.push(newProfile);
  saveProfiles(profiles);
  return newProfile;
}

function listProfiles() {
  return loadProfiles();
}

function deleteProfile(id) {
  let profiles = loadProfiles();
  const initialCount = profiles.length;
  profiles = profiles.filter(p => String(p.id).trim() !== String(id).trim());
  
  if (profiles.length < initialCount) {
    saveProfiles(profiles);
    console.log(`[ProfileService] Deleted profile: ${id}`);
    return { success: true };
  } else {
    console.warn(`[ProfileService] Profile not found for deletion: ${id}`);
    return { success: false, error: "Profile not found" };
  }
}

module.exports = { initDatabase, createProfile, listProfiles, deleteProfile };

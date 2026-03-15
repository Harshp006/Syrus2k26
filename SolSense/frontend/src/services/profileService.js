/**
 * Profile Service — frontend API calls
 */

import api from "./api";

/**
 * Create a solar profile.
 */
export async function createProfile(profileData) {
  const res = await api.post("/solar-profile", profileData);
  return res.data;
}

/**
 * Delete a solar profile.
 */
export async function deleteProfile(id) {
  const res = await api.delete(`/solar-profile/${id}`);
  return res.data;
}

export async function listProfiles() {
  const res = await api.get("/solar-profile");
  return res.data;
}

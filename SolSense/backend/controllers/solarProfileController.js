/**
 * Solar Profile Controller
 * POST /api/solar-profile — create
 * GET  /api/solar-profile — list all
 */

const profileService = require("../services/solarProfileService");

exports.createProfile = (req, res) => {
  try {
    const { profileName, panelCapacity, panelEfficiency, tiltAngle, locationCity } =
      req.body;

    if (!profileName || !panelCapacity || !locationCity) {
      return res.status(400).json({
        error: "Fields required: profileName, panelCapacity, locationCity.",
      });
    }

    const profile = profileService.createProfile({
      profileName,
      panelCapacity: Number(panelCapacity),
      panelEfficiency: Number(panelEfficiency) || 18,
      tiltAngle: Number(tiltAngle) || 30,
      locationCity,
    });

    return res.status(201).json(profile);
  } catch (err) {
    console.error("[ProfileController] Error:", err.message);
    return res.status(500).json({ error: err.message });
  }
};

exports.listProfiles = (_req, res) => {
  try {
    const profiles = profileService.listProfiles();
    return res.json(profiles);
  } catch (err) {
    console.error("[ProfileController] Error:", err.message);
    return res.status(500).json({ error: err.message });
  }
};

exports.deleteProfile = (req, res) => {
  try {
    const { id } = req.params;
    console.log(`[ProfileController] Requested deletion of ID: ${id}`);
    const result = profileService.deleteProfile(id);
    return res.json({ ...result, deletedId: id });
  } catch (err) {
    console.error("[ProfileController] Deletion Error:", err.message);
    return res.status(500).json({ error: err.message });
  }
};

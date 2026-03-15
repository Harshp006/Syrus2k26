/**
 * Solar Profile Routes
 * POST /api/solar-profile   — create a profile
 * GET  /api/solar-profile   — list all profiles
 */

const express = require("express");
const router = express.Router();
const profileController = require("../controllers/solarProfileController");

router.post("/", profileController.createProfile);
router.get("/", profileController.listProfiles);
router.delete("/:id", profileController.deleteProfile);

module.exports = router;

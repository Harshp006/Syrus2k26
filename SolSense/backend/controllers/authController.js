/**
 * Auth Controller
 * POST /api/register  — register a new user
 * POST /api/login     — login & return token
 */

const authService = require("../services/authService");

exports.register = (req, res) => {
  try {
    const { username, password } = req.body;

    if (!username || !password) {
      return res.status(400).json({ error: "Username and password are required." });
    }

    const result = authService.register(username, password);
    return res.status(201).json(result);
  } catch (err) {
    console.error("[AuthController] Error:", err.message);
    const status = err.message.includes("already exists") ? 409 : 500;
    return res.status(status).json({ error: err.message });
  }
};

exports.login = (req, res) => {
  try {
    const { username, password } = req.body;

    if (!username || !password) {
      return res.status(400).json({ error: "Username and password are required." });
    }

    const result = authService.login(username, password);
    return res.json(result);
  } catch (err) {
    console.error("[AuthController] Error:", err.message);
    const status = err.message.includes("Invalid") ? 401 : 500;
    return res.status(status).json({ error: err.message });
  }
};

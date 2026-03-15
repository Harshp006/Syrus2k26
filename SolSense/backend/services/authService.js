/**
 * Auth Service
 * Simple user authentication with JSON file storage and random tokens.
 */

const fs = require("fs");
const path = require("path");
const bcrypt = require("bcryptjs");
const { v4: uuidv4 } = require("uuid");

const USERS_FILE = path.join(__dirname, "..", "data", "users.json");

/**
 * Load users from JSON file.
 */
function loadUsers() {
  // Ensure data directory exists
  const dataDir = path.dirname(USERS_FILE);
  if (!fs.existsSync(dataDir)) {
    fs.mkdirSync(dataDir, { recursive: true });
  }

  if (!fs.existsSync(USERS_FILE)) {
    fs.writeFileSync(USERS_FILE, "[]", "utf-8");
    return [];
  }

  const raw = fs.readFileSync(USERS_FILE, "utf-8");
  return JSON.parse(raw);
}

/**
 * Save users to JSON file.
 */
function saveUsers(users) {
  fs.writeFileSync(USERS_FILE, JSON.stringify(users, null, 2), "utf-8");
}

/**
 * Register a new user.
 * @param {string} username
 * @param {string} password
 * @returns {Object} — { message, username }
 */
function register(username, password) {
  const users = loadUsers();

  // Check for duplicate username
  if (users.find((u) => u.username === username)) {
    throw new Error("User already exists.");
  }

  const salt = bcrypt.genSaltSync(10);
  const hash = bcrypt.hashSync(password, salt);

  users.push({ id: uuidv4(), username, password: hash });
  saveUsers(users);

  return { message: "User registered successfully.", username };
}

/**
 * Login an existing user.
 * @param {string} username
 * @param {string} password
 * @returns {Object} — { message, username, token }
 */
function login(username, password) {
  const users = loadUsers();
  const user = users.find((u) => u.username === username);

  if (!user) {
    throw new Error("Invalid username or password.");
  }

  const valid = bcrypt.compareSync(password, user.password);
  if (!valid) {
    throw new Error("Invalid username or password.");
  }

  // Generate a simple random token
  const token = uuidv4();

  return { message: "Login successful.", username, token };
}

module.exports = { register, login };

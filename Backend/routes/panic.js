const express = require("express");
const router = express.Router();
const { panicWallet } = require("../controllers/panicController");
const authenticateToken = require("../middleware/auth");

// Removed "/panic" prefix here since you'll mount it as /api already
router.post("/:wallet", authenticateToken, panicWallet);

module.exports = router;

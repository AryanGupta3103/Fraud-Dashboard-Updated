const express = require('express');
const router = express.Router();
const publicController = require('../controllers/publicController');

// @route   GET /api/wallet-data/:address
// @desc    Fetch wallet risk data and report timeline
router.get('/wallet-data/:address', publicController.getPublicWalletInfo);

module.exports = router;

const Wallet = require('../models/Wallet');
const Report = require('../models/Report');

exports.getPublicWalletInfo = async (req, res) => {
  const { address } = req.params;

  console.log("Received address:", address);  // Debug log

  try {
    const wallet = await Wallet.findOne({ address: address.toLowerCase() });

    if (!wallet) {
      return res.status(404).json({ error: 'Wallet not found' });
    }

    const reports = await Report.find({ entityId: address.toLowerCase() }).sort({ timestamp: -1 });

    return res.json({
      address: wallet.address,
      status: wallet.status,
      riskScore: wallet.riskScore,
      totalReports: wallet.reportCount,
      lastUpdated: wallet.updatedAt,
      timeline: reports.map(r => ({
        reporter: r.reporterId,
        reason: r.reason,
        severity: r.severity,
        timestamp: r.timestamp,
      }))
    });
  } catch (err) {
    console.error("Error in getPublicWalletInfo:", err);
    res.status(500).json({ error: 'Internal server error' });
  }
};

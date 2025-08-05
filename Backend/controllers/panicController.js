const PanicLog = require("../models/PanicLog"); // ensure this exists
const eventBus = require("../utils/eventBus");  // simple EventEmitter

exports.panicWallet = async (req, res) => {
  const entityId = req.params.wallet;

  if (!entityId || entityId.length < 10) {
    return res.status(400).json({ error: "Invalid wallet address" });
  }

  try {
    // 🧊 Simulate freezing logic
    console.log(`[⚠️ PANIC] Wallet ${entityId} marked for shutdown.`);

    // 📝 Log the event in MongoDB
    const panicLog = await PanicLog.create({
      entity: entityId,
      action: "freeze",
      status: "frozen",
      triggeredBy: req.user?.email || "unknown", // pulled from JWT auth
      createdAt: new Date(),
    });

    // 📣 Emit event to backend (mock pub-sub / future Kafka)
    eventBus.emit("walletFrozen", {
      entity: entityId,
      status: "frozen",
      timestamp: new Date().toISOString(),
    });

    return res.status(200).json({
      status: "success",
      message: `Wallet ${entityId} has been frozen (panic).`,
      log: panicLog,
    });
  } catch (err) {
    console.error(`[❌ ERROR] Panic failed for wallet ${entityId}`, err);
    return res.status(500).json({
      status: "error",
      message: "Internal server error during panic workflow.",
      error: err.message,
    });
  }
};

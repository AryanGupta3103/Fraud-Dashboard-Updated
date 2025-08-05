const mongoose = require("mongoose");

const EvidenceSchema = new mongoose.Schema({
  caseId: { type: String, required: true },
  entity: { type: String, required: true },
  filename: { type: String },
  riskLevel: { type: String }, // e.g., 'High', 'Medium'
  uploadedAt: { type: Date, default: Date.now },
  metadata: mongoose.Schema.Types.Mixed, // optional info
});

module.exports = mongoose.model("Evidence", EvidenceSchema);

const mongoose = require('mongoose');

const campaignSchema = new mongoose.Schema({
  name: { type: String, required: true },
  criteria: { type: String }, // Natural language criteria used
  audienceCount: { type: Number, default: 0 },
  channel: { type: String, enum: ['WhatsApp', 'SMS', 'Email', 'RCS'], required: true },
  messageTemplate: { type: String, required: true },
}, { timestamps: true });

module.exports = mongoose.model('Campaign', campaignSchema);

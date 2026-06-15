const mongoose = require('mongoose');

const customerSchema = new mongoose.Schema({
  name: { type: String, required: true },
  email: { type: String, required: true, unique: true },
  phone: { type: String },
  city: { type: String },
  totalSpent: { type: Number, default: 0 },
  lastPurchaseDate: { type: Date },
}, { timestamps: true });

module.exports = mongoose.model('Customer', customerSchema);

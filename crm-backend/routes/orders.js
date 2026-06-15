const express = require('express');
const router = express.Router();
const Order = require('../models/Order');
const Customer = require('../models/Customer');

// Get all orders
router.get('/', async (req, res) => {
  try {
    const orders = await Order.find().populate('customerId', 'name email').sort({ purchaseDate: -1 });
    res.json(orders);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Create order
router.post('/', async (req, res) => {
  try {
    const { customerId, amount, category, purchaseDate } = req.body;
    const newOrder = new Order({ customerId, amount, category, purchaseDate });
    const savedOrder = await newOrder.save();

    // Update customer stats
    const customer = await Customer.findById(customerId);
    if (customer) {
      customer.totalSpent += amount;
      customer.lastPurchaseDate = purchaseDate || Date.now();
      await customer.save();
    }

    res.status(201).json(savedOrder);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

module.exports = router;

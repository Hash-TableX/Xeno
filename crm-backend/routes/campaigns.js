const express = require('express');
const router = express.Router();
const axios = require('axios');
const Campaign = require('../models/Campaign');
const Communication = require('../models/Communication');
const Customer = require('../models/Customer');

const CHANNEL_SIMULATOR_URL = process.env.CHANNEL_SIMULATOR_URL || 'http://localhost:5001';

// Get campaigns
router.get('/', async (req, res) => {
  try {
    const campaigns = await Campaign.find().sort({ createdAt: -1 });
    res.json(campaigns);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Create campaign and dispatch
router.post('/', async (req, res) => {
  try {
    const { name, criteria, channel, messageTemplate, filter } = req.body;
    
    // 1. Find matching customers
    const customers = await Customer.find(filter || {});
    
    // 2. Create Campaign
    const campaign = new Campaign({
      name,
      criteria,
      audienceCount: customers.length,
      channel,
      messageTemplate
    });
    await campaign.save();

    // 3. Create pending Communications and dispatch to simulator
    for (const customer of customers) {
      const comm = new Communication({
        campaignId: campaign._id,
        customerId: customer._id,
        channel,
        status: 'PENDING'
      });
      await comm.save();

      // Dispatch to simulator asynchronously
      axios.post(`${CHANNEL_SIMULATOR_URL}/send`, {
        communicationId: comm._id,
        customerId: customer._id,
        campaignId: campaign._id,
        channel,
        message: messageTemplate
      }).catch(err => console.error('Failed to send to simulator:', err.message));
    }

    res.status(201).json(campaign);
  } catch (err) {
    console.error('Campaign creation error:', err);
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;

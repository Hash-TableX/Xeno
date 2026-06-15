const express = require('express');
const router = express.Router();
const Communication = require('../models/Communication');

// Receive webhook from simulator
router.post('/', async (req, res) => {
  try {
    const { communicationId, status, timestamp } = req.body;
    
    if (!communicationId || !status) {
      return res.status(400).json({ error: 'Missing required fields' });
    }

    const comm = await Communication.findById(communicationId);
    if (!comm) {
      return res.status(404).json({ error: 'Communication not found' });
    }

    comm.status = status;
    comm.timestamp = timestamp || new Date();
    await comm.save();

    res.json({ success: true });
  } catch (err) {
    console.error('Receipt error:', err);
    res.status(500).json({ error: 'Failed to process receipt' });
  }
});

// Analytics Dashboard Endpoint
router.get('/analytics', async (req, res) => {
    try {
        const comms = await Communication.find();
        const totalSent = comms.length;
        const statusCounts = {
            PENDING: 0, SENT: 0, DELIVERED: 0, FAILED: 0, OPENED: 0, READ: 0, CLICKED: 0
        };
        
        comms.forEach(c => statusCounts[c.status]++);

        res.json({
            totalCampaigns: await require('../models/Campaign').countDocuments(),
            totalMessages: totalSent,
            statusCounts
        });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

module.exports = router;

const express = require('express');
const cors = require('cors');
const axios = require('axios');
require('dotenv').config();

const app = express();
app.use(cors());
app.use(express.json());

const CRM_RECEIPT_URL = process.env.CRM_RECEIPT_URL || 'http://localhost:5000/api/receipt';
const PORT = process.env.PORT || 5001;

// Helper function to send status update
const sendUpdate = async (communicationId, status) => {
  try {
    await axios.post(CRM_RECEIPT_URL, {
      communicationId,
      status,
      timestamp: new Date()
    });
    console.log(`[Simulator] Updated ${communicationId} to ${status}`);
  } catch (err) {
    console.error(`[Simulator] Failed to update ${communicationId} to ${status}:`, err.message);
  }
};

app.post('/send', (req, res) => {
  const { communicationId, customerId, campaignId, channel, message } = req.body;
  
  if (!communicationId) {
    return res.status(400).json({ error: 'Missing communicationId' });
  }

  console.log(`[Simulator] Received message request for ${communicationId} via ${channel}`);
  
  // Respond immediately to the CRM backend
  res.json({ status: 'queued', communicationId });

  // Run the simulation asynchronously
  setTimeout(async () => {
    // 1. Transition to SENT
    await sendUpdate(communicationId, 'SENT');

    setTimeout(async () => {
      // 90% chance to be DELIVERED, 10% FAILED
      const isDelivered = Math.random() < 0.90;
      if (!isDelivered) {
        await sendUpdate(communicationId, 'FAILED');
        return;
      }
      
      await sendUpdate(communicationId, 'DELIVERED');

      setTimeout(async () => {
        // 70% chance to be OPENED
        const isOpened = Math.random() < 0.70;
        if (!isOpened) return;

        await sendUpdate(communicationId, 'OPENED');

        setTimeout(async () => {
          // For WhatsApp/RCS: READ first, then maybe CLICKED. For SMS/Email: immediately CLICKED.
          const random = Math.random();
          if (channel.toLowerCase() === 'whatsapp' || channel.toLowerCase() === 'rcs') {
            const isRead = random < 0.80;
            if (isRead) {
              await sendUpdate(communicationId, 'READ');
              setTimeout(async () => {
                if (Math.random() < 0.50) {
                  await sendUpdate(communicationId, 'CLICKED');
                }
              }, 1500);
            }
          } else {
            // SMS or Email
            const isClicked = random < 0.40;
            if (isClicked) {
              await sendUpdate(communicationId, 'CLICKED');
            }
          }
        }, 2000);
      }, 2000);
    }, 2000);
  }, 1000);
});

app.get('/health', (req, res) => {
  res.json({ status: 'ok', service: 'channel-simulator' });
});

app.listen(PORT, () => {
  console.log(`Channel Simulator running on port ${PORT}`);
});

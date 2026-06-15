require('dotenv').config();
const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');

const app = express();
app.use(cors());
app.use(express.json());

// Connect to MongoDB
const MONGO_URI = process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/xenoo_crm';
mongoose.connect(MONGO_URI)
  .then(() => console.log('Connected to MongoDB'))
  .catch(err => console.error('MongoDB connection error:', err));

// Routes
app.use('/api/customers', require('./routes/customers'));
app.use('/api/orders', require('./routes/orders'));
app.use('/api/segment', require('./routes/segment'));
app.use('/api/campaigns', require('./routes/campaigns'));
app.use('/api/receipt', require('./routes/receipt'));
app.use('/api/generate', require('./routes/generate'));

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`CRM Backend running on port ${PORT}`));

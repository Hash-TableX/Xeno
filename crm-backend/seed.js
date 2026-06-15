require('dotenv').config();
const mongoose = require('mongoose');
const Customer = require('./models/Customer');
const Order = require('./models/Order');

const MONGO_URI = process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/xenoo_crm';

async function seed() {
  try {
    await mongoose.connect(MONGO_URI);
    console.log('Connected to DB');

    await Customer.deleteMany({});
    await Order.deleteMany({});
    console.log('Cleared existing data');

    const customers = [
      { name: 'Alice Smith', email: 'alice@example.com', phone: '1234567890', city: 'Delhi', totalSpent: 12000, lastPurchaseDate: new Date() },
      { name: 'Bob Jones', email: 'bob@example.com', phone: '0987654321', city: 'Mumbai', totalSpent: 4000, lastPurchaseDate: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000) },
      { name: 'Charlie Brown', email: 'charlie@example.com', phone: '5556667777', city: 'Delhi', totalSpent: 200, lastPurchaseDate: new Date(Date.now() - 90 * 24 * 60 * 60 * 1000) },
      { name: 'Diana Prince', email: 'diana@example.com', phone: '1112223333', city: 'Bangalore', totalSpent: 15000, lastPurchaseDate: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000) },
      { name: 'Evan Wright', email: 'evan@example.com', phone: '4445556666', city: 'Delhi', totalSpent: 6000, lastPurchaseDate: new Date(Date.now() - 75 * 24 * 60 * 60 * 1000) }
    ];

    const savedCustomers = await Customer.insertMany(customers);
    console.log('Inserted customers');

    const orders = [
      { customerId: savedCustomers[0]._id, amount: 8000, category: 'Electronics' },
      { customerId: savedCustomers[0]._id, amount: 4000, category: 'Clothing' },
      { customerId: savedCustomers[1]._id, amount: 4000, category: 'Home' },
      { customerId: savedCustomers[2]._id, amount: 200, category: 'Books' },
      { customerId: savedCustomers[3]._id, amount: 15000, category: 'Electronics' },
      { customerId: savedCustomers[4]._id, amount: 6000, category: 'Clothing' }
    ];

    await Order.insertMany(orders);
    console.log('Inserted orders');

    process.exit(0);
  } catch (err) {
    console.error(err);
    process.exit(1);
  }
}

seed();

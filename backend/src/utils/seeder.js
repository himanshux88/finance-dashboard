require('dotenv').config();
const mongoose = require('mongoose');
const { User } = require('../models/User');
const { Record } = require('../models/Record');

const CATEGORIES = ['Salary','Freelance','Investment','Food','Transport','Healthcare','Entertainment','Utilities','Shopping','Other'];

const seed = async () => {
  await mongoose.connect(process.env.MONGODB_URI);
  console.log('Connected to DB');

  await User.deleteMany({});
  await Record.deleteMany({});


  const admin = await User.create({ name: 'Admin User', email: 'admin@demo.com', password: 'password123', role: 'admin' });
  const analyst = await User.create({ name: 'Analyst User', email: 'analyst@demo.com', password: 'password123', role: 'analyst' });
  await User.create({ name: 'Viewer User', email: 'viewer@demo.com', password: 'password123', role: 'viewer' });

  
  const records = [];
  const types = ['income', 'expense'];
  for (let i = 0; i < 50; i++) {
    const type = types[Math.floor(Math.random() * 2)];
    const cat = type === 'income'
      ? ['Salary','Freelance','Investment'][Math.floor(Math.random() * 3)]
      : CATEGORIES[Math.floor(Math.random() * CATEGORIES.length)];
    const date = new Date();
    date.setDate(date.getDate() - Math.floor(Math.random() * 365));
    records.push({
      amount: parseFloat((Math.random() * 5000 + 50).toFixed(2)),
      type,
      category: cat,
      date,
      note: `Sample ${type} record #${i + 1}`,
      createdBy: admin._id,
    });
  }
  await Record.insertMany(records);

  console.log(' Seeded: 3 users (admin/analyst/viewer) + 50 records');
  console.log('   admin@demo.com / password123');
  console.log('   analyst@demo.com / password123');
  console.log('   viewer@demo.com / password123');
  await mongoose.disconnect();
  process.exit(0);
};

seed().catch(err => { console.error(err); process.exit(1); });

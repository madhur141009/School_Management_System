require('dotenv').config();
const mongoose = require('mongoose');
const User = require('./models/User');

const seedAdmin = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log('Connected to MongoDB for seeding...');

    // Remove legacy admin if it exists
    await User.findOneAndDelete({ email: 'admin@school.com' });
    console.log('Legacy admin account removed.');

    const adminExists = await User.findOne({ email: 'admin@srsm.in' });
    if (adminExists) {
      console.log('Admin account (admin@srsm.in) already exists.');
      process.exit(0);
    }

    const admin = new User({
      name: 'School Admin',
      email: 'admin@srsm.in',
      password: '123456',
      role: 'admin'
    });

    await admin.save();
    console.log('Admin user seeded successfully!');
    process.exit(0);
  } catch (error) {
    console.error('Error seeding admin:', error);
    process.exit(1);
  }
};

seedAdmin();

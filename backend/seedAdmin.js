require('dotenv').config();
const mongoose = require('mongoose');
const User = require('./models/User');

const seedAdmin = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log('Connected to MongoDB for seeding...');

    // Remove new admin if it exists
    await User.findOneAndDelete({ email: 'admin@srsm.in' });
    console.log('srsm.in account removed.');

    const adminExists = await User.findOne({ email: 'admin@school.com' });
    if (adminExists) {
      console.log('Admin account (admin@school.com) already exists.');
      process.exit(0);
    }

    const admin = new User({
      name: 'School Admin',
      email: 'admin@school.com',
      password: '123456',
      role: 'admin'
    });

    await admin.save();
    console.log('Original admin user seeded successfully!');
    process.exit(0);
  } catch (error) {
    console.error('Error seeding admin:', error);
    process.exit(1);
  }
};

seedAdmin();

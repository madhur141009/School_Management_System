const mongoose = require('mongoose');
const Class = require('./models/Class');
require('dotenv').config();

mongoose.connect(process.env.MONGO_URI).then(async () => {
  console.log("Connected to DB, generating classes...");
  const sections = ['A', 'B', 'C'];
  let count = 0;

  for (let grade = 1; grade <= 12; grade++) {
    let wing = 'junior';
    if (grade >= 6 && grade <= 8) wing = 'middle';
    if (grade >= 9 && grade <= 12) wing = 'senior';

    for (let section of sections) {
      const classId = `${grade}${section}`;
      const classExists = await Class.findOne({ classId });
      
      if (!classExists) {
        await Class.create({ classId, grade, section, wing });
        count++;
      }
    }
  }

  console.log(`Successfully generated ${count} classes.`);
  process.exit(0);
}).catch(err => {
  console.error(err);
  process.exit(1);
});

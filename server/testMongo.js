require('dotenv').config();
console.log('URI:', process.env.MONGO_URI);
const mongoose = require('mongoose');
mongoose.connect(process.env.MONGO_URI, { useNewUrlParser: true, useUnifiedTopology: true })
  .then(() => console.log('connected ok'))
  .catch(e => {
    console.error('connect error', e);
    process.exit(1);
  });
const mongoose = require('mongoose');

const NameSchema = new mongoose.Schema({
  name: String,
  order: { type: Number, default: 0 },
});

module.exports = mongoose.model('Name', NameSchema);
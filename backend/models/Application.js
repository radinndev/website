const mongoose = require('mongoose');

const applicationSchema = new mongoose.Schema({
  _id: { type: String, required: true },
  key: { type: String, required: true },
  checkVersion: { type: Boolean, default: true },
  version: { type: String, default: "1.0.0" },
  download: { type: String, default: null },
  perm: { type: Array },
  guildIds: { type: [String], default: [] },
});

module.exports = mongoose.model('Application', applicationSchema);

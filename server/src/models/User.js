const { Schema, model } = require('mongoose');
module.exports = model('User', new Schema({
  name: { type: String, required: true, trim: true },
  email: { type: String, required: true, unique: true, lowercase: true },
  password: { type: String, required: true },
  avatar: String,
  isOnline: { type: Boolean, default: false },
  lastSeen: Date,
  pushToken: String,
}, { timestamps: true }));

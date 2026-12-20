const { Schema, model } = require('mongoose');
const id = { type: Schema.Types.ObjectId, ref: 'User' };
module.exports = model('Conversation', new Schema({
  isGroup: { type: Boolean, default: false },
  name: String,
  avatar: String,
  members: [id],
  admins: [id],
  lastMessage: { type: Schema.Types.ObjectId, ref: 'Message' },
  unread: { type: Map, of: Number, default: {} },
}, { timestamps: true }));

const { Schema, model } = require('mongoose');
const id = { type: Schema.Types.ObjectId, ref: 'User' };
const s = new Schema({
  conversation: { type: Schema.Types.ObjectId, ref: 'Conversation', required: true },
  sender: id,
  text: String,
  image: String,
  edited: { type: Boolean, default: false },
  deleted: { type: Boolean, default: false },
  status: { type: String, enum: ['sent', 'delivered', 'seen'], default: 'sent' },
  deliveredTo: [id],
  seenBy: [id],
}, { timestamps: true });
s.index({ conversation: 1, createdAt: -1 });
module.exports = model('Message', s);

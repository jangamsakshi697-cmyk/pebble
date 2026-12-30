const { Schema, model } = require('mongoose');
// Photos are kept in MongoDB so they survive Render restarts.
module.exports = model('Image', new Schema({
  data: { type: Buffer, required: true },
  contentType: { type: String, default: 'image/jpeg' },
  uploader: { type: Schema.Types.ObjectId, ref: 'User' },
}, { timestamps: true }));
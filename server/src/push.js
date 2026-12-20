// Firebase Cloud Messaging. Stays off until server/serviceAccountKey.json exists
// (or FIREBASE_SERVICE_ACCOUNT holds the same JSON, e.g. on Render).
const fs = require('fs');
const path = require('path');
const User = require('./models/User');

let messaging = null;
try {
  const file = path.join(__dirname, '../serviceAccountKey.json');
  const raw = process.env.FIREBASE_SERVICE_ACCOUNT || (fs.existsSync(file) && fs.readFileSync(file, 'utf8'));
  if (raw) {
    const { initializeApp, cert } = require('firebase-admin/app');
    initializeApp({ credential: cert(JSON.parse(raw)) });
    messaging = require('firebase-admin/messaging').getMessaging();
    console.log('Push notifications enabled');
  } else console.log('Push notifications disabled (no Firebase key)');
} catch (e) { console.error('Firebase setup failed:', e.message); }

// The phone only shows these when the app is in the background or closed.
module.exports = async (userIds, conv, msg) => {
  if (!messaging) return;
  const users = await User.find({ _id: { $in: userIds }, pushToken: { $nin: [null, ''] } });
  if (!users.length) return;
  const text = msg.text || 'Photo';
  await messaging.sendEach(users.map((u) => ({
    token: u.pushToken,
    notification: {
      title: conv.isGroup ? conv.name : msg.sender.name,
      body: (conv.isGroup ? `${msg.sender.name}: ${text}` : text).slice(0, 200),
    },
    android: { priority: 'high' },
  })));
};

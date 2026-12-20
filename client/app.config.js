const fs = require('fs');
const path = require('path');

// Adds Firebase only when google-services.json is present, so the app also runs without it.
module.exports = ({ config }) =>
  fs.existsSync(path.join(__dirname, 'google-services.json'))
    ? { ...config, android: { ...config.android, googleServicesFile: './google-services.json' } }
    : config;

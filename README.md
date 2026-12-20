# Pebble: real-time chat app
React Native (Expo), Node.js + Express, Socket.IO, MongoDB, JWT, Firebase Cloud Messaging.

Features: signup/login, one-to-one and group chat, history with pagination, online/last seen, typing,
sent/delivered/seen ticks, unread counts, user search, image sharing, dark mode, edit/delete message,
emoji picker, message search, add members, push notifications (Android).

Folders: `server/` (backend), `client/` (mobile app).

## 1. Install once
- Node.js LTS (nodejs.org), VS Code, Git
- MongoDB Community Server (keep "Install as a Service" ticked) and MongoDB Compass
- Expo Go on both phones

## 2. Database
MongoDB on your PC starts automatically. To check, open Compass and connect to `mongodb://127.0.0.1:27017`.
The `chatapp` database and its collections are created automatically when you register.

## 3. Server (terminal 1)
Unzip, open the `pebble` folder in VS Code, then Terminal > New Terminal:

    cd server
    copy .env.example .env        (Mac/Linux: cp .env.example .env)
    npm install
    npm run dev

Open `server/.env`: set JWT_SECRET to any long text. Keep PORT=5000.
Success looks like `Server on port 5000`. Leave this terminal running.

## 4. App (terminal 2)
1. Run `ipconfig` (Mac: `ifconfig`) and copy the Wi-Fi IPv4 address.
2. Open `client/src/config.js` and set `http://YOUR_IP:5000`.
3. Run:

       cd client
       npm install
       npx expo start -c

4. Scan the QR code with Expo Go on both phones (same Wi-Fi). Register two users and chat.

Check: open `http://YOUR_IP:5000` in the phone browser. It should say "Chat server running".

## Using the new features
- Edit/delete: long-press your own message
- Emoji: smiley button beside the message box
- Search: magnifier at the top of a chat
- Members: tap the group name (only the admin, who created it, can add)

## 5. Push notifications (Firebase)
Expo Go cannot receive push, so this needs your own build.
1. console.firebase.google.com > Create project.
2. Add an Android app with package name `com.pebble.chat`. Download `google-services.json` into `client/`.
3. Project settings > Service accounts > Generate new private key. Save it as `server/serviceAccountKey.json`.
   This is secret: never upload it to GitHub.
4. Restart the server. It should print `Push notifications enabled`.
5. Build (needs a free expo.dev account):

       cd client
       npx eas-cli@latest login
       npx eas-cli@latest build --profile development --platform android

6. Install the APK from the build link on both phones, run `npx expo start --dev-client`, open the app.
7. Allow notifications, close the app on phone B, send a message from phone A.

## 6. GitHub
    git init
    git add .
    git commit -m "Pebble chat app"
    git branch -M main
    git remote add origin https://github.com/YOUR_NAME/pebble.git
    git push -u origin main

## 7. Deploy and final APK
1. MongoDB Atlas: create a free cluster and database user, allow access from 0.0.0.0/0, copy the connection string
   and add `/chatapp` before the `?`.
2. Render: New > Web Service > your repo. Root Directory `server`, Build `npm install`, Start `npm start`.
   Environment: MONGO_URI, JWT_SECRET, FIREBASE_SERVICE_ACCOUNT (paste the whole key file).
3. Put the Render `https://...` URL in `client/src/config.js`. The final APK needs https.
4. `npx eas-cli@latest build --profile preview --platform android`

Note: Render's free disk is temporary, so uploaded images vanish on restart or redeploy. Use Cloudinary if they must stay.

## Problems
| Problem | Fix |
|---|---|
| Cannot reach the server | Check the IP, same Wi-Fi, allow Node.js through Windows Firewall |
| Mongo error | Start "MongoDB Server" in Windows Services |
| Expo Go says incompatible SDK | Update Expo Go, or use the development build (section 5) |
| Port already in use | Change PORT in `.env` and in `config.js` |

## 8. Open directly + chat from anywhere (Khed to Kolhapur)
Expo Go + `npx expo start` only works on the same Wi-Fi and needs your PC running. To fix that, put the server online and install a real APK:
1. Atlas: free M0 cluster, create a database user, Network Access > allow 0.0.0.0/0, copy the connection string and put `/chatapp` before the `?`. All chat history is stored here permanently.
2. Render: push the project to GitHub, New > Blueprint (uses `render.yaml`) or New > Web Service with Root Directory `server`. Set `MONGO_URI` to the Atlas string. Open `https://YOUR-APP.onrender.com/health` and confirm it shows `{"ok":true}`.
3. Put that https URL in `client/eas.json` (both `EXPO_PUBLIC_API_URL` lines) and `client/src/config.js`.
4. Build: `cd client`, then `npx eas-cli@latest build --profile preview --platform android`.
5. Send the APK link to your friend. Both of you install it; it opens like a normal app, no QR, no terminal.
6. In the app, search your friend by name or email to start a chat.

Render's free plan sleeps after ~15 minutes idle, so the first message can take about 30-60 seconds. Ping `/health` every 10 minutes with UptimeRobot (free) to keep it awake.

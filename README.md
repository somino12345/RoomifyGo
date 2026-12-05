# JuanTeng's System — Authentication Module

Initial authentication module (Login, Registration, Forgot Password, and Session Protection) for ROOMIFYGO System, a classroom and laboratory room monitoring portal.

## 1. Firebase Configuration Guide

1. Go to the [Firebase Console](https://console.firebase.google.com/) and click Add project (name it ROOMIFYGO).
2. Enable Authentication:
   - In the left sidebar, go to Build > Authentication and click Get started.
   - Under the Sign-in method tab, enable Email/Password and click Save.
3. Enable Firestore Database:
   - Go to Build > Firestore Database and click Create database.
   - Choose a location near your users and start in Production mode.
   - Go to the Rules tab, paste the contents of firestore.rules from this project, and click Publish.
4. Register Web App & Copy Credentials:
   - Click the Gear icon next to _Project Overview_ > Project settings.
   - Scroll down to Your apps and click the Web icon (</>).
   - Register the app (e.g.,ROOMIFYGO Web) and copy the firebaseConfig object.
   - Open js/firebase-config.js and replace the placeholder values with your copied credentials.

## 2. How to Run Locally

Because this project uses standard ES Modules (type="module"), browsers require it to be served over HTTP/HTTPS rather than opening the .html files directly via file://.

Option A: Using VS Code Live Server (Recommended)

1. Open the ROOMIFYGO-system folder in Visual Studio Code.
2. Install the Live Server extension.
3. Right-click index.html and select Open with Live Server.

Option B: Using Python
`bash
cd juanteng-system
python -m http.server 8000

# Firebase Setup Guide for Health Tracking App

This guide will walk you through setting up Firebase for your Health Tracking application.

## Step 1: Create a Firebase Project

1. **Go to Firebase Console**
   - Visit [https://console.firebase.google.com/](https://console.firebase.google.com/)
   - Sign in with your Google account

2. **Create New Project**
   - Click "Add project" or "Create a project"
   - Enter project name: `health-tracking-app` (or your preferred name)
   - Click "Continue"

3. **Google Analytics** (Optional)
   - You can enable or disable Google Analytics for this project
   - Click "Continue" or "Create project"
   - Wait for Firebase to set up your project

4. **Access Your Project**
   - Once ready, click "Continue" to access your project dashboard

## Step 2: Register Your Web App

1. **Add Web App**
   - In your Firebase project dashboard, click the web icon `</>` to add a web app
   - Or go to Project Settings → General → Your apps → Add app → Web

2. **Register App**
   - Enter app nickname: `Health Tracking Web App`
   - Check "Also set up Firebase Hosting" (optional)
   - Click "Register app"

3. **Copy Configuration**
   - Firebase will show you a configuration object that looks like this:
   ```javascript
   const firebaseConfig = {
     apiKey: "AIza...",
     authDomain: "your-project.firebaseapp.com",
     projectId: "your-project-id",
     storageBucket: "your-project.appspot.com",
     messagingSenderId: "123456789",
     appId: "1:123456789:web:abcdef"
   };
   ```
   - **IMPORTANT**: Keep this configuration safe - you'll need it in the next step

## Step 3: Enable Firestore Database

1. **Navigate to Firestore**
   - In the Firebase console left sidebar, click "Firestore Database"
   - Click "Create database"

2. **Choose Mode**
   - Select "Start in **test mode**" for development
   - **NOTE**: Test mode allows read/write access for 30 days. You should update security rules before production.
   - Click "Next"

3. **Choose Location**
   - Select a Cloud Firestore location closest to your users
   - Click "Enable"
   - Wait for Firestore to be provisioned

## Step 4: Configure Your Application

1. **Open `firebase-config.js`** in your project directory

2. **Replace the placeholder config** with your actual Firebase configuration from Step 2:

```javascript
// Replace this with your actual Firebase configuration
const firebaseConfig = {
  apiKey: "YOUR_API_KEY",
  authDomain: "YOUR_AUTH_DOMAIN",
  projectId: "YOUR_PROJECT_ID",
  storageBucket: "YOUR_STORAGE_BUCKET",
  messagingSenderId: "YOUR_MESSAGING_SENDER_ID",
  appId: "YOUR_APP_ID"
};
```

3. **Save the file**

## Step 5: Test the Connection

1. **Open `index.html`** in a web browser
2. Open the browser's Developer Console (F12)
3. Fill out the form and submit
4. Check the console for any Firebase connection messages
5. Go to your Firebase Console → Firestore Database
6. You should see a new collection called `healthRecords` with your submitted data

## Security Rules (Important for Production)

Before deploying to production, update your Firestore security rules:

1. In Firebase Console, go to **Firestore Database → Rules**
2. Replace the default rules with:

```javascript
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    match /healthRecords/{document=**} {
      allow read, write: if true; // Update this based on your authentication needs
    }
  }
}
```

**For production**, you should implement proper authentication and restrict access.

## Troubleshooting

### Common Issues

1. **"Firebase is not defined" error**
   - Make sure the Firebase CDN scripts are loaded before `firebase-config.js`
   - Check your internet connection

2. **"Permission denied" error**
   - Verify Firestore is in test mode
   - Check that security rules allow writes

3. **Configuration errors**
   - Double-check that you copied the entire config object correctly
   - Ensure all values are strings (wrapped in quotes)

4. **Data not appearing in Firestore**
   - Open browser console and check for errors
   - Verify the collection name is `healthRecords`
   - Check that Firebase initialized successfully

## Next Steps

After Firebase is set up:
1. ✅ Test the application end-to-end
2. ✅ Verify data is being stored correctly
3. ✅ Update security rules before going to production
4. Consider adding Firebase Authentication for user accounts
5. Set up Firebase Hosting for deployment (optional)

---

**Need Help?**
- [Firebase Documentation](https://firebase.google.com/docs)
- [Firestore Getting Started](https://firebase.google.com/docs/firestore/quickstart)

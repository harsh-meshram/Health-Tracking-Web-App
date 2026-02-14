// ========================================
// FIREBASE CONFIGURATION
// ========================================
// Follow FIREBASE_SETUP.md for instructions on how to get your config

// TODO: Replace this with your actual Firebase configuration from Firebase Console
const firebaseConfig = {
  apiKey: "AIzaSyCjJu6xWhXytD4nPGurrRI6ypGNxgkN_zM",
  authDomain: "health-tracking-app-1624a.firebaseapp.com",
  projectId: "health-tracking-app-1624a",
  storageBucket: "health-tracking-app-1624a.firebasestorage.app",
  messagingSenderId: "569984510787",
  appId: "1:569984510787:web:7208a1412afae0d9be5df6",
  measurementId: "G-WL2ZWKSJ1N"
};

// ========================================
// INITIALIZE FIREBASE
// ========================================
let db;

function initializeFirebase() {
  try {
    // Initialize Firebase
    const app = firebase.initializeApp(firebaseConfig);

    // Initialize Firestore
    db = firebase.firestore();

    console.log('✅ Firebase initialized successfully');
    return true;
  } catch (error) {
    console.error('❌ Firebase initialization error:', error);
    return false;
  }
}

// ========================================
// DATABASE FUNCTIONS
// ========================================

/**
 * Save user health data to Firestore
 * @param {Object} userData - Complete user health data
 * @returns {Promise} - Firestore document reference
 */
async function saveHealthData(userData) {
  try {
    // Get current authenticated user
    const user = firebase.auth().currentUser;
    if (!user) {
      throw new Error('User must be authenticated to save data');
    }

    const docRef = await db.collection('healthRecords').add({
      // User ID (for security and data association)
      userId: user.uid,
      userEmail: user.email,

      // User Information
      name: userData.name,
      gender: userData.gender,
      dateOfBirth: userData.dateOfBirth, // Store DOB to prevent data rot
      weight: userData.weight,
      height: userData.height,

      // Calculated Values
      bmi: userData.bmi,
      bmr: userData.bmr,
      tdee: userData.tdee,
      bmiCategory: userData.bmiCategory,
      activityLevel: userData.activityLevel,

      // Body Composition
      bodyFat: userData.bodyFat || null,
      muscleMass: userData.muscleMass || null,

      // Nutrition and Consumptions
      calorieIntake: userData.calorieIntake || null,
      proteinIntake: userData.proteinIntake || null,
      carbsIntake: userData.carbsIntake || null,
      fatsIntake: userData.fatsIntake || null,
      waterIntake: userData.waterIntake || null,
      sugarIntake: userData.sugarIntake || null,

      // Optional Health Metrics
      heartRate: userData.heartRate || null,
      bloodPressure: userData.bloodPressure || null,
      bloodGlucose: userData.bloodGlucose || null,
      oxygenSaturation: userData.oxygenSaturation || null,
      bodyTemperature: userData.bodyTemperature || null,

      // Timestamps
      timestamp: firebase.firestore.FieldValue.serverTimestamp(),
      createdAt: new Date().toISOString()
    });

    console.log('✅ Health data saved successfully with ID:', docRef.id);
    return docRef;
  } catch (error) {
    console.error('❌ Error saving health data:', error);
    throw error;
  }
}

/**
 * Save health record (measurements only, no redundant profile data)
 * Use this for new profile-based architecture
 * @param {Object} recordData - Health measurement data
 * @returns {Promise<Object>} Document reference
 */
async function saveHealthRecord(recordData) {
  try {
    const user = firebase.auth().currentUser;
    if (!user) {
      throw new Error('User must be authenticated to save data');
    }

    const docRef = await db.collection('healthRecords').add({
      // User reference only (no redundant profile data)
      userId: user.uid,

      // Changing measurements
      weight: recordData.weight,
      activityLevel: recordData.activityLevel,

      // Calculated Values (depend on current weight/activity)
      bmi: recordData.bmi,
      bmr: recordData.bmr,
      tdee: recordData.tdee,
      bmiCategory: recordData.bmiCategory,

      // Body Composition (optional, can change)
      bodyFat: recordData.bodyFat || null,
      muscleMass: recordData.muscleMass || null,

      // Nutrition and Consumptions (daily data)
      calorieIntake: recordData.calorieIntake || null,
      proteinIntake: recordData.proteinIntake || null,
      carbsIntake: recordData.carbsIntake || null,
      fatsIntake: recordData.fatsIntake || null,
      waterIntake: recordData.waterIntake || null,
      sugarIntake: recordData.sugarIntake || null,

      // Vital Signs (can change daily)
      heartRate: recordData.heartRate || null,
      bloodPressure: recordData.bloodPressure || null,
      bloodGlucose: recordData.bloodGlucose || null,
      oxygenSaturation: recordData.oxygenSaturation || null,
      bodyTemperature: recordData.bodyTemperature || null,

      // Timestamps
      timestamp: firebase.firestore.FieldValue.serverTimestamp(),
      createdAt: new Date().toISOString()
    });

    console.log('✅ Health record saved (ID:', docRef.id, ')');
    return docRef;
  } catch (error) {
    console.error('❌ Error saving health record:', error);
    throw error;
  }
}

/**
 * Get all health records for a user (by name)
 * @param {string} userName - User's name
 * @returns {Promise<Array>} - Array of health records
 */
async function getUserHealthRecords(userName) {
  try {
    const snapshot = await db.collection('healthRecords')
      .where('name', '==', userName)
      .orderBy('timestamp', 'desc')
      .get();

    const records = [];
    snapshot.forEach(doc => {
      records.push({
        id: doc.id,
        ...doc.data()
      });
    });

    return records;
  } catch (error) {
    console.error('❌ Error fetching health records:', error);
    throw error;
  }
}

/**
 * Get the latest health record for a user
 * @param {string} userName - User's name
 * @returns {Promise<Object>} - Latest health record
 */
async function getLatestHealthRecord(userName) {
  try {
    const snapshot = await db.collection('healthRecords')
      .where('name', '==', userName)
      .orderBy('timestamp', 'desc')
      .limit(1)
      .get();

    if (snapshot.empty) {
      return null;
    }

    const doc = snapshot.docs[0];
    return {
      id: doc.id,
      ...doc.data()
    };
  } catch (error) {
    console.error('❌ Error fetching latest health record:', error);
  }
}

/**
 * Get all health records for a user by userId
 * @param {string} userId - User's Firebase UID
 * @returns {Promise<Array>} - Array of health records
 */
async function getUserHealthRecordsByUserId(userId) {
  try {
    const snapshot = await db.collection('healthRecords')
      .where('userId', '==', userId)
      .orderBy('timestamp', 'desc')
      .get();

    const records = [];
    snapshot.forEach(doc => {
      records.push({
        id: doc.id,
        ...doc.data()
      });
    });

    return records;
  } catch (error) {
    console.error('❌ Error fetching health records by userId:', error);
    throw error;
  }
}

// ========================================
// ACHIEVEMENT FUNCTIONS
// ========================================

/**
 * Save a user achievement to Firestore
 * @param {string} userId - User's Firebase UID
 * @param {string} achievementId - Achievement ID
 * @returns {Promise<Object>} - Document reference
 */
async function saveUserAchievement(userId, achievementId) {
  try {
    const user = firebase.auth().currentUser;
    if (!user) {
      throw new Error('User must be authenticated to save achievement');
    }

    // Check if achievement already exists
    const existing = await db.collection('userAchievements')
      .where('userId', '==', userId)
      .where('achievementId', '==', achievementId)
      .limit(1)
      .get();

    if (!existing.empty) {
      console.log('Achievement already unlocked:', achievementId);
      return existing.docs[0].ref;
    }

    const docRef = await db.collection('userAchievements').add({
      userId: userId,
      achievementId: achievementId,
      unlockedAt: firebase.firestore.FieldValue.serverTimestamp(),
      createdAt: new Date().toISOString()
    });

    console.log('✅ Achievement saved:', achievementId);
    return docRef;
  } catch (error) {
    console.error('❌ Error saving achievement:', error);
    throw error;
  }
}

/**
 * Get all achievements for a user
 * @param {string} userId - User's Firebase UID
 * @returns {Promise<Array>} - Array of user achievements
 */
async function getUserAchievements(userId) {
  try {
    const snapshot = await db.collection('userAchievements')
      .where('userId', '==', userId)
      .orderBy('unlockedAt', 'desc')
      .get();

    const achievements = [];
    snapshot.forEach(doc => {
      achievements.push({
        id: doc.id,
        ...doc.data()
      });
    });

    return achievements;
  } catch (error) {
    console.error('❌ Error fetching user achievements:', error);
    throw error;
  }
}

// Initialize Firebase when the script loads
initializeFirebase();


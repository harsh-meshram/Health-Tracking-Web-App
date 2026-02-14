// ========================================
// USER PROFILE MANAGEMENT
// Handles stable user data (name, gender, DOB, height)
// ========================================

/**
 * Global user profile object (stable data)
 */
const userProfile = {
    userId: '',
    email: '',
    name: '',
    gender: '',
    dateOfBirth: '',
    height: 0,
    createdAt: null,
    updatedAt: null
};

/**
 * Save or update user profile in Firestore
 * @param {Object} profileData - Profile data to save
 * @returns {Promise<void>}
 */
async function saveUserProfile(profileData) {
    try {
        const user = firebase.auth().currentUser;
        if (!user) {
            throw new Error('User must be authenticated to save profile');
        }

        const db = firebase.firestore();
        const profileRef = db.collection('users').doc(user.uid);

        // Check if profile exists
        const doc = await profileRef.get();

        const profileDoc = {
            userId: user.uid,
            email: user.email,
            name: profileData.name,
            gender: profileData.gender,
            dateOfBirth: profileData.dateOfBirth,
            height: profileData.height,
            updatedAt: firebase.firestore.FieldValue.serverTimestamp()
        };

        if (!doc.exists) {
            // Creating new profile
            profileDoc.createdAt = firebase.firestore.FieldValue.serverTimestamp();
            await profileRef.set(profileDoc);
            console.log('✅ User profile created');
        } else {
            // Updating existing profile
            await profileRef.update(profileDoc);
            console.log('✅ User profile updated');
        }

        // Update global userProfile object
        Object.assign(userProfile, {
            userId: user.uid,
            email: user.email,
            name: profileData.name,
            gender: profileData.gender,
            dateOfBirth: profileData.dateOfBirth,
            height: profileData.height
        });

        return true;
    } catch (error) {
        console.error('❌ Error saving user profile:', error);
        console.error('Error details:', error.message);
        console.error('Error code:', error.code);
        console.error('Profile data attempted:', profileData);
        throw error;
    }
}

/**
 * Fetch user profile from Firestore
 * @param {string} userId - User ID (optional, uses current user if not provided)
 * @returns {Promise<Object|null>} User profile or null if not found
 */
async function getUserProfile(userId = null) {
    try {
        const user = firebase.auth().currentUser;
        if (!user && !userId) {
            console.warn('⚠️ No authenticated user');
            return null;
        }

        const uid = userId || user.uid;
        const db = firebase.firestore();
        const profileDoc = await db.collection('users').doc(uid).get();

        if (!profileDoc.exists) {
            console.log('📭 No profile found for user');
            return null;
        }

        const profile = profileDoc.data();
        console.log('✅ User profile loaded:', profile.name);

        // Update global userProfile object
        Object.assign(userProfile, profile);

        return profile;
    } catch (error) {
        console.error('❌ Error fetching user profile:', error);
        return null;
    }
}

/**
 * Check if user profile exists
 * @returns {Promise<boolean>}
 */
async function profileExists() {
    try {
        const user = firebase.auth().currentUser;
        if (!user) return false;

        const db = firebase.firestore();
        const profileDoc = await db.collection('users').doc(user.uid).get();
        return profileDoc.exists;
    } catch (error) {
        console.error('❌ Error checking profile existence:', error);
        return false;
    }
}

/**
 * Pre-fill form with user profile data
 * @param {Object} profile - User profile data
 */
function prefillProfileForm(profile) {
    if (!profile) return;

    // Fill form fields
    const nameInput = document.getElementById('name');
    const genderInput = document.getElementById('gender');
    const dobInput = document.getElementById('dateOfBirth');
    const heightInput = document.getElementById('height');

    if (nameInput) nameInput.value = profile.name || '';
    if (genderInput) genderInput.value = profile.gender || '';
    if (dobInput) dobInput.value = profile.dateOfBirth || '';
    if (heightInput) heightInput.value = profile.height || '';

    // Make fields read-only
    if (nameInput) nameInput.setAttribute('readonly', 'true');
    if (genderInput) genderInput.setAttribute('disabled', 'true');
    if (dobInput) dobInput.setAttribute('readonly', 'true');
    if (heightInput) heightInput.setAttribute('readonly', 'true');

    console.log('✅ Profile form pre-filled');
}

/**
 * Enable profile editing mode
 */
function enableProfileEdit() {
    const nameInput = document.getElementById('name');
    const genderInput = document.getElementById('gender');
    const dobInput = document.getElementById('dateOfBirth');
    const heightInput = document.getElementById('height');

    if (nameInput) nameInput.removeAttribute('readonly');
    if (genderInput) genderInput.removeAttribute('disabled');
    if (dobInput) dobInput.removeAttribute('readonly');
    if (heightInput) heightInput.removeAttribute('readonly');

    console.log('✏️ Profile edit mode enabled');
}

/**
 * Load user profile on page load
 */
async function loadUserProfileOnPageLoad() {
    const user = firebase.auth().currentUser;
    if (!user) {
        console.log('⚠️ No authenticated user, skipping profile load');
        return;
    }

    try {
        const profile = await getUserProfile();

        if (profile) {
            // Profile exists - pre-fill form
            prefillProfileForm(profile);
            showProfileStatus(true);
        } else {
            // No profile - show new user state
            showProfileStatus(false);
        }
    } catch (error) {
        console.error('❌ Error loading profile on page load:', error);
    }
}

/**
 * Show profile status indicator
 * @param {boolean} hasProfile - Whether user has a profile
 */
function showProfileStatus(hasProfile) {
    const statusContainer = document.getElementById('profileStatus');
    if (!statusContainer) return;

    if (hasProfile) {
        statusContainer.innerHTML = `
            <span class="profile-exists">✓ Profile Loaded</span>
            <button type="button" class="btn-edit-profile" id="editProfileBtn">Edit Profile</button>
        `;

        // Add edit button listener
        const editBtn = document.getElementById('editProfileBtn');
        if (editBtn) {
            editBtn.addEventListener('click', enableProfileEdit);
        }
    } else {
        statusContainer.innerHTML = `
            <span class="profile-new">📝 First Time Setup</span>
        `;
    }
}

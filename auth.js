// ========================================
// FIREBASE AUTHENTICATION
// ========================================

let currentUser = null;

/**
 * Initialize Google Sign-In
 */
function initAuth() {
    // Warn if running from file:// protocol
    if (window.location.protocol === 'file:') {
        console.warn('⚠️ Running from file:// protocol. Firebase Auth requires http:// or https://.');
        console.warn('💡 Start a local server: python -m http.server 5500 or use VS Code Live Server extension.');
        showFileProtocolWarning();
    }

    // Handle redirect result (fallback when popup was blocked)
    firebase.auth().getRedirectResult().then(result => {
        if (result.user) {
            console.log('Redirect sign-in successful:', result.user.email);
        }
    }).catch(error => {
        console.error('Redirect sign-in error:', error);
    });

    // Set up auth state listener
    firebase.auth().onAuthStateChanged(user => {
        if (user) {
            // User is signed in
            currentUser = user;
            handleAuthSuccess(user);
        } else {
            // User is signed out
            currentUser = null;
            handleAuthSignOut();
        }
    });
}

/**
 * Handle successful authentication
 * @param {Object} user - Firebase user object
 */
function handleAuthSuccess(user) {
    console.log('User signed in:', user.email);

    // Update user header
    document.getElementById('userPhoto').src = user.photoURL || '';
    document.getElementById('userNameDisplay').textContent = user.displayName || user.email;
    document.getElementById('userHeader').style.display = 'flex';

    // Hide login page, show app
    navigateToPage(1);
}

/**
 * Handle sign out
 */
function handleAuthSignOut() {
    console.log('User signed out');

    // Hide user header
    document.getElementById('userHeader').style.display = 'none';

    // Show login page
    navigateToPage(0);
}

/**
 * Sign in with Google
 */
async function signInWithGoogle() {
    // Block sign-in attempt from file:// protocol
    if (window.location.protocol === 'file:') {
        alert('⚠️ Cannot sign in from file:// protocol.\n\n' +
            'Firebase Auth requires a local server. Run one of these:\n\n' +
            '• Python: python -m http.server 5500\n' +
            '• VS Code: Install "Live Server" extension → Right-click index.html → Open with Live Server\n' +
            '• Node.js: npx serve .\n\n' +
            'Then open http://localhost:5500');
        return;
    }

    try {
        const provider = new firebase.auth.GoogleAuthProvider();
        const result = await firebase.auth().signInWithPopup(provider);
        console.log('Sign-in successful:', result.user.email);
        // Auth state listener will handle the success
    } catch (error) {
        console.error('Sign-in error:', error);

        // User intentionally closed popup — no need to show an error
        if (error.code === 'auth/popup-closed-by-user') {
            console.log('Sign-in popup closed by user.');
            return;
        }

        // If popup is blocked, automatically fall back to redirect
        if (error.code === 'auth/popup-blocked') {
            console.log('Popup blocked — falling back to redirect sign-in...');
            const provider = new firebase.auth.GoogleAuthProvider();
            firebase.auth().signInWithRedirect(provider);
            return;
        }

        // Provide specific error messages for other errors
        let errorMessage = 'Failed to sign in. ';

        if (error.code === 'auth/unauthorized-domain') {
            errorMessage += 'This domain ("' + window.location.hostname + '") is not authorized.\n\n' +
                'To fix this:\n' +
                '1. Go to Firebase Console → Authentication → Settings → Authorized domains\n' +
                '2. Click "Add domain"\n' +
                '3. Add: ' + window.location.hostname + '\n\n' +
                'Common domains to add: localhost, 127.0.0.1';
        } else if (error.code === 'auth/operation-not-allowed') {
            errorMessage += 'Google Sign-In is not enabled in your Firebase project.\n\n' +
                'To fix this:\n' +
                '1. Go to Firebase Console (console.firebase.google.com)\n' +
                '2. Select your project\n' +
                '3. Authentication → Sign-in method tab\n' +
                '4. Click "Google" → Enable toggle → Save';
        } else {
            errorMessage += error.message;
        }

        alert(errorMessage);
    }
}

/**
 * Sign out user
 */
async function signOut() {
    try {
        await firebase.auth().signOut();
        // Auth state listener will handle the sign out
    } catch (error) {
        console.error('Sign-out error:', error);
        alert('Failed to sign out. Please try again.');
    }
}

/**
 * Show visual warning when running from file:// protocol
 */
function showFileProtocolWarning() {
    const warningDiv = document.createElement('div');
    warningDiv.style.cssText = 'position:fixed;top:0;left:0;right:0;background:linear-gradient(135deg,#ff6b35,#f7c948);color:#1a1a2e;padding:12px 20px;text-align:center;font-weight:600;font-size:0.9rem;z-index:10000;font-family:Inter,sans-serif;';
    warningDiv.innerHTML = '⚠️ Running from <code style="background:rgba(0,0,0,0.15);padding:2px 6px;border-radius:4px;">file://</code> — Sign-in won\'t work. Use a local server: <code style="background:rgba(0,0,0,0.15);padding:2px 6px;border-radius:4px;">python -m http.server 5500</code> or VS Code Live Server extension.';
    document.body.prepend(warningDiv);
}

// ========================================
// EVENT LISTENERS
// ========================================

// Google Sign-In Button
document.getElementById('googleSignInBtn')?.addEventListener('click', signInWithGoogle);

// Sign Out Button
document.getElementById('signOutBtn')?.addEventListener('click', signOut);

// Initialize authentication when page loads
document.addEventListener('DOMContentLoaded', () => {
    initAuth();
});

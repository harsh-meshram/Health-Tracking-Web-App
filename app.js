// ========================================
// HEALTH TRACKING APP - MAIN APPLICATION
// Accurate BMI/BMR Calculations (WHO Standards)
// ========================================

// Global state to store user data across pages
const userData = {
    // Page 1 - Basic Info
    name: '',
    gender: '',
    dateOfBirth: '', // Store DOB instead of age to prevent data rot
    weight: 0,
    height: 0,
    activityLevel: 1.2,

    // Calculated values
    bmi: 0,
    bmr: 0,
    tdee: 0,
    bmiCategory: '',

    // Page 2.1 - Body Composition
    bodyFat: null,
    muscleMass: null,

    // Page 2.2 - Nutrition and Consumptions
    calorieIntake: null,
    proteinIntake: null,
    carbsIntake: null,
    fatsIntake: null,
    waterIntake: null,
    sugarIntake: null,

    // Page 3 - Optional Health Metrics
    heartRate: null,
    bloodPressure: null,
    bloodGlucose: null,
    oxygenSaturation: null,
    bodyTemperature: null
};

// ========================================
// PAGE NAVIGATION
// ========================================

/**
 * Navigate to a specific page with smooth transition
 * @param {string|number} pageNumber - Page number (1, 2, 2.1, 3, 4)
 */
function navigateToPage(pageNumber) {
    // Hide all pages
    document.querySelectorAll('.page').forEach(page => {
        page.classList.remove('active');
    });

    // Show target page
    const pageId = `page${String(pageNumber).replace('.', '_')}`;
    const targetPage = document.getElementById(pageId);
    if (targetPage) {
        targetPage.classList.add('active');
    }

    // Scroll to top smoothly
    window.scrollTo({ top: 0, behavior: 'smooth' });
}

// ========================================
// BMI CALCULATION (WHO Standard)
// ========================================

/**
 * Calculate age from date of birth
 * @param {string} dateOfBirth - Date of birth in ISO format (YYYY-MM-DD)
 * @returns {number} Current age in years
 */
function calculateAge(dateOfBirth, referenceDate = null) {
    const today = referenceDate || new Date();
    const birthDate = new Date(dateOfBirth);
    let age = today.getFullYear() - birthDate.getFullYear();
    const monthDiff = today.getMonth() - birthDate.getMonth();

    // Adjust if birthday hasn't occurred this year yet
    if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birthDate.getDate())) {
        age--;
    }

    return age;
}

/**
 * Calculate Body Mass Index
 * Formula: weight(kg) / (height(m))²
 * @param {number} weight - Weight in kilograms
 * @param {number} height - Height in centimeters
 * @returns {number} BMI value rounded to 1 decimal
 */
function calculateBMI(weight, height) {
    const heightInMeters = height / 100;
    const bmi = weight / (heightInMeters * heightInMeters);
    return Math.round(bmi * 10) / 10;
}

/**
 * Categorize BMI according to WHO standards
 * @param {number} bmi - BMI value
 * @returns {string} Category name
 */
function categorizeBMI(bmi) {
    if (bmi < 18.5) return 'Underweight';
    if (bmi >= 18.5 && bmi < 25) return 'Normal';
    if (bmi >= 25 && bmi < 30) return 'Overweight';
    return 'Obesity';
}

/**
 * Get BMI category description
 * @param {string} category - BMI category
 * @returns {string} Description
 */
function getBMIDescription(category) {
    const descriptions = {
        'Underweight': 'Your BMI is below the healthy range. Consider consulting a healthcare provider about healthy weight gain.',
        'Normal': 'Congratulations! Your BMI is in the healthy range. Maintain a balanced diet and regular exercise.',
        'Overweight': 'Your BMI is above the healthy range. Consider a balanced diet and increased physical activity.',
        'Obesity': 'Your BMI indicates obesity. We recommend consulting a healthcare provider for personalized guidance.'
    };
    return descriptions[category] || 'BMI category not recognized.';
}

// ========================================
// BMR CALCULATION (Mifflin-St Jeor Equation)
// ========================================

/**
 * Calculate Basal Metabolic Rate using Mifflin-St Jeor equation
 * Most accurate for modern populations
 * Men: (10 × weight) + (6.25 × height) - (5 × age) + 5
 * Women: (10 × weight) + (6.25 × height) - (5 × age) - 161
 * @param {number} weight - Weight in kilograms
 * @param {number} height - Height in centimeters
 * @param {number} age - Age in years
 * @param {string} gender - 'male' or 'female'
 * @returns {number} BMR in kcal/day rounded to whole number
 */
function calculateBMR(weight, height, age, gender) {
    let bmr = (10 * weight) + (6.25 * height) - (5 * age);

    if (gender.toLowerCase() === 'male') {
        bmr += 5;
    } else {
        bmr -= 161;
    }

    return Math.round(bmr);
}

/**
 * Calculate Total Daily Energy Expenditure (TDEE)
 * Uses activity multiplier to determine actual daily calorie needs
 * @param {number} bmr - Basal Metabolic Rate
 * @param {number} activityLevel - Activity multiplier (1.2 - 1.9)
 * @returns {number} TDEE in kcal/day rounded to whole number
 */
function calculateTDEE(bmr, activityLevel) {
    return Math.round(bmr * activityLevel);
}

// ========================================
// PAGE 1: USER INFORMATION FORM
// ========================================

document.addEventListener('DOMContentLoaded', function () {
    // Set max date for Date of Birth to today
    const dobInput = document.getElementById('dateOfBirth');
    if (dobInput) {
        const today = new Date().toISOString().split('T')[0];
        dobInput.setAttribute('max', today);
    }

    // Load user profile if authenticated
    firebase.auth().onAuthStateChanged(async (user) => {
        if (user) {
            console.log('🔐 User authenticated, loading profile...');
            await loadUserProfileOnPageLoad();
        }
    });

    const userInfoForm = document.getElementById('userInfoForm');

    if (userInfoForm) {
        userInfoForm.addEventListener('submit', async function (e) {
            e.preventDefault();

            // Collect form data into temporary variables
            const name = document.getElementById('name').value.trim();
            const gender = document.getElementById('gender').value;
            const dateOfBirth = document.getElementById('dateOfBirth').value;
            const weight = parseFloat(document.getElementById('weight').value);
            const height = parseFloat(document.getElementById('height').value);
            const activityLevel = parseFloat(document.getElementById('activityLevel').value);

            // Save/Update user profile (stable data)
            try {
                await saveUserProfile({
                    name: name,
                    gender: gender,
                    dateOfBirth: dateOfBirth,
                    height: height
                });
                console.log('✅ Profile saved/updated');
            } catch (error) {
                console.error('❌ Failed to save profile:', error);
                alert('Error saving profile. Please try again.');
                return;
            }

            // Store data for calculations and later use
            userData.weight = weight;
            userData.activityLevel = activityLevel;

            // Calculate age dynamically from DOB (use profile data)
            const currentAge = calculateAge(dateOfBirth);

            // Calculate BMI, BMR, and  using profile height + current weight
            userData.bmi = calculateBMI(weight, height);
            userData.bmr = calculateBMR(weight, height, currentAge, gender);
            userData.tdee = calculateTDEE(userData.bmr, activityLevel);
            userData.bmiCategory = categorizeBMI(userData.bmi);

            // Navigate to Page 2 and display results
            navigateToPage(2);
            displayBMIBMR();

            // Auto-transition to Page 3 after 3 seconds
            startAutoTransition();
        });
    }
});

// ========================================
// PAGE 2: BMI/BMR DISPLAY WITH AUTO-TRANSITION
// ========================================

/**
 * Display calculated BMI, BMR, and TDEE values
 */
function displayBMIBMR() {
    document.getElementById('bmiDisplay').textContent = userData.bmi.toFixed(1);
    document.getElementById('bmrDisplay').textContent = userData.bmr.toLocaleString();
    document.getElementById('tdeeDisplay').textContent = userData.tdee.toLocaleString();
}

/**
 * Start 3-second countdown and auto-transition to Page 2.1
 */
function startAutoTransition() {
    let countdown = 3;
    const countdownElement = document.getElementById('countdown');

    const interval = setInterval(() => {
        countdown--;
        countdownElement.textContent = countdown;

        if (countdown <= 0) {
            clearInterval(interval);
            navigateToPage('2.1');
        }
    }, 1000);
}

// ========================================
// PAGE 2.1: BODY COMPOSITION
// ========================================

document.addEventListener('DOMContentLoaded', function () {
    const bodyCompositionForm = document.getElementById('bodyCompositionForm');
    const skipBodyCompositionBtn = document.getElementById('skipBodyCompositionBtn');

    // Handle form submission
    if (bodyCompositionForm) {
        bodyCompositionForm.addEventListener('submit', function (e) {
            e.preventDefault();

            // Collect body composition data
            const bodyFat = document.getElementById('bodyFat').value;
            const muscleMass = document.getElementById('muscleMass').value;

            userData.bodyFat = bodyFat ? `${bodyFat}%` : null;
            userData.muscleMass = muscleMass ? `${muscleMass}%` : null;

            // Navigate to Page 2.2
            navigateToPage('2.2');
        });
    }

    // Handle skip button
    if (skipBodyCompositionBtn) {
        skipBodyCompositionBtn.addEventListener('click', function () {
            // Set body composition to null
            userData.bodyFat = null;
            userData.muscleMass = null;

            // Navigate to Page 2.2
            navigateToPage('2.2');
        });
    }
});

// ========================================
// PAGE 2.2: NUTRITION AND CONSUMPTIONS
// ========================================

document.addEventListener('DOMContentLoaded', function () {
    const nutritionForm = document.getElementById('nutritionForm');
    const skipNutritionBtn = document.getElementById('skipNutritionBtn');

    // Handle form submission
    if (nutritionForm) {
        nutritionForm.addEventListener('submit', function (e) {
            e.preventDefault();

            // Collect nutrition data
            const calorieIntake = document.getElementById('calorieIntake').value;
            const proteinIntake = document.getElementById('proteinIntake').value;
            const carbsIntake = document.getElementById('carbsIntake').value;
            const fatsIntake = document.getElementById('fatsIntake').value;
            const waterIntake = document.getElementById('waterIntake').value;
            const sugarIntake = document.getElementById('sugarIntake').value;

            userData.calorieIntake = calorieIntake ? `${calorieIntake} kcal` : null;
            userData.proteinIntake = proteinIntake ? `${proteinIntake}g` : null;
            userData.carbsIntake = carbsIntake ? `${carbsIntake}g` : null;
            userData.fatsIntake = fatsIntake ? `${fatsIntake}g` : null;
            userData.waterIntake = waterIntake ? `${waterIntake}L` : null;
            userData.sugarIntake = sugarIntake ? `${sugarIntake}g` : null;

            // Navigate to Page 3
            navigateToPage(3);
        });
    }

    // Handle skip button
    if (skipNutritionBtn) {
        skipNutritionBtn.addEventListener('click', function () {
            // Set nutrition data to null
            userData.calorieIntake = null;
            userData.proteinIntake = null;
            userData.carbsIntake = null;
            userData.fatsIntake = null;
            userData.waterIntake = null;
            userData.sugarIntake = null;

            // Navigate to Page 3
            navigateToPage(3);
        });
    }
});

// ========================================
// PAGE 3: OPTIONAL HEALTH METRICS
// ========================================

document.addEventListener('DOMContentLoaded', function () {
    const healthMetricsForm = document.getElementById('healthMetricsForm');
    const skipBtn = document.getElementById('skipBtn');

    // Handle form submission
    if (healthMetricsForm) {
        healthMetricsForm.addEventListener('submit', function (e) {
            e.preventDefault();

            // Collect optional health metrics
            const heartRate = document.getElementById('heartRate').value;
            const bloodPressure = document.getElementById('bloodPressure').value;
            const bloodGlucose = document.getElementById('bloodGlucose').value;
            const oxygenSaturation = document.getElementById('oxygenSaturation').value;
            const bodyTemperature = document.getElementById('bodyTemperature').value;

            userData.heartRate = heartRate ? `${heartRate} bpm` : null;
            userData.bloodPressure = bloodPressure ? `${bloodPressure} mmHg` : null;
            userData.bloodGlucose = bloodGlucose ? `${bloodGlucose} mg/dL` : null;
            userData.oxygenSaturation = oxygenSaturation ? `${oxygenSaturation}%` : null;
            userData.bodyTemperature = bodyTemperature ? `${bodyTemperature}°F` : null;

            // Navigate to report page
            navigateToPage(4);
            displayReport();
        });
    }

    // Handle skip button
    if (skipBtn) {
        skipBtn.addEventListener('click', function () {
            // Set all health metrics to null
            userData.heartRate = null;
            userData.bloodPressure = null;
            userData.bloodGlucose = null;
            userData.oxygenSaturation = null;
            userData.bodyTemperature = null;

            // Navigate to report page
            navigateToPage(4);
            displayReport();
        });
    }
});

// ========================================
// PAGE 4: COMPREHENSIVE REPORT
// ========================================

/**
 * Display comprehensive health report
 * Merges profile data (stable) with current assessment data (changing)
 */
function displayReport() {
    // Use profile data for stable fields (if available)
    const name = userProfile.name || userData.name || '--';
    const gender = userProfile.gender || userData.gender || '--';
    const dateOfBirth = userProfile.dateOfBirth || userData.dateOfBirth || '';
    const height = userProfile.height || userData.height || 0;

    // Personal Information (from profile)
    document.getElementById('reportName').textContent = name;
    document.getElementById('reportGender').textContent =
        gender.charAt(0).toUpperCase() + gender.slice(1);

    // Calculate and display current age from DOB
    const currentAge = dateOfBirth ? calculateAge(dateOfBirth) : 0;
    document.getElementById('reportAge').textContent = `${currentAge} years`;

    document.getElementById('reportWeight').textContent = `${userData.weight} kg`;
    document.getElementById('reportHeight').textContent = `${height} cm`;

    // Activity Level
    const activityLabels = {
        1.2: 'Sedentary',
        1.375: 'Lightly Active',
        1.55: 'Moderately Active',
        1.725: 'Very Active',
        1.9: 'Extra Active'
    };
    document.getElementById('reportActivityLevel').textContent = activityLabels[userData.activityLevel] || '--';

    // BMI, BMR & TDEE
    document.getElementById('reportBMI').textContent = userData.bmi.toFixed(1);
    document.getElementById('reportBMR').textContent = `${userData.bmr.toLocaleString()} kcal/day`;
    document.getElementById('reportTDEE').textContent = `${userData.tdee.toLocaleString()} kcal/day`;

    // BMI Category with styling
    const categoryBadge = document.getElementById('reportBMICategory');
    const categoryClass = userData.bmiCategory.toLowerCase().replace(' ', '-');
    categoryBadge.innerHTML = `<span class="category-badge ${categoryClass}">${userData.bmiCategory}</span>`;

    // BMI Description
    document.getElementById('bmiDescription').textContent = getBMIDescription(userData.bmiCategory);

    // Body Composition
    document.getElementById('reportBodyFat').textContent = userData.bodyFat || '-';
    document.getElementById('reportMuscleMass').textContent = userData.muscleMass || '-';

    // Nutrition and Consumptions
    document.getElementById('reportCalorieIntake').textContent = userData.calorieIntake || '-';
    document.getElementById('reportProteinIntake').textContent = userData.proteinIntake || '-';
    document.getElementById('reportCarbsIntake').textContent = userData.carbsIntake || '-';
    document.getElementById('reportFatsIntake').textContent = userData.fatsIntake || '-';
    document.getElementById('reportWaterIntake').textContent = userData.waterIntake || '-';
    document.getElementById('reportSugarIntake').textContent = userData.sugarIntake || '-';

    // Vital Signs (display "-" if not provided)
    document.getElementById('reportHeartRate').textContent = userData.heartRate || '-';
    document.getElementById('reportBloodPressure').textContent = userData.bloodPressure || '-';
    document.getElementById('reportBloodGlucose').textContent = userData.bloodGlucose || '-';
    document.getElementById('reportOxygenSaturation').textContent = userData.oxygenSaturation || '-';
    document.getElementById('reportBodyTemperature').textContent = userData.bodyTemperature || '-';
}

/**
 * Save report to Firebase
 */
async function saveReport() {
    const saveStatus = document.getElementById('saveStatus');

    try {
        saveStatus.textContent = '💾 Saving your health report...';
        saveStatus.className = 'save-status show';

        // Save to Firebase (use profile-based save - no redundant data)
        await saveHealthRecord(userData);

        // Check and unlock achievements
        const user = firebase.auth().currentUser;
        if (user && typeof checkAndUnlockAchievements === 'function') {
            try {
                const achievementResults = await checkAndUnlockAchievements(user.uid);

                // Show notification for newly unlocked achievements
                if (achievementResults.newlyUnlocked && achievementResults.newlyUnlocked.length > 0) {
                    achievementResults.newlyUnlocked.forEach(achievement => {
                        showAchievementNotification(achievement);
                    });
                }
            } catch (error) {
                console.error('Error checking achievements:', error);
            }
        }

        saveStatus.textContent = '✅ Report saved successfully!';
        saveStatus.classList.add('success');

        // Hide status after 3 seconds
        setTimeout(() => {
            saveStatus.classList.remove('show');
        }, 3000);

    } catch (error) {
        console.error('Error saving report:', error);
        saveStatus.textContent = '❌ Error saving report. Please check Firebase configuration.';
        saveStatus.classList.add('error');

        // Hide status after 5 seconds
        setTimeout(() => {
            saveStatus.classList.remove('show');
        }, 5000);
    }
}


/**
 * Reset app and start new assessment
 */
function startNewAssessment() {
    // Clear user data
    Object.keys(userData).forEach(key => {
        userData[key] = key === 'gender' || key === 'name' || key === 'bmiCategory' || key === 'dateOfBirth' ? '' :
            (key === 'heartRate' || key === 'bloodPressure' || key === 'bloodGlucose' ||
                key === 'oxygenSaturation' || key === 'bodyTemperature' ||
                key === 'bodyFat' || key === 'muscleMass' ||
                key === 'calorieIntake' || key === 'proteinIntake' || key === 'carbsIntake' ||
                key === 'fatsIntake' || key === 'waterIntake' || key === 'sugarIntake') ? null :
                (key === 'activityLevel') ? 1.2 : 0;
    });

    // Reset forms
    document.getElementById('userInfoForm').reset();
    document.getElementById('bodyCompositionForm').reset();
    document.getElementById('nutritionForm').reset();
    document.getElementById('healthMetricsForm').reset();

    // Navigate back to first page
    navigateToPage(1);
}

// ========================================
// PAGE 4: EVENT LISTENERS
// ========================================

document.addEventListener('DOMContentLoaded', function () {
    const saveReportBtn = document.getElementById('saveReportBtn');
    const newEntryBtn = document.getElementById('newEntryBtn');
    const viewAchievementsBtn = document.getElementById('viewAchievementsBtn');

    if (saveReportBtn) {
        saveReportBtn.addEventListener('click', saveReport);
    }

    if (newEntryBtn) {
        newEntryBtn.addEventListener('click', startNewAssessment);
    }

    if (viewAchievementsBtn) {
        viewAchievementsBtn.addEventListener('click', async function () {
            navigateToPage(6);
            await loadAchievementsPage();
        });
    }
});

// ========================================
// PAGE 6: ACHIEVEMENTS PAGE
// ========================================

document.addEventListener('DOMContentLoaded', function () {
    const backFromAchievementsBtn = document.getElementById('backFromAchievementsBtn');

    if (backFromAchievementsBtn) {
        backFromAchievementsBtn.addEventListener('click', function () {
            navigateToPage(4); // Go back to report
        });
    }
});

/**
 * Load and display achievements page
 */
async function loadAchievementsPage() {
    try {
        const user = firebase.auth().currentUser;
        if (!user) {
            console.error('User not authenticated');
            return;
        }

        // Get all health records and achievements
        const records = await getUserHealthRecordsByUserId(user.uid);
        const achievements = await getUserAchievements(user.uid);
        const unlockedIds = achievements.map(a => a.achievementId);

        // Calculate stats
        const stats = await calculateUserStats(records, unlockedIds);

        // Update stats display
        document.getElementById('currentStreakDisplay').textContent = `${stats.currentStreak} ${stats.currentStreak === 1 ? 'day' : 'days'}`;
        document.getElementById('totalEntriesDisplay').textContent = stats.totalEntries;
        document.getElementById('unlockedCountDisplay').textContent = `${unlockedIds.length} / ${Object.keys(ACHIEVEMENTS).length}`;

        // Check achievements and get progress
        const results = checkAchievements(stats);

        // Render achievements grid
        renderAchievementsGrid(results.progress);

    } catch (error) {
        console.error('Error loading achievements page:', error);
    }
}


// ========================================
// VALIDATION HELPERS
// ========================================

/**
 * Validate blood pressure format
 * @param {string} bp - Blood pressure string (e.g., "120/80")
 * @returns {boolean} Valid or not
 */
function validateBloodPressure(bp) {
    const pattern = /^\d{2,3}\/\d{2,3}$/;
    if (!pattern.test(bp)) return false;

    const [systolic, diastolic] = bp.split('/').map(Number);
    return systolic >= 70 && systolic <= 200 && diastolic >= 40 && diastolic <= 130;
}

// ========================================
// UTILITY FUNCTIONS
// ========================================

/**
 * Format number with commas for thousands
 * @param {number} num - Number to format
 * @returns {string} Formatted number
 */
function formatNumber(num) {
    return num.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ',');
}

/**
 * Convert Fahrenheit to Celsius
 * @param {number} fahrenheit - Temperature in Fahrenheit
 * @returns {number} Temperature in Celsius
 */
function fahrenheitToCelsius(fahrenheit) {
    return Math.round(((fahrenheit - 32) * 5 / 9) * 10) / 10;
}

// Log initialization
console.log('🏥 Health Tracking App initialized');
console.log('📊 Using WHO BMI standards and Mifflin-St Jeor BMR equation');

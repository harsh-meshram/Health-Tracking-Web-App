// ========================================
// ACHIEVEMENTS & GAMIFICATION SYSTEM
// ========================================

// ========================================
// ACHIEVEMENT DEFINITIONS
// ========================================

const ACHIEVEMENTS = {
    // Tier 1: Cyberpunk Theme (Early Milestones)
    FIRST_STEPS: {
        id: 'first_steps',
        name: 'First Steps',
        description: 'Log your first health record',
        type: 'total_entries',
        threshold: 1,
        tier: 1,
        theme: 'cyberpunk',
        badgeUrl: 'badges/badge_first_steps.webp',
        icon: '🚀'
    },
    WEEK_WARRIOR: {
        id: 'week_warrior',
        name: 'Week Warrior',
        description: 'Maintain a 7-day tracking streak',
        type: 'consecutive_streak',
        threshold: 7,
        tier: 1,
        theme: 'cyberpunk',
        badgeUrl: 'badges/badge_7day_streak.webp',
        icon: '⚡'
    },
    GETTING_STARTED: {
        id: 'getting_started',
        name: 'Getting Started',
        description: 'Log 10 health records',
        type: 'total_entries',
        threshold: 10,
        tier: 1,
        theme: 'cyberpunk',
        badgeUrl: 'badges/badge_10_entries.webp',
        icon: '💫'
    },

    // Tier 2: Cosmic Horror Theme (Mid Milestones)
    MONTH_MASTER: {
        id: 'month_master',
        name: 'Month Master',
        description: 'Maintain a 30-day tracking streak',
        type: 'consecutive_streak',
        threshold: 30,
        tier: 2,
        theme: 'cosmic_horror',
        badgeUrl: 'badges/badge_30day_streak.webp',
        icon: '🌌'
    },
    DEDICATED_TRACKER: {
        id: 'dedicated_tracker',
        name: 'Dedicated Tracker',
        description: 'Log 50 health records',
        type: 'total_entries',
        threshold: 50,
        tier: 2,
        theme: 'cosmic_horror',
        badgeUrl: 'badges/badge_50_entries.webp',
        icon: '🔮'
    },
    WEIGHT_WARRIOR_5: {
        id: 'weight_warrior_5',
        name: 'Weight Warrior',
        description: 'Achieve 5kg weight change milestone',
        type: 'weight_milestone',
        threshold: 5,
        tier: 2,
        theme: 'cosmic_horror',
        badgeUrl: 'badges/badge_5kg_milestone.webp',
        icon: '⭐'
    },

    // Tier 3: Ancient Japanese Art Theme (Advanced Milestones)
    CENTURY_CHAMPION: {
        id: 'century_champion',
        name: 'Century Champion',
        description: 'Maintain a 100-day tracking streak',
        type: 'consecutive_streak',
        threshold: 100,
        tier: 3,
        theme: 'japanese_art',
        badgeUrl: 'badges/badge_100day_streak.webp',
        icon: '🎌'
    },
    MASTER_TRACKER: {
        id: 'master_tracker',
        name: 'Master Tracker',
        description: 'Log 100 health records',
        type: 'total_entries',
        threshold: 100,
        tier: 3,
        theme: 'japanese_art',
        badgeUrl: 'badges/badge_100_entries.webp',
        icon: '👑'
    },
    WEIGHT_LEGEND_10: {
        id: 'weight_legend_10',
        name: 'Weight Legend',
        description: 'Achieve 10kg weight change milestone',
        type: 'weight_milestone',
        threshold: 10,
        tier: 3,
        theme: 'japanese_art',
        badgeUrl: 'badges/badge_10kg_milestone.webp',
        icon: '🏆'
    },
    ULTIMATE_WELLNESS: {
        id: 'ultimate_wellness',
        name: 'Ultimate Wellness',
        description: 'Unlock all other achievements',
        type: 'special',
        threshold: 0,
        tier: 3,
        theme: 'japanese_art',
        badgeUrl: 'badges/badge_ultimate.webp',
        icon: '✨'
    }
};

// ========================================
// STREAK CALCULATION
// ========================================

/**
 * Calculate consecutive day streak from health records
 * @param {Array} records - Array of health records sorted by date (newest first)
 * @returns {number} Current consecutive streak in days
 */
function calculateStreak(records) {
    if (!records || records.length === 0) return 0;

    // Sort records by date (newest first)
    const sortedRecords = records.sort((a, b) => {
        const dateA = a.createdAt ? new Date(a.createdAt) : new Date(a.timestamp?.toDate());
        const dateB = b.createdAt ? new Date(b.createdAt) : new Date(b.timestamp?.toDate());
        return dateB - dateA;
    });

    let streak = 0;
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    // Check each day backwards from today
    let currentCheckDate = new Date(today);
    const recordDates = new Set();

    // Build set of unique dates with records
    sortedRecords.forEach(record => {
        const recordDate = record.createdAt ? new Date(record.createdAt) : new Date(record.timestamp?.toDate());
        recordDate.setHours(0, 0, 0, 0);
        recordDates.add(recordDate.getTime());
    });

    // Count consecutive days with records
    while (true) {
        const checkTime = currentCheckDate.getTime();

        if (recordDates.has(checkTime)) {
            streak++;
            currentCheckDate.setDate(currentCheckDate.getDate() - 1);
        } else {
            // Allow one day grace (could be today if not logged yet)
            const isToday = checkTime === today.getTime();
            if (isToday && streak === 0) {
                // Haven't logged today yet, check yesterday
                currentCheckDate.setDate(currentCheckDate.getDate() - 1);
                continue;
            }
            break;
        }
    }

    return streak;
}

/**
 * Get date with time set to midnight
 * @param {Date|string} date - Date object or ISO string
 * @returns {Date} Date with time at midnight
 */
function getDateAtMidnight(date) {
    const d = new Date(date);
    d.setHours(0, 0, 0, 0);
    return d;
}

// ========================================
// ACHIEVEMENT CHECKING
// ========================================

/**
 * Check user's progress against all achievements
 * @param {Object} userStats - User statistics
 * @param {number} userStats.totalEntries - Total health records logged
 * @param {number} userStats.currentStreak - Current consecutive day streak
 * @param {number} userStats.weightChange - Total weight change (absolute value)
 * @param {Array} userStats.unlockedAchievements - Array of already unlocked achievement IDs
 * @returns {Object} Achievement status object
 */
function checkAchievements(userStats) {
    const results = {
        newlyUnlocked: [],
        progress: {},
        allUnlocked: userStats.unlockedAchievements || []
    };

    // Check each achievement
    Object.values(ACHIEVEMENTS).forEach(achievement => {
        const alreadyUnlocked = results.allUnlocked.includes(achievement.id);
        let currentProgress = 0;
        let isUnlocked = alreadyUnlocked;

        // Calculate progress based on achievement type
        switch (achievement.type) {
            case 'total_entries':
                currentProgress = userStats.totalEntries || 0;
                if (!alreadyUnlocked && currentProgress >= achievement.threshold) {
                    isUnlocked = true;
                    results.newlyUnlocked.push(achievement);
                    results.allUnlocked.push(achievement.id);
                }
                break;

            case 'consecutive_streak':
                currentProgress = userStats.currentStreak || 0;
                if (!alreadyUnlocked && currentProgress >= achievement.threshold) {
                    isUnlocked = true;
                    results.newlyUnlocked.push(achievement);
                    results.allUnlocked.push(achievement.id);
                }
                break;

            case 'weight_milestone':
                currentProgress = Math.abs(userStats.weightChange || 0);
                if (!alreadyUnlocked && currentProgress >= achievement.threshold) {
                    isUnlocked = true;
                    results.newlyUnlocked.push(achievement);
                    results.allUnlocked.push(achievement.id);
                }
                break;

            case 'special':
                // Ultimate achievement - unlock when all others are unlocked
                const allOtherAchievements = Object.values(ACHIEVEMENTS).filter(a => a.type !== 'special');
                const allOthersUnlocked = allOtherAchievements.every(a => results.allUnlocked.includes(a.id));
                if (!alreadyUnlocked && allOthersUnlocked) {
                    isUnlocked = true;
                    results.newlyUnlocked.push(achievement);
                    results.allUnlocked.push(achievement.id);
                }
                currentProgress = allOtherAchievements.filter(a => results.allUnlocked.includes(a.id)).length;
                break;
        }

        // Store progress information
        results.progress[achievement.id] = {
            current: currentProgress,
            threshold: achievement.threshold,
            percentage: achievement.threshold > 0 ? Math.min(100, (currentProgress / achievement.threshold) * 100) : 0,
            unlocked: isUnlocked
        };
    });

    return results;
}

/**
 * Calculate user statistics from health records
 * @param {Array} records - Array of all user health records
 * @param {Array} unlockedAchievements - Array of unlocked achievement IDs
 * @returns {Object} User statistics
 */
async function calculateUserStats(records, unlockedAchievements = []) {
    const stats = {
        totalEntries: records.length,
        currentStreak: calculateStreak(records),
        weightChange: 0,
        unlockedAchievements: unlockedAchievements
    };

    // Calculate weight change (first vs latest)
    if (records.length >= 2) {
        const sortedByDate = records.sort((a, b) => {
            const dateA = a.createdAt ? new Date(a.createdAt) : new Date(a.timestamp?.toDate());
            const dateB = b.createdAt ? new Date(b.createdAt) : new Date(b.timestamp?.toDate());
            return dateA - dateB; // Oldest first
        });

        const firstWeight = parseFloat(sortedByDate[0].weight) || 0;
        const latestWeight = parseFloat(sortedByDate[sortedByDate.length - 1].weight) || 0;
        stats.weightChange = Math.abs(firstWeight - latestWeight);
    }

    return stats;
}

/**
 * Main function to check and unlock achievements after saving a health record
 * @param {string} userId - Firebase user ID
 * @returns {Promise<Object>} Results with newly unlocked achievements
 */
async function checkAndUnlockAchievements(userId) {
    try {
        // Get all user health records
        const records = await getUserHealthRecordsByUserId(userId);

        // Get currently unlocked achievements
        const unlockedAchievements = await getUserAchievements(userId);
        const unlockedIds = unlockedAchievements.map(a => a.achievementId);

        // Calculate stats
        const stats = await calculateUserStats(records, unlockedIds);

        // Check achievements
        const results = checkAchievements(stats);

        // Save newly unlocked achievements to Firebase
        for (const achievement of results.newlyUnlocked) {
            await saveUserAchievement(userId, achievement.id);
            console.log(`🏆 Achievement unlocked: ${achievement.name}`);
        }

        return {
            newlyUnlocked: results.newlyUnlocked,
            stats: stats,
            progress: results.progress
        };

    } catch (error) {
        console.error('❌ Error checking achievements:', error);
        throw error;
    }
}

// ========================================
// UI DISPLAY FUNCTIONS
// ========================================

/**
 * Display achievement notification modal
 * @param {Object} achievement - Achievement object
 */
function showAchievementNotification(achievement) {
    const modal = document.getElementById('achievementModal');
    if (!modal) return;

    // Update modal content
    document.getElementById('achievementIcon').textContent = achievement.icon;
    document.getElementById('achievementName').textContent = achievement.name;
    document.getElementById('achievementDescription').textContent = achievement.description;
    document.getElementById('achievementTier').textContent = `Tier ${achievement.tier}`;
    document.getElementById('achievementTier').className = `achievement-tier tier-${achievement.tier}`;

    // Show modal with animation
    modal.classList.add('show');

    // Auto-hide after 5 seconds
    setTimeout(() => {
        modal.classList.remove('show');
    }, 5000);
}

/**
 * Close achievement notification modal
 */
function closeAchievementNotification() {
    const modal = document.getElementById('achievementModal');
    if (modal) {
        modal.classList.remove('show');
    }
}

/**
 * Render achievements grid on achievements page
 * @param {Object} progressData - Achievement progress data
 */
function renderAchievementsGrid(progressData) {
    const container = document.getElementById('achievementsGrid');
    if (!container) return;

    container.innerHTML = '';

    Object.values(ACHIEVEMENTS).forEach(achievement => {
        const progress = progressData[achievement.id];
        const isUnlocked = progress?.unlocked || false;

        const card = document.createElement('div');
        card.className = `achievement-card ${isUnlocked ? 'unlocked' : 'locked'} tier-${achievement.tier}`;

        card.innerHTML = `
            <div class="achievement-badge">
                <div class="badge-icon">${achievement.icon}</div>
                ${!isUnlocked ? '<div class="lock-overlay">🔒</div>' : ''}
            </div>
            <div class="achievement-info">
                <h3 class="achievement-title">${achievement.name}</h3>
                <p class="achievement-desc">${achievement.description}</p>
                <div class="achievement-progress">
                    <div class="progress-bar">
                        <div class="progress-fill" style="width: ${progress?.percentage || 0}%"></div>
                    </div>
                    <div class="progress-text">${progress?.current || 0} / ${achievement.threshold}</div>
                </div>
            </div>
        `;

        container.appendChild(card);
    });
}

// ========================================
// EXPORT FOR USE IN OTHER FILES
// ========================================

// Log initialization
console.log('🏆 Achievements system initialized');
console.log(`📊 Total achievements available: ${Object.keys(ACHIEVEMENTS).length}`);

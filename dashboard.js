// ========================================
// DASHBOARD FUNCTIONALITY
// ========================================

let healthChart = null;

/**
 * Fetch historical data for the current user from Firebase
 * @returns {Promise<Array>} Array of historical records sorted by date
 */
async function fetchHistoricalData() {
    try {
        const user = firebase.auth().currentUser;
        if (!user) {
            console.warn('❌ No authenticated user');
            return [];
        }

        console.log('✅ Authenticated user:', user.email, 'UID:', user.uid);

        const db = firebase.firestore();
        console.log('🔍 Querying Firestore for userId:', user.uid);

        const snapshot = await db.collection('healthRecords')
            .where('userId', '==', user.uid)
            .orderBy('timestamp', 'desc')
            .get();

        console.log('📦 Query returned', snapshot.size, 'documents');

        const records = [];
        snapshot.forEach(doc => {
            console.log('📄 Document:', doc.id, doc.data());
            records.push({
                id: doc.id,
                ...doc.data()
            });
        });

        console.log('✅ Total records fetched:', records.length);
        return records;
    } catch (error) {
        console.error('❌ Error fetching historical data:', error);
        console.error('Error code:', error.code);
        console.error('Error message:', error.message);

        // Check for index error
        if (error.message.includes('index')) {
            alert('⚠️ Firestore Index Required!\n\n' +
                'The dashboard query needs a composite index.\n\n' +
                'Click the link in the browser console to create it automatically.\n\n' +
                'Error: ' + error.message);
        }

        return [];
    }
}

/**
 * Display historical data in the table
 * @param {Array} records - Array of health records (with merged profile data)
 */
function displayHistoricalTable(records) {
    const tableBody = document.getElementById('historyTableBody');
    const noDataMessage = document.getElementById('noDataMessage');

    console.log('📊 Displaying table with', records.length, 'records');

    if (records.length === 0) {
        console.log('⚠️ No records to display - showing empty state');
        tableBody.innerHTML = '';
        noDataMessage.style.display = 'block';
        return;
    }

    noDataMessage.style.display = 'none';
    console.log('✅ Rendering table rows...');

    tableBody.innerHTML = records.map(record => {
        const date = record.timestamp ? new Date(record.timestamp.seconds * 1000) : new Date();
        const formattedDate = date.toLocaleDateString('en-US', {
            year: 'numeric',
            month: 'short',
            day: 'numeric'
        });

        // Calculate age dynamically from DOB at the time of the record
        let age = '--';
        if (record.dateOfBirth) {
            // Use the record date to calculate age at that point in time
            age = calculateAge(record.dateOfBirth, date);
        }

        const categoryClass = record.bmiCategory.toLowerCase().replace(/\s+/g, '-');

        return `
            <tr>
                <td>${formattedDate}</td>
                <td>${record.name || '--'}</td>
                <td>${record.gender ? record.gender.charAt(0).toUpperCase() + record.gender.slice(1) : '--'}</td>
                <td>${age}</td>
                <td>${record.height || '--'}</td>
                <td>${record.weight || '-'}</td>
                <td>${record.bmi ? record.bmi.toFixed(1) : '-'}</td>
                <td>${record.bmr || '-'}</td>
                <td>${record.tdee || '-'}</td>
                <td><span class="category-badge ${categoryClass}">${record.bmiCategory || '-'}</span></td>
            </tr>
        `;
    }).join('');
}

/**
 * Create Chart.js visualization of weight and BMI trends
 * @param {Array} records - Array of health records
 */
function displayHealthChart(records) {
    const canvas = document.getElementById('healthChart');
    const ctx = canvas.getContext('2d');

    // Sort by date ascending for chart
    const sortedRecords = [...records].reverse();

    // Prepare data
    const labels = sortedRecords.map(record => {
        const date = record.timestamp ? new Date(record.timestamp.seconds * 1000) : new Date();
        return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
    });

    const weightData = sortedRecords.map(record => record.weight);
    const bmiData = sortedRecords.map(record => record.bmi);

    // Destroy existing chart if it exists
    if (healthChart) {
        healthChart.destroy();
    }

    // Create new chart
    healthChart = new Chart(ctx, {
        type: 'line',
        data: {
            labels: labels,
            datasets: [
                {
                    label: 'Weight (kg)',
                    data: weightData,
                    borderColor: 'hsl(190, 48%, 55%)',
                    backgroundColor: 'hsla(190, 48%, 55%, 0.1)',
                    tension: 0.4,
                    spanGaps: true, // Connect points across null values
                    yAxisID: 'y'
                },
                {
                    label: 'BMI',
                    data: bmiData,
                    borderColor: 'hsl(340, 42%, 62%)',
                    backgroundColor: 'hsla(340, 42%, 62%, 0.1)',
                    tension: 0.4,
                    spanGaps: true, // Connect points across null values
                    yAxisID: 'y1'
                }
            ]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            interaction: {
                mode: 'index',
                intersect: false
            },
            plugins: {
                legend: {
                    labels: {
                        color: 'hsl(0, 0%, 95%)',
                        font: {
                            size: 14
                        }
                    }
                },
                tooltip: {
                    backgroundColor: 'hsla(220, 15%, 18%, 0.9)',
                    titleColor: 'hsl(190, 48%, 55%)',
                    bodyColor: 'hsl(0, 0%, 95%)',
                    borderColor: 'hsl(190, 48%, 55%)',
                    borderWidth: 1
                }
            },
            scales: {
                x: {
                    grid: {
                        color: 'hsla(0, 0%, 100%, 0.05)'
                    },
                    ticks: {
                        color: 'hsl(0, 0%, 75%)'
                    }
                },
                y: {
                    type: 'linear',
                    display: true,
                    position: 'left',
                    title: {
                        display: true,
                        text: 'Weight (kg)',
                        color: 'hsl(190, 48%, 55%)'
                    },
                    grid: {
                        color: 'hsla(0, 0%, 100%, 0.05)'
                    },
                    ticks: {
                        color: 'hsl(0, 0%, 75%)'
                    }
                },
                y1: {
                    type: 'linear',
                    display: true,
                    position: 'right',
                    title: {
                        display: true,
                        text: 'BMI',
                        color: 'hsl(340, 42%, 62%)'
                    },
                    grid: {
                        drawOnChartArea: false
                    },
                    ticks: {
                        color: 'hsl(0, 0%, 75%)'
                    }
                }
            }
        }
    });
}

/**
 * Load and display dashboard data
 * Fetches user profile and health records, merges them for display
 */
async function loadDashboard() {
    const user = firebase.auth().currentUser;
    if (!user) {
        alert('Please sign in to view your dashboard');
        navigateToPage(0);
        return;
    }

    console.log('📊 Loading dashboard...');

    try {
        // Fetch user profile first
        const profile = await getUserProfile();

        if (!profile) {
            console.warn('⚠️ No user profile found');
            // Continue anyway - old records might have embedded data
        } else {
            console.log('✅ User profile loaded for dashboard');
        }

        // Fetch health records
        const records = await fetchHistoricalData();

        if (records.length === 0) {
            console.log('📭 No health records found');
            displayHistoricalTable([]);
            return;
        }

        // Merge profile data with each record for complete display
        const mergedRecords = records.map(record => ({
            ...record,
            // Use profile data if available, fall back to record data (for old records)
            name: profile?.name || record.name || '--',
            gender: profile?.gender || record.gender || '--',
            dateOfBirth: profile?.dateOfBirth || record.dateOfBirth || '',
            height: profile?.height || record.height || 0
        }));

        // Display table with merged data
        displayHistoricalTable(mergedRecords);

        // Display chart
        if (mergedRecords.length > 0) {
            displayHealthChart(mergedRecords);
        }

        console.log('✅ Dashboard loaded successfully');
    } catch (error) {
        console.error('❌ Error loading dashboard:', error);
    }
}

// ========================================
// DASHBOARD NAVIGATION
// ========================================

// View Dashboard Button
document.getElementById('viewDashboardBtn')?.addEventListener('click', async () => {
    navigateToPage(5);
    await loadDashboard();
});

// Back from Dashboard Button
document.getElementById('backFromDashboardBtn')?.addEventListener('click', () => {
    navigateToPage(4);
});



// ===========================
// 1. STORAGE MODULE
// ===========================
const storage = {


    // User data
    saveUserData(data) {
        localStorage.setItem('user_data', JSON.stringify(data));
    },

    loadUserData() {
        const data = localStorage.getItem('user_data');
        return data ? JSON.parse(data) : null;
    },

    // Points and gamification
    getPoints() {
        return parseInt(localStorage.getItem('eco_points') || '0');
    },

    addPoints(points) {
        const current = this.getPoints();
        const newTotal = current + points;
        localStorage.setItem('eco_points', newTotal.toString());
        return newTotal;
    },

    // Badge tracking
    getCurrentBadge() {
        const points = this.getPoints();
        if (points >= 600) return { icon: '🏆', name: 'Eco Warrior' };
        if (points >= 300) return { icon: '🌳', name: 'Climate Ally' };
        if (points >= 100) return { icon: '🌿', name: 'Eco Learner' };
        return { icon: '🌱', name: 'Green Starter' };
    },

    // Chat history (optional - for demo persistence)
    saveChatHistory(messages) {
        localStorage.setItem('chat_history', JSON.stringify(messages));
    },

    loadChatHistory() {
        const history = localStorage.getItem('chat_history');
        return history ? JSON.parse(history) : [];
    }
};

// ===========================
// 2. CALCULATOR MODULE
// ===========================
const EMISSION_FACTORS = {
    travel: {
        bike: 0,
        car: 0.192,
        bus: 0.089,
        train: 0.041
    },
    food: {
        vegan: 1.5,
        vegetarian: 3.8,
        nonveg: 7.2
    },
    electricity: {
        ac: 1.5,      // kWh per hour
        fan: 0.075,   // kWh per hour
        laptop: 0.05, // kWh per hour
        perKwh: 0.82  // kg CO2 per kWh
    }
};

const AVERAGE_DAILY_FOOTPRINT = 12; // kg CO2 per day

const calculator = {
    calculateTravel(type, distance) {
        const factor = EMISSION_FACTORS.travel[type] || 0;
        return factor * distance;
    },

    calculateFood(type, meals) {
        const dailyFactor = EMISSION_FACTORS.food[type] || 0;
        return (dailyFactor / 3) * meals;
    },

    calculateElectricity(usage) {
        const { ac = 0, fan = 0, laptop = 0 } = usage;

        const totalKwh =
            (ac * EMISSION_FACTORS.electricity.ac) +
            (fan * EMISSION_FACTORS.electricity.fan) +
            (laptop * EMISSION_FACTORS.electricity.laptop);

        return totalKwh * EMISSION_FACTORS.electricity.perKwh;
    },

    getTotalFootprint(inputs) {
        const travel = this.calculateTravel(inputs.travelType, inputs.travelDistance);
        const food = this.calculateFood(inputs.foodType, inputs.meals);
        const electricity = this.calculateElectricity({
            ac: inputs.acHours,
            fan: inputs.fanHours,
            laptop: inputs.laptopHours
        });

        const total = travel + food + electricity;

        return {
            travel: parseFloat(travel.toFixed(2)),
            food: parseFloat(food.toFixed(2)),
            electricity: parseFloat(electricity.toFixed(2)),
            total: parseFloat(total.toFixed(2))
        };
    },

    categorizeFootprint(total) {
        if (total < 5) {
            return {
                level: 'low',
                emoji: '🌱',
                label: 'Low Impact',
                color: 'var(--status-low)'
            };
        } else if (total < 15) {
            return {
                level: 'medium',
                emoji: '⚠️',
                label: 'Medium Impact',
                color: 'var(--status-medium)'
            };
        } else {
            return {
                level: 'high',
                emoji: '🔥',
                label: 'High Impact',
                color: 'var(--status-high)'
            };
        }
    },

    getAverageComparison(total) {
        const difference = total - AVERAGE_DAILY_FOOTPRINT;
        const percentage = ((difference / AVERAGE_DAILY_FOOTPRINT) * 100).toFixed(0);

        if (difference < 0) {
            return {
                text: `${Math.abs(percentage)}% below average`,
                isGood: true,
                percentage: Math.abs(percentage)
            };
        } else if (difference === 0) {
            return {
                text: 'Same as average',
                isGood: false,
                percentage: 0
            };
        } else {
            return {
                text: `${percentage}% above average`,
                isGood: false,
                percentage: percentage
            };
        }
    },

    getEmissionFactors() {
        return EMISSION_FACTORS;
    }
};

// ===========================
// 3. GAMIFICATION MODULE
// ===========================
const MOTIVATION_MESSAGES = [
    "Every small step counts! 💚",
    "You're making the planet smile! 🌍",
    "Keep up the green momentum! ✨",
    "Together we can reverse climate change! 🌟",
    "Your choices matter more than you think! 💪",
    "Be the change you want to see! 🌱",
    "Small actions, big impact! 🎯",
    "You're an eco-inspiration! 🌿",
    "The future thanks you! 🙏",
    "Green is the new awesome! 💚"
];

const gamification = {
    calculatePoints(totalFootprint) {
        if (totalFootprint < 5) return 100;
        if (totalFootprint < 10) return 50;
        if (totalFootprint < 15) return 20;
        return 10;
    },

    getBadge(totalPoints) {
        if (totalPoints >= 600) {
            return {
                icon: '🏆',
                name: 'Eco Warrior',
                description: 'You\'re a climate champion!'
            };
        }
        if (totalPoints >= 300) {
            return {
                icon: '🌳',
                name: 'Climate Ally',
                description: 'Making real impact!'
            };
        }
        if (totalPoints >= 100) {
            return {
                icon: '🌿',
                name: 'Eco Learner',
                description: 'On the right path!'
            };
        }
        return {
            icon: '🌱',
            name: 'Green Starter',
            description: 'Every journey begins here!'
        };
    },

    getMotivationMessage() {
        const index = Math.floor(Math.random() * MOTIVATION_MESSAGES.length);
        return MOTIVATION_MESSAGES[index];
    },

    getNextMilestone(currentPoints) {
        const milestones = [
            { points: 100, badge: 'Eco Learner' },
            { points: 300, badge: 'Climate Ally' },
            { points: 600, badge: 'Eco Warrior' }
        ];

        for (let milestone of milestones) {
            if (currentPoints < milestone.points) {
                return {
                    points: milestone.points,
                    remaining: milestone.points - currentPoints,
                    badge: milestone.badge
                };
            }
        }

        return null;
    },

    getAchievementMessage(points, badge) {
        if (points >= 100) {
            return `🎉 Amazing! You earned ${points} points! You're a ${badge.name}!`;
        } else if (points >= 50) {
            return `👏 Great job! You earned ${points} points!`;
        } else {
            return `✓ You earned ${points} points. Keep going!`;
        }
    }
};

// ===========================
// 4. CHARTS MODULE
// ===========================
let emissionsChart = null;

const charts = {
    createEmissionsChart(breakdown) {
        const ctx = document.getElementById('emissionsChart');
        if (!ctx) return;

        const data = {
            labels: ['Travel 🚗', 'Food 🍽️', 'Electricity ⚡'],
            datasets: [{
                label: 'CO₂ Emissions (kg)',
                data: [breakdown.travel, breakdown.food, breakdown.electricity],
                backgroundColor: [
                    'rgba(59, 130, 246, 0.8)',
                    'rgba(16, 185, 129, 0.8)',
                    'rgba(251, 191, 36, 0.8)'
                ],
                borderColor: [
                    'rgba(59, 130, 246, 1)',
                    'rgba(16, 185, 129, 1)',
                    'rgba(251, 191, 36, 1)'
                ],
                borderWidth: 2
            }]
        };

        const config = {
            type: 'bar',
            data: data,
            options: {
                responsive: true,
                maintainAspectRatio: true,
                plugins: {
                    legend: {
                        display: false
                    },
                    tooltip: {
                        backgroundColor: 'rgba(15, 23, 42, 0.9)',
                        titleColor: '#F1F5F9',
                        bodyColor: '#CBD5E1',
                        borderColor: 'rgba(16, 185, 129, 0.5)',
                        borderWidth: 1,
                        padding: 12,
                        displayColors: true,
                        callbacks: {
                            label: function (context) {
                                const value = context.parsed.y;
                                const total = breakdown.total;
                                const percentage = ((value / total) * 100).toFixed(1);
                                return `${value} kg CO₂ (${percentage}%)`;
                            }
                        }
                    }
                },
                scales: {
                    y: {
                        beginAtZero: true,
                        ticks: {
                            color: '#CBD5E1',
                            callback: function (value) {
                                return value + ' kg';
                            }
                        },
                        grid: {
                            color: 'rgba(255, 255, 255, 0.1)'
                        }
                    },
                    x: {
                        ticks: {
                            color: '#CBD5E1',
                            font: {
                                size: 14
                            }
                        },
                        grid: {
                            display: false
                        }
                    }
                }
            }
        };

        if (emissionsChart) {
            emissionsChart.destroy();
        }

        emissionsChart = new Chart(ctx, config);
    },

    destroyChart() {
        if (emissionsChart) {
            emissionsChart.destroy();
            emissionsChart = null;
        }
    }
};



// ===========================
// 7. MAIN APPLICATION
// ===========================
let currentUserData = null;
let currentBreakdown = null;

document.addEventListener('DOMContentLoaded', () => {
    initializeApp();
});

function initializeApp() {
    loadTheme();



    updateGamificationDisplay();
    setupEventListeners();
    loadSavedData();
}

function setupEventListeners() {
    document.getElementById('themeToggle')?.addEventListener('click', toggleTheme);
    document.getElementById('calculateBtn')?.addEventListener('click', handleCalculate);
    document.getElementById('shareBtn')?.addEventListener('click', showShareModal);
    document.getElementById('copyShareText')?.addEventListener('click', copyShareText);
    document.getElementById('closeShareModal')?.addEventListener('click', hideShareModal);

}

async function handleCalculate() {
    const userData = {
        travelType: document.getElementById('travelType').value,
        travelDistance: parseFloat(document.getElementById('travelDistance').value) || 0,
        foodType: document.getElementById('foodType').value,
        meals: parseInt(document.getElementById('meals').value) || 3,
        acHours: parseFloat(document.getElementById('acHours').value) || 0,
        fanHours: parseFloat(document.getElementById('fanHours').value) || 0,
        laptopHours: parseFloat(document.getElementById('laptopHours').value) || 0
    };

    const breakdown = calculator.getTotalFootprint(userData);
    const category = calculator.categorizeFootprint(breakdown.total);
    const comparison = calculator.getAverageComparison(breakdown.total);

    currentUserData = userData;
    currentBreakdown = breakdown;
    storage.saveUserData(userData);

    updateDashboard(breakdown, category, comparison);

    const earnedPoints = gamification.calculatePoints(breakdown.total);
    const totalPoints = storage.addPoints(earnedPoints);
    updateGamificationDisplay(earnedPoints);

    showSection('dashboard');
    showSection('gamification');
    showSection('shareSection');



    document.getElementById('dashboard')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
}

function updateDashboard(breakdown, category, comparison) {
    document.getElementById('totalFootprint').textContent = `${breakdown.total} kg`;

    const statusEl = document.getElementById('ecoStatus');
    statusEl.textContent = `${category.emoji} ${category.label}`;
    statusEl.className = `eco-status ${category.level}`;

    const comparisonEl = document.getElementById('comparison');
    comparisonEl.textContent = comparison.text;
    comparisonEl.style.color = comparison.isGood ? 'var(--primary-green)' : 'var(--accent-yellow)';

    document.getElementById('travelEmissions').textContent = `${breakdown.travel} kg`;
    document.getElementById('foodEmissions').textContent = `${breakdown.food} kg`;
    document.getElementById('electricityEmissions').textContent = `${breakdown.electricity} kg`;

    charts.createEmissionsChart(breakdown);
}

function updateGamificationDisplay(earnedPoints = null) {
    const totalPoints = storage.getPoints();
    const badge = gamification.getBadge(totalPoints);
    const motivation = gamification.getMotivationMessage();

    document.getElementById('ecoPoints').textContent = totalPoints;

    document.getElementById('currentBadge').innerHTML = `
        <div class="badge-icon">${badge.icon}</div>
        <div class="badge-name">${badge.name}</div>
    `;

    let motivationText = motivation;
    if (earnedPoints) {
        motivationText = `+${earnedPoints} points! ${motivation}`;
    }
    document.getElementById('dailyMotivation').textContent = motivationText;
}



function showShareModal() {
    if (!currentBreakdown) return;

    const shareText = generateShareText();
    document.getElementById('shareText').textContent = shareText;
    document.getElementById('shareModal').classList.remove('hidden');
}

function hideShareModal() {
    document.getElementById('shareModal').classList.add('hidden');
}

function generateShareText() {
    const { travel, food, electricity, total } = currentBreakdown;
    const category = calculator.categorizeFootprint(total);
    const badge = storage.getCurrentBadge();

    return `🌍 My Carbon Footprint Today:

🚗 Travel: ${travel} kg CO₂
🍽️ Food: ${food} kg CO₂
⚡ Electricity: ${electricity} kg CO₂

Total: ${total} kg CO₂ - ${category.label} ${category.emoji}

I'm on my way to becoming an ${badge.name}! 💚

Calculate yours and help save the planet!
#CarbonFootprint #ClimateAction #Sustainability`;
}

function copyShareText() {
    const shareText = document.getElementById('shareText').textContent;
    navigator.clipboard.writeText(shareText).then(() => {
        const feedback = document.getElementById('copyFeedback');
        feedback.classList.remove('hidden');
        setTimeout(() => {
            feedback.classList.add('hidden');
        }, 2000);
    });
}

function showSection(sectionId) {
    const section = document.getElementById(sectionId);
    if (section) section.classList.remove('hidden');
}

function hideSection(sectionId) {
    const section = document.getElementById(sectionId);
    if (section) section.classList.add('hidden');
}

function showNotification(message) {
    const notification = document.createElement('div');
    notification.textContent = message;
    notification.style.cssText = `
        position: fixed;
        top: 20px;
        right: 20px;
        background: var(--gradient-primary);
        color: white;
        padding: 1rem 1.5rem;
        border-radius: var(--radius-md);
        box-shadow: var(--shadow-lg);
        z-index: 2000;
        animation: fadeIn 0.3s ease;
    `;
    document.body.appendChild(notification);

    setTimeout(() => {
        notification.remove();
    }, 3000);
}

function loadSavedData() {
    const savedData = storage.loadUserData();
    if (savedData) {
        // Optionally pre-fill form
    }
}

function loadTheme() {
    const savedTheme = localStorage.getItem('theme');
    const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;

    const theme = savedTheme || (prefersDark ? 'dark' : 'light');

    if (theme === 'light') {
        document.body.classList.add('light-mode');
        updateThemeIcon('☀️');
    } else {
        document.body.classList.remove('light-mode');
        updateThemeIcon('🌙');
    }
}

function toggleTheme() {
    const body = document.body;
    const isLightMode = body.classList.contains('light-mode');

    if (isLightMode) {
        body.classList.remove('light-mode');
        localStorage.setItem('theme', 'dark');
        updateThemeIcon('🌙');
        showNotification('🌙 Dark mode activated');
    } else {
        body.classList.add('light-mode');
        localStorage.setItem('theme', 'light');
        updateThemeIcon('☀️');
        showNotification('☀️ Light mode activated');
    }
}

function updateThemeIcon(icon) {
    const themeIcon = document.querySelector('.theme-icon');
    if (themeIcon) {
        themeIcon.textContent = icon;
    }
}

// Export for debugging
window.app = {
    calculator,
    gamification,
    storage,

    toggleTheme
};

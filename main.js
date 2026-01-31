// main.js - Main application controller

import { storage } from './js/storage.js';
import { calculator } from './js/calculator.js';
import { gamification } from './js/gamification.js';
import { charts } from './js/charts.js';


// App State
let currentUserData = null;
let currentBreakdown = null;

// ===========================
// Initialization
// ===========================
document.addEventListener('DOMContentLoaded', () => {
    initializeApp();
});

function initializeApp() {
    // Load saved theme
    loadTheme();



    // Load existing points and badge
    updateGamificationDisplay();

    // Event Listeners
    setupEventListeners();

    // Load saved data if exists
    loadSavedData();
}



// ===========================
// Event Listeners
// ===========================
function setupEventListeners() {
    // Theme toggle
    document.getElementById('themeToggle')?.addEventListener('click', toggleTheme);



    // Calculate button
    document.getElementById('calculateBtn')?.addEventListener('click', handleCalculate);

    // Share button
    document.getElementById('shareBtn')?.addEventListener('click', showShareModal);
    document.getElementById('copyShareText')?.addEventListener('click', copyShareText);
    document.getElementById('closeShareModal')?.addEventListener('click', hideShareModal);


}



// ===========================
// Calculate Footprint
// ===========================
async function handleCalculate() {
    // Get user inputs
    const userData = {
        travelType: document.getElementById('travelType').value,
        travelDistance: parseFloat(document.getElementById('travelDistance').value) || 0,
        foodType: document.getElementById('foodType').value,
        meals: parseInt(document.getElementById('meals').value) || 3,
        acHours: parseFloat(document.getElementById('acHours').value) || 0,
        fanHours: parseFloat(document.getElementById('fanHours').value) || 0,
        laptopHours: parseFloat(document.getElementById('laptopHours').value) || 0
    };

    // Calculate emissions
    const breakdown = calculator.getTotalFootprint(userData);
    const category = calculator.categorizeFootprint(breakdown.total);
    const comparison = calculator.getAverageComparison(breakdown.total);

    // Store data
    currentUserData = userData;
    currentBreakdown = breakdown;
    storage.saveUserData(userData);

    // Update UI
    updateDashboard(breakdown, category, comparison);

    // Update gamification
    const earnedPoints = gamification.calculatePoints(breakdown.total);
    const totalPoints = storage.addPoints(earnedPoints);
    updateGamificationDisplay(earnedPoints);

    // Show sections
    showSection('dashboard');
    showSection('gamification');
    showSection('shareSection');



    // Scroll to results
    document.getElementById('dashboard')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
}

// ===========================
// Dashboard Update
// ===========================
function updateDashboard(breakdown, category, comparison) {
    // Total footprint
    document.getElementById('totalFootprint').textContent = `${breakdown.total} kg`;

    // Eco status
    const statusEl = document.getElementById('ecoStatus');
    statusEl.textContent = `${category.emoji} ${category.label}`;
    statusEl.className = `eco-status ${category.level}`;

    // Comparison
    const comparisonEl = document.getElementById('comparison');
    comparisonEl.textContent = comparison.text;
    comparisonEl.style.color = comparison.isGood ? 'var(--primary-green)' : 'var(--accent-yellow)';

    // Breakdown values
    document.getElementById('travelEmissions').textContent = `${breakdown.travel} kg`;
    document.getElementById('foodEmissions').textContent = `${breakdown.food} kg`;
    document.getElementById('electricityEmissions').textContent = `${breakdown.electricity} kg`;

    // Create chart
    charts.createEmissionsChart(breakdown);
}

// ===========================
// Gamification Update
// ===========================
function updateGamificationDisplay(earnedPoints = null) {
    const totalPoints = storage.getPoints();
    const badge = gamification.getBadge(totalPoints);
    const motivation = gamification.getMotivationMessage();

    // Update points
    document.getElementById('ecoPoints').textContent = totalPoints;

    // Update badge
    document.getElementById('currentBadge').innerHTML = `
        <div class="badge-icon">${badge.icon}</div>
        <div class="badge-name">${badge.name}</div>
    `;

    // Update motivation
    let motivationText = motivation;
    if (earnedPoints) {
        motivationText = `+${earnedPoints} points! ${motivation}`;
    }
    document.getElementById('dailyMotivation').textContent = motivationText;
}



// ===========================
// Share Feature
// ===========================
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

// ===========================
// Utility Functions
// ===========================
function showSection(sectionId) {
    const section = document.getElementById(sectionId);
    if (section) section.classList.remove('hidden');
}

function hideSection(sectionId) {
    const section = document.getElementById(sectionId);
    if (section) section.classList.add('hidden');
}

function showNotification(message) {
    // Simple notification (can be enhanced)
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
        // Optionally pre-fill form with saved data
        // For demo, we'll just show they can calculate again
    }
}

// ===========================
// Theme Toggle
// ===========================
function loadTheme() {
    const savedTheme = localStorage.getItem('theme');
    const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;

    // Use saved theme, or default to dark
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
        // Switch to dark mode
        body.classList.remove('light-mode');
        localStorage.setItem('theme', 'dark');
        updateThemeIcon('🌙');
        showNotification('🌙 Dark mode activated');
    } else {
        // Switch to light mode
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

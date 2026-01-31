// gamification.js - Points, badges, and motivation system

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

export const gamification = {
    /**
     * Calculate points based on footprint
     * @param {number} totalFootprint - Total CO2 in kg
     * @returns {number} Points earned
     */
    calculatePoints(totalFootprint) {
        if (totalFootprint < 5) return 100;
        if (totalFootprint < 10) return 50;
        if (totalFootprint < 15) return 20;
        return 10;
    },

    /**
     * Get badge based on total points
     * @param {number} totalPoints - Accumulated points
     * @returns {object} Badge info
     */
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

    /**
     * Get random motivation message
     * @returns {string} Motivation message
     */
    getMotivationMessage() {
        const index = Math.floor(Math.random() * MOTIVATION_MESSAGES.length);
        return MOTIVATION_MESSAGES[index];
    },

    /**
     * Get next badge milestone
     * @param {number} currentPoints - Current total points
     * @returns {object} Next milestone info
     */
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

        return null; // Already at max level
    },

    /**
     * Generate achievement message
     * @param {number} points - Points earned
     * @param {object} badge - Current badge
     * @returns {string} Achievement message
     */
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

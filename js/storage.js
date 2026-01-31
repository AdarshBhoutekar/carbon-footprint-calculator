// storage.js - LocalStorage utilities

export const storage = {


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

// charts.js - Visualization using Chart.js

let emissionsChart = null;

export const charts = {
    /**
     * Create or update emissions breakdown chart
     * @param {object} breakdown - Emissions breakdown {travel, food, electricity}
     */
    createEmissionsChart(breakdown) {
        const ctx = document.getElementById('emissionsChart');
        if (!ctx) return;

        const data = {
            labels: ['Travel 🚗', 'Food 🍽️', 'Electricity ⚡'],
            datasets: [{
                label: 'CO₂ Emissions (kg)',
                data: [breakdown.travel, breakdown.food, breakdown.electricity],
                backgroundColor: [
                    'rgba(59, 130, 246, 0.8)',   // Blue for travel
                    'rgba(16, 185, 129, 0.8)',   // Green for food
                    'rgba(251, 191, 36, 0.8)'    // Yellow for electricity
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

        // Destroy existing chart if it exists
        if (emissionsChart) {
            emissionsChart.destroy();
        }

        // Create new chart
        emissionsChart = new Chart(ctx, config);
    },

    /**
     * Destroy the chart (cleanup)
     */
    destroyChart() {
        if (emissionsChart) {
            emissionsChart.destroy();
            emissionsChart = null;
        }
    }
};

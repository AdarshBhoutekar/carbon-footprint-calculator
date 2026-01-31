// calculator.js - Carbon emission calculations

// Emission factors (kg CO2 per unit)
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

export const calculator = {
    /**
     * Calculate travel emissions
     * @param {string} type - Transport type (bike, car, bus, train)
     * @param {number} distance - Distance in km
     * @returns {number} CO2 emissions in kg
     */
    calculateTravel(type, distance) {
        const factor = EMISSION_FACTORS.travel[type] || 0;
        return factor * distance;
    },

    /**
     * Calculate food emissions
     * @param {string} type - Diet type (vegan, vegetarian, nonveg)
     * @param {number} meals - Number of meals per day
     * @returns {number} CO2 emissions in kg
     */
    calculateFood(type, meals) {
        const dailyFactor = EMISSION_FACTORS.food[type] || 0;
        // Scale by meals (assuming 3 meals is the base)
        return (dailyFactor / 3) * meals;
    },

    /**
     * Calculate electricity emissions
     * @param {object} usage - Usage hours {ac, fan, laptop}
     * @returns {number} CO2 emissions in kg
     */
    calculateElectricity(usage) {
        const { ac = 0, fan = 0, laptop = 0 } = usage;

        const totalKwh =
            (ac * EMISSION_FACTORS.electricity.ac) +
            (fan * EMISSION_FACTORS.electricity.fan) +
            (laptop * EMISSION_FACTORS.electricity.laptop);

        return totalKwh * EMISSION_FACTORS.electricity.perKwh;
    },

    /**
     * Calculate total footprint and breakdown
     * @param {object} inputs - All user inputs
     * @returns {object} Breakdown and total
     */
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

    /**
     * Categorize footprint level
     * @param {number} total - Total CO2 in kg
     * @returns {object} Category info
     */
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

    /**
     * Compare to average person
     * @param {number} total - Total CO2 in kg
     * @returns {object} Comparison data
     */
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

    /**
     * Get emission factors for display
     */
    getEmissionFactors() {
        return EMISSION_FACTORS;
    }
};

/**
 * AMC8 Practice Platform - Statistics Module
 * Handles statistics calculation and display
 */

const Stats = {
    /**
     * Calculate accuracy percentage
     * @param {number} correct - Number of correct answers
     * @param {number} total - Total number of attempts
     * @returns {number} Accuracy percentage (0-100)
     */
    calculateAccuracy(correct, total) {
        if (total === 0) return 0;
        return Math.round((correct / total) * 100);
    },

    /**
     * Calculate exam grade based on AMC8 scoring
     * @param {number} score - Number of correct answers
     * @param {number} total - Total number of questions (usually 25)
     * @returns {object} Grade information
     */
    calculateGrade(score, total = 25) {
        const percentage = this.calculateAccuracy(score, total);
        let grade, message, color;

        if (percentage >= 92) {
            grade = 'A+';
            message = 'Outstanding! Top performer!';
            color = 'success';
        } else if (percentage >= 84) {
            grade = 'A';
            message = 'Excellent work!';
            color = 'success';
        } else if (percentage >= 76) {
            grade = 'B';
            message = 'Great job! Keep it up!';
            color = 'success';
        } else if (percentage >= 68) {
            grade = 'C';
            message = 'Good effort! Room to improve.';
            color = 'warning';
        } else if (percentage >= 60) {
            grade = 'D';
            message = 'Keep practicing!';
            color = 'warning';
        } else {
            grade = 'F';
            message = 'Don\'t give up! Practice more.';
            color = 'error';
        }

        return { grade, message, color, percentage, score, total };
    },

    /**
     * Get difficulty distribution from problems
     * @param {Array} problems - Array of problem objects
     * @returns {object} Distribution by difficulty
     */
    getDifficultyDistribution(problems) {
        const distribution = { 1: 0, 2: 0, 3: 0 };
        problems.forEach(p => {
            if (p.difficulty && distribution.hasOwnProperty(p.difficulty)) {
                distribution[p.difficulty]++;
            }
        });
        return distribution;
    },

    /**
     * Get topic distribution from problems
     * @param {Array} problems - Array of problem objects
     * @returns {object} Count by topic
     */
    getTopicDistribution(problems) {
        const distribution = {};
        problems.forEach(p => {
            if (p.topics && Array.isArray(p.topics)) {
                p.topics.forEach(topic => {
                    distribution[topic] = (distribution[topic] || 0) + 1;
                });
            }
        });
        return distribution;
    },

    /**
     * Calculate trend from exam history
     * @param {Array} examHistory - Array of exam results
     * @returns {object} Trend information
     */
    calculateTrend(examHistory) {
        if (examHistory.length < 2) {
            return { trend: 'neutral', change: 0, message: 'Not enough data' };
        }

        const recent = examHistory.slice(-5); // Last 5 exams
        const firstHalf = recent.slice(0, Math.floor(recent.length / 2));
        const secondHalf = recent.slice(Math.floor(recent.length / 2));

        const firstAvg = firstHalf.reduce((sum, e) => sum + e.percentage, 0) / firstHalf.length;
        const secondAvg = secondHalf.reduce((sum, e) => sum + e.percentage, 0) / secondHalf.length;

        const change = Math.round(secondAvg - firstAvg);

        if (change > 5) {
            return { trend: 'up', change, message: `Improving! +${change}%` };
        } else if (change < -5) {
            return { trend: 'down', change, message: `Declining ${change}%` };
        }
        return { trend: 'neutral', change, message: 'Stable performance' };
    },

    /**
     * Get problems that need more practice
     * @param {Array} problems - All problems
     * @param {Array} wrongIds - IDs of wrong problems
     * @returns {Array} Problems sorted by priority
     */
    getProblemsToReview(problems, wrongIds) {
        return problems
            .filter(p => wrongIds.includes(p.id))
            .sort((a, b) => {
                // Prioritize higher difficulty
                return (b.difficulty || 1) - (a.difficulty || 1);
            });
    },

    /**
     * Get weak topics based on wrong answers
     * @param {Array} problems - All problems
     * @param {Array} wrongIds - IDs of wrong problems
     * @returns {Array} Topics sorted by weakness
     */
    getWeakTopics(problems, wrongIds) {
        const wrongProblems = problems.filter(p => wrongIds.includes(p.id));
        const topicCounts = this.getTopicDistribution(wrongProblems);

        return Object.entries(topicCounts)
            .sort((a, b) => b[1] - a[1])
            .map(([topic, count]) => ({ topic, count }));
    },

    /**
     * Format a date for display
     * @param {string} dateString - ISO date string
     * @returns {string} Formatted date
     */
    formatDate(dateString) {
        const date = new Date(dateString);
        return date.toLocaleDateString('zh-CN', {
            year: 'numeric',
            month: 'short',
            day: 'numeric'
        });
    },

    /**
     * Get relative time description
     * @param {string} dateString - ISO date string
     * @returns {string} Relative time (e.g., "2 days ago")
     */
    getRelativeTime(dateString) {
        const date = new Date(dateString);
        const now = new Date();
        const diffMs = now - date;
        const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24));

        if (diffDays === 0) {
            const diffHours = Math.floor(diffMs / (1000 * 60 * 60));
            if (diffHours === 0) {
                return '刚刚';
            }
            return `${diffHours}小时前`;
        } else if (diffDays === 1) {
            return '昨天';
        } else if (diffDays < 7) {
            return `${diffDays}天前`;
        } else if (diffDays < 30) {
            return `${Math.floor(diffDays / 7)}周前`;
        } else {
            return this.formatDate(dateString);
        }
    }
};

// Export for use in other modules
if (typeof module !== 'undefined' && module.exports) {
    module.exports = Stats;
}

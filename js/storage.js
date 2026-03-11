/**
 * AMC8 Practice Platform - LocalStorage Data Management
 * Handles all data persistence for the application
 */

const Storage = {
    // Storage keys
    KEYS: {
        COMPLETED: 'amc8_completedProblems',
        CORRECT: 'amc8_correctProblems',
        WRONG: 'amc8_wrongProblems',
        EXAM_HISTORY: 'amc8_examHistory',
        STREAK: 'amc8_streakDays',
        LAST_PRACTICE: 'amc8_lastPracticeDate',
        BOOKMARKS: 'amc8_bookmarks',
        MASTERED: 'amc8_masteredProblems'
    },

    /**
     * Get data from localStorage
     */
    get(key, defaultValue = null) {
        try {
            const data = localStorage.getItem(key);
            return data ? JSON.parse(data) : defaultValue;
        } catch (e) {
            console.error('Error reading from localStorage:', e);
            return defaultValue;
        }
    },

    /**
     * Save data to localStorage
     */
    set(key, value) {
        try {
            localStorage.setItem(key, JSON.stringify(value));
            return true;
        } catch (e) {
            console.error('Error writing to localStorage:', e);
            return false;
        }
    },

    /**
     * Get all completed problem IDs
     */
    getCompletedProblems() {
        return this.get(this.KEYS.COMPLETED, []);
    },

    /**
     * Get all correct problem IDs
     */
    getCorrectProblems() {
        return this.get(this.KEYS.CORRECT, []);
    },

    /**
     * Get all wrong problem IDs
     */
    getWrongProblems() {
        return this.get(this.KEYS.WRONG, []);
    },

    /**
     * Get mastered problem IDs (removed from wrong list)
     */
    getMasteredProblems() {
        return this.get(this.KEYS.MASTERED, []);
    },

    /**
     * Get active wrong problems (excluding mastered)
     */
    getActiveWrongProblems() {
        const wrong = this.getWrongProblems();
        const mastered = this.getMasteredProblems();
        return wrong.filter(id => !mastered.includes(id));
    },

    /**
     * Record a problem attempt
     */
    recordAttempt(problemId, isCorrect) {
        const completed = this.getCompletedProblems();
        const correct = this.getCorrectProblems();
        const wrong = this.getWrongProblems();

        // Add to completed if not already there
        if (!completed.includes(problemId)) {
            completed.push(problemId);
            this.set(this.KEYS.COMPLETED, completed);
        }

        if (isCorrect) {
            // Add to correct if not already there
            if (!correct.includes(problemId)) {
                correct.push(problemId);
                this.set(this.KEYS.CORRECT, correct);
            }
        } else {
            // Add to wrong if not already there
            if (!wrong.includes(problemId)) {
                wrong.push(problemId);
                this.set(this.KEYS.WRONG, wrong);
            }
        }

        // Update streak
        this.updateStreak();
    },

    /**
     * Mark a problem as mastered
     */
    markAsMastered(problemId) {
        const mastered = this.getMasteredProblems();
        if (!mastered.includes(problemId)) {
            mastered.push(problemId);
            this.set(this.KEYS.MASTERED, mastered);
        }
    },

    /**
     * Remove a problem from mastered list
     */
    unmarkMastered(problemId) {
        let mastered = this.getMasteredProblems();
        mastered = mastered.filter(id => id !== problemId);
        this.set(this.KEYS.MASTERED, mastered);
    },

    /**
     * Get bookmarked problems
     */
    getBookmarks() {
        return this.get(this.KEYS.BOOKMARKS, []);
    },

    /**
     * Toggle bookmark for a problem
     */
    toggleBookmark(problemId) {
        let bookmarks = this.getBookmarks();
        if (bookmarks.includes(problemId)) {
            bookmarks = bookmarks.filter(id => id !== problemId);
        } else {
            bookmarks.push(problemId);
        }
        this.set(this.KEYS.BOOKMARKS, bookmarks);
        return bookmarks.includes(problemId);
    },

    /**
     * Check if a problem is bookmarked
     */
    isBookmarked(problemId) {
        return this.getBookmarks().includes(problemId);
    },

    /**
     * Get exam history
     */
    getExamHistory() {
        return this.get(this.KEYS.EXAM_HISTORY, []);
    },

    /**
     * Save exam result
     */
    saveExamResult(score, total, answers) {
        const history = this.getExamHistory();
        const result = {
            date: new Date().toISOString(),
            score: score,
            total: total,
            answers: answers,
            percentage: Math.round((score / total) * 100)
        };
        history.push(result);
        this.set(this.KEYS.EXAM_HISTORY, history);
        return result;
    },

    /**
     * Get current streak
     */
    getStreak() {
        return this.get(this.KEYS.STREAK, 0);
    },

    /**
     * Get last practice date
     */
    getLastPracticeDate() {
        return this.get(this.KEYS.LAST_PRACTICE, null);
    },

    /**
     * Update streak based on practice
     */
    updateStreak() {
        const today = new Date().toISOString().split('T')[0];
        const lastPractice = this.getLastPracticeDate();
        let streak = this.getStreak();

        if (lastPractice === today) {
            // Already practiced today, no change
            return streak;
        }

        if (lastPractice) {
            const lastDate = new Date(lastPractice);
            const todayDate = new Date(today);
            const diffDays = Math.floor((todayDate - lastDate) / (1000 * 60 * 60 * 24));

            if (diffDays === 1) {
                // Consecutive day
                streak++;
            } else if (diffDays > 1) {
                // Streak broken
                streak = 1;
            }
        } else {
            // First practice ever
            streak = 1;
        }

        this.set(this.KEYS.STREAK, streak);
        this.set(this.KEYS.LAST_PRACTICE, today);
        return streak;
    },

    /**
     * Get statistics summary
     */
    getStats() {
        const completed = this.getCompletedProblems();
        const correct = this.getCorrectProblems();
        const wrong = this.getActiveWrongProblems();
        const examHistory = this.getExamHistory();
        const streak = this.getStreak();

        const accuracy = completed.length > 0
            ? Math.round((correct.length / completed.length) * 100)
            : 0;

        const avgExamScore = examHistory.length > 0
            ? Math.round(examHistory.reduce((sum, e) => sum + e.percentage, 0) / examHistory.length)
            : 0;

        return {
            totalCompleted: completed.length,
            totalCorrect: correct.length,
            totalWrong: wrong.length,
            accuracy: accuracy,
            streak: streak,
            examsTaken: examHistory.length,
            avgExamScore: avgExamScore,
            lastExam: examHistory.length > 0 ? examHistory[examHistory.length - 1] : null
        };
    },

    /**
     * Clear all data (for testing/reset)
     */
    clearAll() {
        Object.values(this.KEYS).forEach(key => {
            localStorage.removeItem(key);
        });
    }
};

// Export for use in other modules
if (typeof module !== 'undefined' && module.exports) {
    module.exports = Storage;
}

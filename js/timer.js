/**
 * AMC8 Practice Platform - Timer Module
 * Handles countdown timer functionality for exams
 */

const Timer = {
    intervalId: null,
    remainingSeconds: 0,
    onTick: null,
    onComplete: null,
    isPaused: false,

    /**
     * Start a countdown timer
     * @param {number} minutes - Duration in minutes
     * @param {function} onTick - Callback for each tick (receives formatted time and seconds)
     * @param {function} onComplete - Callback when timer reaches zero
     */
    start(minutes, onTick, onComplete) {
        this.stop(); // Clear any existing timer

        this.remainingSeconds = minutes * 60;
        this.onTick = onTick;
        this.onComplete = onComplete;
        this.isPaused = false;

        // Initial tick
        if (this.onTick) {
            this.onTick(this.formatTime(this.remainingSeconds), this.remainingSeconds);
        }

        this.intervalId = setInterval(() => {
            if (!this.isPaused) {
                this.remainingSeconds--;

                if (this.onTick) {
                    this.onTick(this.formatTime(this.remainingSeconds), this.remainingSeconds);
                }

                if (this.remainingSeconds <= 0) {
                    this.stop();
                    if (this.onComplete) {
                        this.onComplete();
                    }
                }
            }
        }, 1000);
    },

    /**
     * Stop the timer
     */
    stop() {
        if (this.intervalId) {
            clearInterval(this.intervalId);
            this.intervalId = null;
        }
    },

    /**
     * Pause the timer
     */
    pause() {
        this.isPaused = true;
    },

    /**
     * Resume the timer
     */
    resume() {
        this.isPaused = false;
    },

    /**
     * Toggle pause state
     */
    togglePause() {
        this.isPaused = !this.isPaused;
        return this.isPaused;
    },

    /**
     * Get remaining time in seconds
     */
    getRemaining() {
        return this.remainingSeconds;
    },

    /**
     * Format seconds into MM:SS string
     * @param {number} totalSeconds - Total seconds to format
     * @returns {string} Formatted time string
     */
    formatTime(totalSeconds) {
        const minutes = Math.floor(totalSeconds / 60);
        const seconds = totalSeconds % 60;
        return `${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;
    },

    /**
     * Get timer status class based on remaining time
     * @param {number} seconds - Remaining seconds
     * @returns {string} CSS class name
     */
    getStatusClass(seconds) {
        if (seconds <= 60) {
            return 'danger';  // Less than 1 minute
        } else if (seconds <= 300) {
            return 'warning'; // Less than 5 minutes
        }
        return '';
    },

    /**
     * Check if timer is running
     */
    isRunning() {
        return this.intervalId !== null && !this.isPaused;
    }
};

// Export for use in other modules
if (typeof module !== 'undefined' && module.exports) {
    module.exports = Timer;
}

/**
 * AMC8 Practice Platform - Main Application Logic
 * Handles question loading, navigation, and UI interactions
 */

const App = {
    questions: [],
    currentQuestion: null,
    currentIndex: 0,
    filteredQuestions: [],
    selectedYear: null,
    selectedAnswer: null,
    isAnswerSubmitted: false,

    /**
     * Initialize the application
     */
    async init() {
        await this.loadQuestions();
        this.setupEventListeners();
    },

    /**
     * Load questions from JSON file
     */
    async loadQuestions() {
        try {
            const response = await fetch('data/questions.json');
            const data = await response.json();
            this.questions = data.questions;
            return this.questions;
        } catch (error) {
            console.error('Error loading questions:', error);
            return [];
        }
    },

    /**
     * Get available years from questions
     */
    getAvailableYears() {
        const years = [...new Set(this.questions.map(q => q.year))];
        return years.sort((a, b) => b - a);
    },

    /**
     * Filter questions by year
     */
    filterByYear(year) {
        this.selectedYear = year;
        this.filteredQuestions = year
            ? this.questions.filter(q => q.year === year)
            : [...this.questions];
        this.currentIndex = 0;
        return this.filteredQuestions;
    },

    /**
     * Get questions for a specific year
     */
    getQuestionsByYear(year) {
        return this.questions.filter(q => q.year === year);
    },

    /**
     * Get a question by ID
     */
    getQuestionById(id) {
        return this.questions.find(q => q.id === id);
    },

    /**
     * Get current question
     */
    getCurrentQuestion() {
        return this.filteredQuestions[this.currentIndex] || null;
    },

    /**
     * Navigate to next question
     */
    nextQuestion() {
        if (this.currentIndex < this.filteredQuestions.length - 1) {
            this.currentIndex++;
            this.resetAnswerState();
            return this.getCurrentQuestion();
        }
        return null;
    },

    /**
     * Navigate to previous question
     */
    prevQuestion() {
        if (this.currentIndex > 0) {
            this.currentIndex--;
            this.resetAnswerState();
            return this.getCurrentQuestion();
        }
        return null;
    },

    /**
     * Go to specific question index
     */
    goToQuestion(index) {
        if (index >= 0 && index < this.filteredQuestions.length) {
            this.currentIndex = index;
            this.resetAnswerState();
            return this.getCurrentQuestion();
        }
        return null;
    },

    /**
     * Reset answer state for new question
     */
    resetAnswerState() {
        this.selectedAnswer = null;
        this.isAnswerSubmitted = false;
    },

    /**
     * Select an answer
     */
    selectAnswer(answer) {
        if (!this.isAnswerSubmitted) {
            this.selectedAnswer = answer;
        }
    },

    /**
     * Submit answer and record result
     */
    submitAnswer() {
        if (!this.selectedAnswer || this.isAnswerSubmitted) {
            return null;
        }

        const question = this.getCurrentQuestion();
        const isCorrect = this.selectedAnswer === question.answer;

        // Record the attempt
        Storage.recordAttempt(question.id, isCorrect);

        this.isAnswerSubmitted = true;

        return {
            isCorrect,
            correctAnswer: question.answer,
            selectedAnswer: this.selectedAnswer,
            solution: question.solution
        };
    },

    /**
     * Get random questions for exam
     */
    getRandomQuestions(count = 25) {
        const shuffled = [...this.questions].sort(() => Math.random() - 0.5);
        return shuffled.slice(0, Math.min(count, shuffled.length));
    },

    /**
     * Get questions by IDs
     */
    getQuestionsByIds(ids) {
        return ids.map(id => this.getQuestionById(id)).filter(q => q);
    },

    /**
     * Setup event listeners (to be called from page-specific code)
     */
    setupEventListeners() {
        // This can be overridden by page-specific code
    },

    /**
     * Render a question to HTML
     */
    renderQuestion(question, container) {
        if (!question || !container) return;

        const difficultyLabels = {
            1: '简单',
            2: '中等',
            3: '困难'
        };

        const isBookmarked = Storage.isBookmarked(question.id);

        container.innerHTML = `
            <div class="question-header">
                <div class="question-info">
                    <span class="question-badge">${question.year} #${question.number}</span>
                    <span class="difficulty-badge difficulty-${question.difficulty}">
                        ${difficultyLabels[question.difficulty] || '未知'}
                    </span>
                </div>
                <button class="btn btn-outline bookmark-btn" data-id="${question.id}">
                    ${isBookmarked ? '★ 已收藏' : '☆ 收藏'}
                </button>
            </div>
            <div class="question-text">${question.problem}</div>
            <div class="choices-list">
                ${question.choices.map((choice, index) => {
                    const letter = String.fromCharCode(65 + index);
                    return `
                        <label class="choice-item" data-answer="${letter}">
                            <input type="radio" name="answer" value="${letter}">
                            <span class="choice-letter">${letter}</span>
                            <span class="choice-text">${choice.substring(3)}</span>
                        </label>
                    `;
                }).join('')}
            </div>
            <div class="solution-box" id="solution-box">
                <div class="solution-header">📖 解析</div>
                <div class="solution-content">${question.solution}</div>
            </div>
        `;

        // Setup choice selection
        const choices = container.querySelectorAll('.choice-item');
        choices.forEach(choice => {
            choice.addEventListener('click', () => {
                if (!this.isAnswerSubmitted) {
                    choices.forEach(c => c.classList.remove('selected'));
                    choice.classList.add('selected');
                    this.selectAnswer(choice.dataset.answer);
                }
            });
        });

        // Setup bookmark button
        const bookmarkBtn = container.querySelector('.bookmark-btn');
        if (bookmarkBtn) {
            bookmarkBtn.addEventListener('click', () => {
                const isNowBookmarked = Storage.toggleBookmark(question.id);
                bookmarkBtn.textContent = isNowBookmarked ? '★ 已收藏' : '☆ 收藏';
            });
        }
    },

    /**
     * Show answer result
     */
    showResult(container, result) {
        const choices = container.querySelectorAll('.choice-item');
        choices.forEach(choice => {
            const answer = choice.dataset.answer;
            if (answer === result.correctAnswer) {
                choice.classList.add('correct');
            } else if (answer === result.selectedAnswer && !result.isCorrect) {
                choice.classList.add('wrong');
            }
        });

        const solutionBox = container.querySelector('#solution-box');
        if (solutionBox) {
            solutionBox.classList.add('show');
        }
    }
};

// Export for use in other modules
if (typeof module !== 'undefined' && module.exports) {
    module.exports = App;
}

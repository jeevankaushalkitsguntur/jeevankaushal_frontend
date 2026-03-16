const API_BASE_URL = "https://jeevankaushal-backend.onrender.com/api/v1";

/**
 * Utility: Unified Header Generator
 * Uses 'jwt_token' key as established in login.js
 */
const getHeaders = () => ({
    'Content-Type': 'application/json',
    'Authorization': `Bearer ${localStorage.getItem('jwt_token')}`
});

document.addEventListener('DOMContentLoaded', () => {
    updateStreakUI();
    loadDailyQuestion();
});

/**
 * Updates the streak display using local storage data
 */
function updateStreakUI() {
    const userData = JSON.parse(localStorage.getItem('user_data'));
    const streakEl = document.getElementById('current-streak-val');
    if (userData && streakEl) {
        streakEl.innerText = `${userData.currentStreak || 0} Days`;
    }
}

/**
 * Fetches the daily question from the backend
 */
async function loadDailyQuestion() {
    const loadingEl = document.getElementById('quiz-loading');
    const contentEl = document.getElementById('quiz-content');
    const questionEl = document.getElementById('question-text');

    try {
        const response = await fetch(`${API_BASE_URL}/quiz/daily`, {
            method: 'GET',
            headers: getHeaders()
        });

        if (response.ok) {
            const question = await response.json();
            questionEl.innerText = question.questionText;
            renderOptions(question);
            
            loadingEl.classList.add('hidden');
            contentEl.classList.remove('hidden');
        } else {
            throw new Error('Unauthorized or no question found');
        }
    } catch (error) {
        console.error('Quiz Load Failed:', error);
        questionEl.innerText = "Please login to access the daily challenge.";
        loadingEl.innerHTML = '<i class="fas fa-exclamation-circle text-red-400 text-4xl mb-4"></i>';
    }
}

/**
 * Renders the multiple-choice buttons
 */
function renderOptions(question) {
    const container = document.getElementById('options-container');
    container.innerHTML = '';

    question.options.forEach((option, index) => {
        const btn = document.createElement('button');
        btn.className = "option-btn w-full p-5 text-left border-2 border-slate-200 rounded-2xl font-semibold text-slate-700 hover:border-indigo-500 hover:bg-indigo-50 transition-all bg-white";
        btn.innerText = option;
        btn.onclick = () => handleAnswer(index, question.correctOptionIndex);
        container.appendChild(btn);
    });
}

/**
 * Handles answer selection and streak synchronization
 */
async function handleAnswer(selectedIndex, correctIndex) {
    const feedback = document.getElementById('feedback');
    const buttons = document.querySelectorAll('.option-btn');
    
    buttons.forEach(btn => btn.disabled = true);

    if (selectedIndex === correctIndex) {
        feedback.innerText = "🎉 Correct! Syncing your streak...";
        feedback.className = "mt-8 text-center font-bold text-lg text-green-600 animate-bounce";
        await syncStreakWithBackend();
    } else {
        feedback.innerText = "❌ Not quite. Better luck tomorrow!";
        feedback.className = "mt-8 text-center font-bold text-lg text-red-500";
    }
}

/**
 * Calls DataController to increment the user streak
 */
async function syncStreakWithBackend() {
    const userData = JSON.parse(localStorage.getItem('user_data'));
    if (!userData) return;

    try {
        const response = await fetch(`${API_BASE_URL}/course/update-streak`, {
            method: 'POST',
            headers: getHeaders(),
            body: JSON.stringify({ loginIdentifier: userData.loginIdentifier })
        });

        if (response.ok) {
            const updatedUser = await response.json();
            // Update storage and UI with fresh data
            localStorage.setItem('user_data', JSON.stringify(updatedUser));
            updateStreakUI();
            console.log("Streak updated to:", updatedUser.currentStreak);
        }
    } catch (err) {
        console.error("Streak sync failed:", err);
    }
}
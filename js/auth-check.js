const API_BASE_URL = "https://jeevankaushal-backend.onrender.com/api/v1";

// 1. Security Guard
(function checkAuth() {
    const token = localStorage.getItem('jwt_token');
    const isLoginPage = window.location.pathname.includes('login.html');

    if (!token && !isLoginPage) {
        window.location.href = 'login.html';
    }
})();

// 2. Progress Sync with Paywall Handling
async function syncProgress(percentage) {
    const token = localStorage.getItem('jwt_token');
    const user = JSON.parse(localStorage.getItem('user_data'));

    try {
        const response = await fetch(`${API_BASE_URL}/course/update-progress`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${token}`
            },
            body: JSON.stringify({
                loginIdentifier: user.loginIdentifier,
                percentage: percentage
            })
        });

        const updatedUser = await response.json();
        
        // CHECK PAYWALL: If the server returned < 10% when we sent more
        if (updatedUser.courseCompletionPercentage < percentage && percentage > 10) {
            alert("Premium Required: Your progress is saved at 10%. Subscribe to unlock the full course!");
        }

        localStorage.setItem('user_data', JSON.stringify(updatedUser));
    } catch (error) {
        console.error("Sync Error:", error);
    }
}
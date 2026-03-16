const API_BASE_URL = "https://jeevankaushal-backend.onrender.com/api/v1";

// Utility to get Auth Headers
const getHeaders = () => ({
    'Content-Type': 'application/json',
    'Authorization': `Bearer ${localStorage.getItem('token')}`
});

// 1. Registration Logic
async function registerUser(userData) {
    try {
        // Backend forces rollNo to UpperCase
        const payload = { ...userData, rollNo: userData.rollNo.toUpperCase() };
        const response = await fetch(`${API_BASE_URL}/register`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(payload)
        });
        const data = await response.json();
        if (response.ok) {
            alert("Registration Successful!");
            window.location.href = "index.html";
        } else {
            alert(data.error || "Registration Failed");
        }
    } catch (err) {
        console.error(err);
    }
}

// 2. Login Logic
async function loginUser(loginIdentifier, password) {
    try {
        const response = await fetch(`${API_BASE_URL}/login`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ 
                loginIdentifier: loginIdentifier.toUpperCase(), // Match backend normalization
                password: password 
            })
        });
        const data = await response.json();
        if (response.ok) {
            localStorage.setItem('token', data.token); // Store JWT
            localStorage.setItem('rollNo', data.user.loginIdentifier);
            localStorage.setItem('userData', JSON.stringify(data.user));
            window.location.href = "dashboad.html";
        } else {
            alert("Invalid Credentials");
        }
    } catch (err) {
        console.error(err);
    }
}

// 3. OTP Logic - Fixed endpoint to /otp/send
async function sendOTP() {
    const email = document.getElementById('email').value;
    const loginIdentifier = document.getElementById('rollNo').value.toUpperCase();

    try {
        const response = await fetch(`${API_BASE_URL}/otp/send`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ email, loginIdentifier })
        });
        const data = await response.json();
        alert(data.message || data.error);
    } catch (err) {
        console.error(err);
    }
}

// 4. Progress Tracking - Fixed payload key to loginIdentifier
async function updateCourseProgress(percentage) {
    try {
        const response = await fetch(`${API_BASE_URL}/course/update-progress`, {
            method: 'POST',
            headers: getHeaders(),
            body: JSON.stringify({
                loginIdentifier: localStorage.getItem('rollNo'),
                percentage: percentage
            })
        });
        const data = await response.json();
        console.log("Progress updated:", data.courseCompletionPercentage);
    } catch (err) {
        console.error("Sync failed:", err);
    }
}

// 5. Daily Quiz - Fixed endpoint to /quiz/daily
async function fetchDailyQuiz() {
    try {
        const response = await fetch(`${API_BASE_URL}/quiz/daily`, {
            headers: getHeaders()
        });
        if (response.ok) {
            const question = await response.json();
            renderQuiz(question);
        }
    } catch (err) {
        console.error("Quiz load error:", err);
    }
}

// 6. Certificate Download
async function downloadCertificate() {

    const token = localStorage.getItem("jwt_token");
    const userData = JSON.parse(localStorage.getItem("user_data"));
    const rollNo = userData.loginIdentifier;

    if (!token) {
        alert("Session expired. Please login again.");
        return;
    }

    try {

        const response = await fetch(
            `http://localhost:8080/api/v1/course/download-certificate?loginIdentifier=${rollNo}`,
            {
                method: "GET",
                headers: {
                    "Authorization": `Bearer ${token}`
                }
            }
        );

        if (response.ok) {

            const blob = await response.blob();
            const url = window.URL.createObjectURL(blob);

            const a = document.createElement("a");
            a.href = url;
            a.download = `JKlub_Certificate_${rollNo}.pdf`;

            document.body.appendChild(a);
            a.click();

            window.URL.revokeObjectURL(url);
            a.remove();

        } else {
            alert("Certificate download failed.");
        }

    } catch (err) {
        console.error("Download Error:", err);
    }
}
// -------------------------------------------------------
// NEW FEATURE: MODULE BASED COURSE TRACKING
// (Does NOT change any existing functions above)
// -------------------------------------------------------

const TOTAL_MODULES = 40; // Change if course modules change

/**
 * Mark a module as completed and sync with backend
 */
async function completeModule(moduleName) {

    try {

        const response = await fetch(`${API_BASE_URL}/course/complete-module`, {
            method: "POST",
            headers: getHeaders(),
            body: JSON.stringify({
                loginIdentifier: localStorage.getItem("rollNo"),
                moduleName: moduleName,
                totalModules: TOTAL_MODULES
            })
        });

        const data = await response.json();

        if (response.ok) {

            console.log("Module completed:", moduleName);

            // Update progress UI if available
            updateProgressUI(data.courseCompletionPercentage);

        }

    } catch (err) {
        console.error("Module tracking failed:", err);
    }
}


/**
 * Update progress bar visually
 */
function updateProgressUI(progress) {

    const xpBar = document.getElementById("xp-bar");
    const xpText = document.getElementById("xp-text");

    if (xpBar) {
        xpBar.style.width = progress + "%";
    }

    if (xpText) {
        xpText.innerText = Math.floor(progress) + "%";
    }
}


/**
 * Call this when a lesson is completed
 */
function finishLesson(moduleName) {

    completeModule(moduleName);

}
// 7. Streak Update
async function updateStreak() {
    try {
        await fetch(`${API_BASE_URL}/course/update-streak`, {
            method: 'POST',
            headers: getHeaders(),
            body: JSON.stringify({ loginIdentifier: localStorage.getItem('rollNo') })
        
        });
    } catch (err) {
        console.error(err);
    }
    // -------------------------------------------------------
// AUTO MODULE TRACKING (No need to edit every module)
// -------------------------------------------------------

function detectModuleName() {

    const path = window.location.pathname;

    let file = path.substring(path.lastIndexOf("/") + 1);

    // remove .html
    file = file.replace(".html", "");

    return file.toLowerCase();
}


function autoCompleteModule() {

    const moduleName = detectModuleName();

    console.log("Auto completing module:", moduleName);

    finishLesson(moduleName);

}
}
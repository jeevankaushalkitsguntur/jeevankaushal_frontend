// ==========================================
// GLOBAL PROGRESS TRACKER
// Tracks module completion automatically
// ==========================================

(function () {

    console.log("Progress Tracker Loaded");

    // --------------------------------------
    // Detect Module ID from URL
    // Example:
    // simplepresent.html -> simplepresent
    // --------------------------------------
    function getModuleId() {

        const path = window.location.pathname;

        const fileName = path.split("/").pop();

        if (!fileName) return null;

        return fileName.replace(".html", "").toLowerCase();
    }


    // --------------------------------------
    // Send progress to backend
    // --------------------------------------
    async function sendProgress() {

        const moduleId = getModuleId();

        if (!moduleId) return;

        const token = localStorage.getItem("jwt_token");

        if (!token) {
            console.warn("User not logged in");
            return;
        }

        try {

            const response = await fetch(
  "https://jeevankaushal-backend.onrender.com/api/progress/complete?moduleId=" + moduleId,
  {
    method: "POST",
    headers: {
      "Authorization": "Bearer " + localStorage.getItem("jwt_token")
    }
  }
);
            if (!response.ok) {
                console.error("Progress update failed");
                return;
            }

            const progress = await response.json();

            console.log("Course Progress:", progress + "%");

            updateProgressBar(progress);

        } catch (error) {

            console.error("Progress tracking error:", error);

        }

    }


    // --------------------------------------
    // Update dashboard progress bar if present
    // --------------------------------------
    function updateProgressBar(progress) {

        const bar = document.getElementById("progressBar");

        if (!bar) return;

        bar.style.width = progress + "%";

        bar.innerText = progress + "%";

    }


    // --------------------------------------
    // Prevent duplicate completion in same session
    // --------------------------------------
    function markModuleCompleted(moduleId) {

        let completed = JSON.parse(
            localStorage.getItem("completedModules") || "[]"
        );

        if (!completed.includes(moduleId)) {

            completed.push(moduleId);

            localStorage.setItem(
                "completedModules",
                JSON.stringify(completed)
            );

            return true;

        }

        return false;
    }


    // --------------------------------------
    // Listen for lesson completion event
    // --------------------------------------
    window.addEventListener("lessonCompleted", function () {

        const moduleId = getModuleId();

        if (!moduleId) return;

        const shouldSend = markModuleCompleted(moduleId);

        if (shouldSend) {

            sendProgress();

        } else {

            console.log("Module already completed in this session");

        }

    });


    // --------------------------------------
    // Optional: debug command
    // --------------------------------------
    window.progressDebug = function () {

        console.log("Current Module:", getModuleId());

        console.log("Completed Modules:",
            localStorage.getItem("completedModules"));

    };
    // --------------------------------------
// Auto complete when user reaches bottom
// --------------------------------------

// Auto complete when user reaches bottom


// -------------------------------
// Smart lesson completion system
// Requires TIME + SCROLL
// -------------------------------

// -------------------------------
// Lesson completion: TIME + SCROLL

// -------------------------------
// COURSE ACCESS CHECK (10% FREE)
// -------------------------------

async function checkCourseAccess() {

    const token = localStorage.getItem("jwt_token");

    if (!token) {
        window.location.href = "../../login.html";
        return;
    }

    try {
        const res = await fetch("https://jeevankaushal-backend.onrender.com/api/v1/user/me", {
            headers: {
                Authorization: "Bearer " + token
            }
        });

        const user = await res.json();

        if (!user.isSubscribed && user.courseCompletionPercentage >= 10) {

            alert("Free limit reached. Upgrade to continue learning.");

            window.location.href = "../../index.html";
        }

    } catch (err) {
        console.error("Access check failed:", err);
    }
}

checkCourseAccess();
let lessonMarked = false;
let reachedBottom = false;
let timeFinished = false;

const MIN_TIME = 120000; // 2 minutes

// Timer
setTimeout(() => {
    timeFinished = true;
    console.log("Minimum reading time reached");

    checkCompletion();

}, MIN_TIME);


// Scroll detection
document.addEventListener("DOMContentLoaded", () => {

    const scrollContainer = document.querySelector("main") || window;

    scrollContainer.addEventListener("scroll", () => {

        const scrollTop = scrollContainer.scrollTop || window.scrollY;
        const clientHeight = scrollContainer.clientHeight || window.innerHeight;
        const scrollHeight = scrollContainer.scrollHeight || document.body.scrollHeight;

        if (scrollTop + clientHeight >= scrollHeight - 20) {

            reachedBottom = true;

            console.log("Reached bottom");

            checkCompletion();
        }

    });

});


// Final check
function checkCompletion() {

    if (lessonMarked) return;

    if (reachedBottom && timeFinished) {

        lessonMarked = true;

        console.log("Lesson completed (scroll + time)");

        window.dispatchEvent(new Event("lessonCompleted"));
    }

}

})();
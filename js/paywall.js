// ==========================================
// PAYWALL SYSTEM
// ==========================================

async function applyPaywall() {

    const token = localStorage.getItem("jwt_token");
    if (!token) return;

    try {

        const res = await fetch("https://jeevankaushal-backend.onrender.com/api/v1/user/me", {
            headers: {
                Authorization: "Bearer " + token
            }
        });

        const user = await res.json();

        console.log("Subscription Status:", user.subscribed);

        const cards = document.querySelectorAll(".featured-card");

        // --------------------------------------
        // RESET EVERYTHING FIRST
        // --------------------------------------

        cards.forEach(card => {

            card.style.opacity = "1";

            const oldLock = card.querySelector(".lock-icon");
            if (oldLock) oldLock.remove();

            const link = card.querySelector(".play-btn a");

            if (link) {
                link.style.pointerEvents = "auto";
            }

        });

        // --------------------------------------
        // IF PRO USER → STOP HERE
        // --------------------------------------

        if (user.subscribed === true) {

            console.log("PRO user → modules unlocked");

            return;

        }

        // --------------------------------------
        // FREE USER → LOCK MODULES
        // --------------------------------------

        cards.forEach((card, index) => {

            if (index < 4) return;

            const link = card.querySelector(".play-btn a");
            if (!link) return;

            card.style.opacity = "0.6";
            card.style.position = "relative";

            if (!card.querySelector(".lock-icon")) {

                const lock = document.createElement("div");

                lock.innerText = "🔒";
                lock.classList.add("lock-icon");

                lock.style.position = "absolute";
                lock.style.top = "15px";
                lock.style.right = "15px";
                lock.style.fontSize = "22px";

                card.appendChild(lock);

            }

            link.onclick = function(e) {

                e.preventDefault();

                alert("🚀 Free preview finished!\nUpgrade to unlock full course.");

                if (typeof startRazorpay === "function") {
                    startRazorpay();
                }

            };

        });

    } catch (err) {

        console.error("Paywall error:", err);

    }

}

document.addEventListener("DOMContentLoaded", applyPaywall);
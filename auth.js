const API_BASE = "https://jeevankaushal-backend.onrender.com/api/v1";

// --- UI Toggle Logic ---
function showForm(type) {
    const forms = ['login-form', 'register-form', 'forgot-form'];
    forms.forEach(f => {
        const el = document.getElementById(f);
        if (el) el.classList.add('hidden');
    });
    
    document.getElementById(`${type}-form`).classList.remove('hidden');
    const titles = { login: 'Welcome Back', register: 'New Student', forgot: 'Reset Access' };
    document.getElementById('form-title').innerText = titles[type];
}

/* ---------------- 1. LOGIN LOGIC ---------------- */
const loginForm = document.getElementById('login-form');
if (loginForm) {
    loginForm.onsubmit = async (e) => {
        e.preventDefault();
        const body = {
            loginIdentifier: document.getElementById('login-id').value.trim().toUpperCase(),
            password: document.getElementById('login-pass').value
        };

        try {
            const res = await fetch(`${API_BASE}/login`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(body)
            });

            if (res.ok) {
                const data = await res.json();
                localStorage.setItem("jwt_token", data.token);
                localStorage.setItem("user_data", JSON.stringify(data.user));
                localStorage.setItem("isLoggedIn", "true");
                window.location.replace("index.html");
            } else {
                alert("Invalid Roll Number or Password.");
            }
        } catch (err) { alert("Auth Server Offline."); }
    };
}

/* ---------------- 2. REGISTER WITH PRE-VERIFICATION ---------------- */
let tempRegData = null; 

const registerForm = document.getElementById('register-form');
if (registerForm) {
    registerForm.onsubmit = async (e) => {
        e.preventDefault();

        const email = document.getElementById('reg-email').value.trim();
        const rollNo = document.getElementById('reg-id').value.trim().toUpperCase();

        tempRegData = {
            name: document.getElementById('reg-name').value,
            rollNo: rollNo,
            email: email,
            loginIdentifier: rollNo,
            hashedPassword: document.getElementById('reg-pass').value
        };

        try {
            // STEP A: Send OTP (Calls your OtpController)
            const otpReq = await fetch(`${API_BASE}/auth/send-otp?email=${email}`, { method: 'POST' });
            
            if (otpReq.ok) {
                const userOtp = prompt(`Verification code sent to ${email}. Enter OTP:`);
                if (!userOtp) return;

                // STEP B: Verify OTP
                const verifyReq = await fetch(`${API_BASE}/auth/verify-otp?email=${email}&otp=${userOtp}`, { method: 'POST' });
                
                if (verifyReq.ok) {
                    // STEP C: Finalize Registration (UserService.registerUser)
                    const res = await fetch(`${API_BASE}/register`, {
                        method: 'POST',
                        headers: { 'Content-Type': 'application/json' },
                        body: JSON.stringify(tempRegData)
                    });

                    if (res.ok) {
                        alert("Account Verified & Created! Please Login.");
                        showForm('login');
                    } else {
                        const err = await res.json();
                        alert(err.error || "Registration failed.");
                    }
                } else {
                    alert("Invalid Verification Code.");
                }
            } else {
                alert("Could not send verification email.");
            }
        } catch (err) { alert("Server connection error."); }
    };
}

/* ---------------- 3. FORGOT PASSWORD (OTP RESET) ---------------- */
async function handleRequestOTP() {
    const rollNo = document.getElementById('reset-roll').value.trim().toUpperCase();
    if (!rollNo) return alert("Please enter your Roll Number.");

    try {
        const res = await fetch(`${API_BASE}/auth/forgot-password`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ rollNo: rollNo }) // Key 'rollNo' matches PasswordResetController
        });

        if (res.ok) {
            document.getElementById('otp-step-1').classList.add('hidden');
            document.getElementById('otp-step-2').classList.remove('hidden');
            alert("Reset OTP sent to your registered email!");
        } else {
            const data = await res.json();
            alert(data.error || "Roll Number not found.");
        }
    } catch (err) { alert("Server Error."); }
}

async function handleResetPassword() {
    const body = {
        rollNo: document.getElementById('reset-roll').value.trim().toUpperCase(),
        otp: document.getElementById('reset-otp-input').value.trim(),
        newPassword: document.getElementById('reset-new-pass').value // matches request.get("newPassword")
    };

    try {
        const res = await fetch(`${API_BASE}/auth/reset-password`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(body)
        });

        if (res.ok) {
            alert("Password reset successful! Please login.");
            showForm('login');
        } else {
            const data = await res.json();
            alert(data.error || "Invalid OTP.");
        }
    } catch (err) { alert("Connection Error."); }
}
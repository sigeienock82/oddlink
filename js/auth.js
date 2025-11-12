/* ======================================================
   AUTH.JS — Registration, Login, Forgot Password
   LocalStorage version (Frontend Only)
====================================================== */

// -------- Helper: Load Users --------
function loadUsers() {
    return JSON.parse(localStorage.getItem("users") || "[]");
}

// -------- Helper: Save Users --------
function saveUsers(users) {
    localStorage.setItem("users", JSON.stringify(users));
}

// -------- Helper: Save Login Session --------
function saveSession(user) {
    localStorage.setItem("loggedUser", JSON.stringify(user));
    localStorage.setItem("isLoggedIn", "true");
}

// -------- Helper: Logout --------
function logout() {
    localStorage.removeItem("loggedUser");
    localStorage.removeItem("isLoggedIn");
    window.location.href = "index.html";
}

// =====================================================
// ✅ REGISTRATION
// =====================================================
if (document.getElementById("registerForm")) {

    document.getElementById("registerForm").addEventListener("submit", (e) => {
        e.preventDefault();

        const name = document.getElementById("regName").value.trim();
        const email = (document.getElementById("regEmail")?.value || "").trim().toLowerCase();
        const phone = document.getElementById("regPhone").value.trim();
        const pass = document.getElementById("regPass").value.trim();

        let users = loadUsers();

        // ---- phone format validation ----
        const allowedPrefixes = ["+254", "+255", "+267"];
        const validPrefix = allowedPrefixes.some(prefix => phone.startsWith(prefix));

        if (!validPrefix) {
            alert("❌ Phone must start with +254, +255, or +267");
            return;
        }

        if (users.some(u => u.phone === phone || u.email === email)) {
            alert("❌ This phone or email is already registered!");
            return;
        }

        // Save new user
        users.push({
            name,
            email,
            phone,
            pass,
            premium: false,
            premiumExpiry: null
        });

        saveUsers(users);

        alert("✅ Registration successful! Please login now.");

        window.location.href = "login.html";
    });
}

// =====================================================
// ✅ LOGIN
// =====================================================
if (document.getElementById("loginForm")) {

    document.getElementById("loginForm").addEventListener("submit", (e) => {
        e.preventDefault();

        const identifier = (document.getElementById("loginIdentifier").value || "").trim().toLowerCase();
        const pass = document.getElementById("loginPassword").value.trim();

        // Admin check
        if (identifier === "sigeienock83@gmail.com" && pass === "Sigei365") {
            localStorage.setItem("adminLoggedIn", "true");
            window.location.href = "admin.html";
            return;
        }

        let users = loadUsers();

        const found = users.find(u => (u.email === identifier || u.phone === identifier) && u.pass === pass);

        if (!found) {
            alert("❌ Invalid credentials");
            return;
        }

        saveSession(found);

        window.location.href = "dashboard.html";
    });
}

// =====================================================
// ✅ FORGOT PASSWORD (send fake reset code)
// =====================================================
if (document.getElementById("forgotForm")) {

    const forgotIdentifier = document.getElementById("forgotIdentifier");

    document.getElementById("forgotForm").addEventListener("submit", (e) => {
        e.preventDefault();

        const identifier = (forgotIdentifier.value || "").trim().toLowerCase();

        let users = loadUsers();

        const user = users.find(u => u.email === identifier || u.phone === identifier);

        if (!user) {
            alert("❌ No account found with this email or phone.");
            return;
        }

        // Generate temporary code
        const code = Math.floor(100000 + Math.random() * 900000).toString();
        localStorage.setItem("resetCode", code);
        localStorage.setItem("resetIdentifier", identifier);

        console.log("Reset code (for demo):", code);

        // Show code section
        document.getElementById("sendCodeSection").style.display = "none";
        document.getElementById("codeSection").style.display = "block";
    });
}

// =====================================================
// ✅ VERIFY RESET CODE
// =====================================================
if (document.getElementById("verifyCodeBtn")) {
    document.getElementById("verifyCodeBtn").addEventListener("click", () => {
        const enteredCode = (document.getElementById("resetCode").value || "").trim();
        const actualCode = localStorage.getItem("resetCode");

        if (enteredCode === actualCode) {
            document.getElementById("codeSection").style.display = "none";
            document.getElementById("resetSection").style.display = "block";
        } else {
            alert("❌ Invalid code. Try again.");
        }
    });
}

// =====================================================
// ✅ RESET PASSWORD
// =====================================================
if (document.getElementById("resetForm")) {
    document.getElementById("resetForm").addEventListener("submit", (e) => {
        e.preventDefault();

        const newPass = document.getElementById("newPassword").value.trim();
        const confirmPass = document.getElementById("newPasswordConfirm").value.trim();

        if (newPass !== confirmPass) {
            alert("❌ Passwords do not match.");
            return;
        }

        const identifier = localStorage.getItem("resetIdentifier");
        let users = loadUsers();

        const index = users.findIndex(u => u.email === identifier || u.phone === identifier);

        if (index === -1) {
            alert("❌ User not found.");
            return;
        }

        users[index].pass = newPass;
        saveUsers(users);

        localStorage.removeItem("resetCode");
        localStorage.removeItem("resetIdentifier");

        alert("✅ Password reset successfully. Please login.");
        window.location.href = "login.html";
    });
}

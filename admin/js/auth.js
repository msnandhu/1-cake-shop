/**
 * Auth Logic
 * Handles Login and Route Protection
 */

const Auth = {
    login(email, password) {
        // Mock Validation
        if (email === 'admin@1pluscake.com' && password === 'admin123') {
            const token = 'mock-jwt-token-' + Date.now();
            localStorage.setItem('auth_token', token);
            return true;
        }
        return false;
    },

    logout() {
        localStorage.removeItem('auth_token');
        window.location.href = '/index.html';
    },

    checkAuth() {
        const token = localStorage.getItem('auth_token');
        if (!token && !window.location.href.includes('login.html')) {
            window.location.href = 'login.html';
        }
        if (token && window.location.href.includes('login.html')) {
            window.location.href = 'dashboard.html';
        }
    }
};

// Auto check on load
Auth.checkAuth();

// Login Form Handler
const loginForm = document.getElementById('login-form');
if (loginForm) {
    loginForm.addEventListener('submit', (e) => {
        e.preventDefault();
        const email = document.getElementById('email').value;
        const password = document.getElementById('password').value;

        if (Auth.login(email, password)) {
            window.location.href = 'dashboard.html';
        } else {
            const errorMsg = document.getElementById('error-msg');
            errorMsg.style.display = 'block';
        }
    });
}

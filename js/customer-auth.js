/**
 * Customer Authentication Module
 * Handles Login/Logout and Simulated Auth State
 */

const CustomerAuth = {
    init() {
        this.bindEvents();
    },

    bindEvents() {
        // Tab Switching
        const tabs = document.querySelectorAll('.auth-tab');
        tabs.forEach(tab => {
            tab.addEventListener('click', () => {
                // UI Toggle
                tabs.forEach(t => t.classList.remove('active'));
                tab.classList.add('active');

                // Form Toggle
                const mode = tab.dataset.tab;
                document.getElementById('email-form').style.display = mode === 'email' ? 'block' : 'none';
                document.getElementById('phone-form').style.display = mode === 'phone' ? 'block' : 'none';

                // Hide register if switching tabs
                document.getElementById('register-form').style.display = 'none';
                document.querySelector('.auth-tabs').style.display = 'flex';
                this.updateAuthSwitchText('login');
            });
        });

        // Toggle Login / Register
        const authSwitchLink = document.getElementById('auth-switch-link');
        if (authSwitchLink) {
            authSwitchLink.addEventListener('click', (e) => {
                e.preventDefault();
                const isRegister = document.getElementById('register-form').style.display === 'block';
                if (isRegister) {
                    // Switch to Login
                    document.getElementById('register-form').style.display = 'none';
                    document.getElementById('email-form').style.display = 'block';
                    document.querySelector('.auth-tabs').style.display = 'flex';
                    this.updateAuthSwitchText('login');
                } else {
                    // Switch to Register
                    document.getElementById('email-form').style.display = 'none';
                    document.getElementById('phone-form').style.display = 'none';
                    document.querySelector('.auth-tabs').style.display = 'none';
                    document.getElementById('register-form').style.display = 'block';
                    this.updateAuthSwitchText('register');
                }
            });
        }

        // Register Form
        const registerForm = document.getElementById('register-form');
        if (registerForm) {
            registerForm.addEventListener('submit', async (e) => {
                e.preventDefault();
                const name = registerForm.querySelector('input[placeholder="John Doe"]').value;
                const email = registerForm.querySelector('input[type="email"]').value;
                const password = registerForm.querySelector('input[type="password"]').value;

                try {
                    const response = await fetch('/api/auth/register', {
                        method: 'POST',
                        headers: { 'Content-Type': 'application/json' },
                        body: JSON.stringify({ name, email, password })
                    });
                    const result = await response.json();

                    if (response.ok) {
                        alert('Account created! Logging you in...');
                        this.loginSuccess({ ...result.data, type: "email" });
                    } else {
                        alert(result.error || 'Registration failed');
                    }
                } catch (err) {
                    console.error('Registration Error:', err);
                    alert('An error occurred.');
                }
            });
        }

        // Email Login
        const emailForm = document.getElementById('email-form');
        if (emailForm) {
            emailForm.addEventListener('submit', async (e) => {
                e.preventDefault();
                const email = emailForm.querySelector('input[type="email"]').value;
                const password = emailForm.querySelector('input[type="password"]').value;

                // Admin Login Check (Legacy/Demo Bypass)
                if (email === 'admin@1pluscake.com' && password === 'admin123') {
                    const token = 'mock-jwt-token-' + Date.now();
                    localStorage.setItem('auth_token', token);
                    localStorage.setItem('customer_user', JSON.stringify({ name: "Admin", email: email, type: "admin" }));
                    window.location.href = 'admin/dashboard.html';
                    return;
                }

                // Backend Login
                try {
                    const response = await fetch('/api/auth/login', {
                        method: 'POST',
                        headers: { 'Content-Type': 'application/json' },
                        body: JSON.stringify({ email, password })
                    });
                    const result = await response.json();

                    if (response.ok) {
                        this.loginSuccess(result.user);
                    } else {
                        alert(result.error || 'Login failed');
                    }
                } catch (err) {
                    console.error('Login Error:', err);
                    alert('An error occurred. Please try again.');
                }
            });
        }

        // Phone Login
        const phoneForm = document.getElementById('phone-form');
        if (phoneForm) {
            let step = 1;
            phoneForm.addEventListener('submit', async (e) => {
                e.preventDefault();

                if (step === 1) {
                    // Send OTP Mock
                    alert('OTP Sent to your phone! (Test Code: 1234)');
                    document.getElementById('phone-otp-group').style.display = 'block';
                    document.getElementById('phone-submit-btn').textContent = 'Verify & Login';
                    step = 2;
                } else {
                    // Verify OTP via Backend
                    const otp = phoneForm.querySelector('input[placeholder="1234"]').value;
                    if (otp === '1234') {
                        const phone = phoneForm.querySelector('input[type="tel"]').value;
                        try {
                            const response = await fetch('/api/auth/login-phone', {
                                method: 'POST',
                                headers: { 'Content-Type': 'application/json' },
                                body: JSON.stringify({ phone })
                            });
                            const result = await response.json();
                            if (response.ok) {
                                this.loginSuccess(result.user);
                            } else {
                                alert(result.error || 'Login failed');
                            }
                        } catch (err) {
                            console.error('Phone Login Error:', err);
                            alert('An error occurred.');
                        }
                    } else {
                        alert('Invalid OTP!');
                    }
                }
            });
        }
    },

    loginSuccess(user) {
        localStorage.setItem('customer_user', JSON.stringify(user));
        // Redirect to home or back to cart
        window.location.href = 'index.html';
    },

    loginGoogle() {
        // Simulate Google Auth
        const mockGoogleUser = {
            name: "Google User",
            email: "user@gmail.com",
            type: "google",
            avatar: "https://ui-avatars.com/api/?name=Google+User&background=random"
        };
        this.loginSuccess(mockGoogleUser);
    },

    logout() {
        localStorage.removeItem('customer_user');
        window.location.reload();
    },

    getUser() {
        return JSON.parse(localStorage.getItem('customer_user'));
    },

    // Check if user is logged in
    isAuthenticated() {
        return !!localStorage.getItem('customer_user');
    },

    updateAuthSwitchText(mode) {
        const p = document.getElementById('auth-switch-text');
        const link = document.getElementById('auth-switch-link');
        if (!p || !link) return;

        if (mode === 'register') {
            p.innerHTML = `Already have an account? <a href="#" id="auth-switch-link" style="color: var(--primary-color); font-weight: 600;">Login</a>`;
        } else {
            p.innerHTML = `New to 1+ Cake Shop? <a href="#" id="auth-switch-link" style="color: var(--primary-color); font-weight: 600;">Create Account</a>`;
        }
        // Re-bind listener since innerHTML replaced the element
        document.getElementById('auth-switch-link').addEventListener('click', (e) => {
            // Dispatch click to the main bound listener not possible easy way, so recursive bind or just toggle logic here
            // Easier to just duplicate toggle logic call or make it a method
            e.preventDefault();
            // Manually trigger click on original or just call logic... 
            // Best to just not replace the Link itself, just text node. But structure differs.
            // Let's simpler: Just reload page or implement toggle logic here.
            // Actually, let's keep it simple.
            const isRegister = document.getElementById('register-form').style.display === 'block';
            if (isRegister) {
                document.getElementById('register-form').style.display = 'none';
                document.getElementById('email-form').style.display = 'block';
                document.querySelector('.auth-tabs').style.display = 'flex';
                this.updateAuthSwitchText('login');
            } else {
                document.getElementById('email-form').style.display = 'none';
                document.querySelector('.auth-tabs').style.display = 'none';
                document.getElementById('register-form').style.display = 'block';
                this.updateAuthSwitchText('register');
            }
        });
    }
};

// Initialize if on login page
if (document.querySelector('.auth-container')) {
    CustomerAuth.init();
}

// Expose globally
window.CustomerAuth = CustomerAuth;

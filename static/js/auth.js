document.addEventListener('DOMContentLoaded', () => {
    const authModal = document.getElementById('auth-modal');
    const authOpenBtn = document.getElementById('auth-open-btn');
    const modalCloseBtn = document.getElementById('modal-close');
    const mainContent = document.getElementById('main-content');

    const loginForm = document.getElementById('login-form');
    const signupForm = document.getElementById('signup-form');
    const showSignup = document.getElementById('show-signup');
    const showLogin = document.getElementById('show-login');

    const loginBtn = document.getElementById('login-btn');
    const signupBtn = document.getElementById('signup-btn');
    const logoutBtn = document.getElementById('logout-btn');
    
    const userInfo = document.getElementById('user-info');
    const usernameDisplay = document.getElementById('username-display');

    // --- Modal Controls ---
    const openModal = () => authModal.style.display = 'flex';
    const closeModal = () => authModal.style.display = 'none';

    authOpenBtn.addEventListener('click', openModal);
    modalCloseBtn.addEventListener('click', closeModal);
    window.addEventListener('click', (e) => {
        if (e.target === authModal) closeModal();
    });

    showSignup.addEventListener('click', (e) => {
        e.preventDefault();
        loginForm.style.display = 'none';
        signupForm.style.display = 'block';
    });

    showLogin.addEventListener('click', (e) => {
        e.preventDefault();
        signupForm.style.display = 'none';
        loginForm.style.display = 'block';
    });

    // --- UI Update Functions ---
    const showLoggedInState = (username) => {
        mainContent.classList.remove('blur-content');
        authOpenBtn.style.display = 'none';
        userInfo.style.display = 'flex';
        usernameDisplay.textContent = username;
        closeModal();
        // Trigger a custom event to notify other scripts that login is complete
        document.dispatchEvent(new Event('userLoggedIn'));
    };

    const showLoggedOutState = () => {
        mainContent.classList.add('blur-content');
        authOpenBtn.style.display = 'block';
        userInfo.style.display = 'none';
        usernameDisplay.textContent = '';
        openModal();
        document.dispatchEvent(new Event('userLoggedOut'));
    };

    // --- API Calls ---
    signupBtn.addEventListener('click', async () => {
        const username = document.getElementById('signup-username').value;
        const password = document.getElementById('signup-password').value;
        try {
            const response = await fetch('/api/signup', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ username, password }),
            });
            const data = await response.json();
            if (response.ok) {
                showLoggedInState(data.username);
            } else {
                alert(data.message);
            }
        } catch (error) {
            console.error('Signup failed:', error);
            alert('An error occurred during signup.');
        }
    });

    loginBtn.addEventListener('click', async () => {
        const username = document.getElementById('login-username').value;
        const password = document.getElementById('login-password').value;
        try {
            const response = await fetch('/api/login', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ username, password }),
            });
            const data = await response.json();
            if (response.ok) {
                showLoggedInState(data.username);
            } else {
                alert(data.message);
            }
        } catch (error) {
            console.error('Login failed:', error);
            alert('An error occurred during login.');
        }
    });

    logoutBtn.addEventListener('click', async () => {
        await fetch('/api/logout', { method: 'POST' });
        showLoggedOutState();
    });
    
    // --- Initial Session Check ---
    const checkSession = async () => {
        try {
            const response = await fetch('/api/session');
            const data = await response.json();
            if (data.logged_in) {
                showLoggedInState(data.username);
            } else {
                showLoggedOutState();
            }
        } catch (error) {
            console.error('Session check failed:', error);
            showLoggedOutState();
        }
    };
    
    checkSession();
});
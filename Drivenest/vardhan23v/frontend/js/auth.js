// Authentication utilities
function isAuthenticated() {
    return !!localStorage.getItem('token');
}

function getCurrentUser() {
    const userStr = localStorage.getItem('user');
    return userStr ? JSON.parse(userStr) : null;
}

function logout() {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    window.location.href = 'login.html';
}

function requireAuth() {
    if (!isAuthenticated()) {
        window.location.href = 'login.html';
    }
}

function requireAdmin() {
    const user = getCurrentUser();
    if (!user || user.role !== 'admin') {
        alert('Access denied. Admin privileges required.');
        window.location.href = 'index.html';
    }
}

// Update navigation based on auth status
function updateNavigation() {
    const user = getCurrentUser();
    const authLinks = document.getElementById('auth-links');

    if (!authLinks) return;

    if (user) {
        authLinks.innerHTML = `
      <li><a href="dashboard.html">Dashboard</a></li>
      ${user.role === 'admin' ? '<li><a href="admin.html">Admin</a></li>' : ''}
      <li><a href="#" onclick="logout()">Logout</a></li>
      <li><span style="color: var(--accent-color);">Hi, ${user.full_name.split(' ')[0]}</span></li>
    `;
    } else {
        authLinks.innerHTML = `
      <li><a href="login.html">Login</a></li>
    `;
    }
}

// Initialize navigation on page load
document.addEventListener('DOMContentLoaded', updateNavigation);

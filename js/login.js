document.addEventListener('DOMContentLoaded', () => {
  document.getElementById('loginForm').addEventListener('submit', (e) => {
    e.preventDefault();
    const identifier = (document.getElementById('loginIdentifier').value || '').trim().toLowerCase();
    const password = (document.getElementById('loginPassword').value || '');

    // Admin login
    if (identifier === 'sigeienock83@gmail.com' && password === 'Sigei365') {
      localStorage.setItem('adminLoggedIn', 'true');
      window.location.href = 'admin.html';
      return;
    }

    // Regular users
    const users = JSON.parse(localStorage.getItem('users') || '[]');
    const user = users.find(u => (u.email === identifier || u.phone === identifier) && u.password === password);

    if (!user) {
      alert('Invalid credentials');
      return;
    }

    // Save login state
    localStorage.setItem('currentUser', JSON.stringify(user));
    localStorage.setItem('loggedUser', JSON.stringify(user));
    localStorage.setItem('isLoggedIn', 'true');

    // Redirect to dashboard
    window.location.href = 'dashboard.html';
  });
});

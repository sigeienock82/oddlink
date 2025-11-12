document.addEventListener('DOMContentLoaded', () => {
  const notifBtn = document.getElementById('notifBtn');
  const notifCountEl = document.getElementById('notifCount');
  const logoutBtn = document.getElementById('smallLogout');

  notifBtn && (notifBtn.onclick = () => window.location.href = 'notifications.html');
  logoutBtn && (logoutBtn.onclick = () => { localStorage.removeItem('currentUser'); localStorage.removeItem('loggedUser'); localStorage.removeItem('isLoggedIn'); window.location.href = 'index.html'; });

  function getCurrentUser() {
    const raw = localStorage.getItem('currentUser') || localStorage.getItem('loggedUser');
    return raw ? JSON.parse(raw) : null;
  }

  function loadNotificationsCount() {
    const user = getCurrentUser();
    const notifs = JSON.parse(localStorage.getItem('notifications') || '[]');
    const count = notifs.filter(n => n.to === (user && user.email) && !n.read).length;
    notifCountEl.textContent = count || 0;
  }

  loadNotificationsCount();

  function loadFreeOdds() {
    const posts = JSON.parse(localStorage.getItem('postList') || '[]');
    const free = posts.filter(p => p.type === 'free');
    const freeList = document.getElementById('freeOddsList');
    freeList.innerHTML = '';
    if (!free.length) { freeList.innerHTML = '<p>No free odds yet.</p>'; return; }
    free.forEach(p => {
      const d = document.createElement('div');
      d.className = 'post-card';
      d.innerHTML = `<strong>${new Date(p.date).toLocaleString()}</strong><p>${p.desc || ''}</p>`;
      freeList.appendChild(d);
    });
  }
  loadFreeOdds();

  document.getElementById('viewFreePhoto').onclick = () => {
    const posts = JSON.parse(localStorage.getItem('postList') || '[]');
    const free = posts.filter(p => p.type === 'free');
    if (!free.length) { alert('No free photo available'); return; }
    showPhoto(free[0].photo, free[0].date);
  };

  function checkPremium() {
    const user = getCurrentUser();
    const statusEl = document.getElementById('premiumStatus');
    const viewBtn = document.getElementById('viewPackagePhoto');
    const getBtn = document.getElementById('getPremium');
    viewBtn.style.display = 'none';
    getBtn.style.display = 'inline-block';

    if (!user) { statusEl.textContent = 'No active premium'; return; }
    const expiry = user.premiumExpiry ? new Date(user.premiumExpiry) : null;
    if (expiry && expiry > new Date()) {
      statusEl.textContent = `Premium active until ${expiry.toLocaleString()}`;
      getBtn.style.display = 'none';
      if (user.premiumType) {
        const posts = JSON.parse(localStorage.getItem('postList') || '[]');
        const related = posts.filter(p => p.type === 'premium' && String(p.attachPackage) === String(user.premiumType));
        if (related.length) {
          related.sort((a,b) => new Date(b.date) - new Date(a.date));
          viewBtn.style.display = 'inline-block';
          viewBtn.onclick = () => showPhoto(related[0].photo, related[0].date);
        }
      }
    } else {
      statusEl.textContent = 'No active premium';
    }
  }
  checkPremium();

  const photoModal = document.getElementById('photoModal');
  const modalImage = document.getElementById('modalImage');
  const modalDate = document.getElementById('modalDate');
  const closePhoto = document.getElementById('closePhoto');
  closePhoto && (closePhoto.onclick = () => { photoModal.style.display = 'none'; });

  function showPhoto(src, date) {
    modalImage.src = src;
    modalDate.textContent = date || '';
    photoModal.style.display = 'flex';
    window.addEventListener('keydown', blockPrint);
  }
  function blockPrint(e) { if (e.key === 'PrintScreen') { e.preventDefault(); alert('Screenshots disabled for premium content'); } }

  window.addEventListener('storage', (e) => {
    if (['postList', 'currentUser', 'loggedUser', 'notifications'].includes(e.key)) {
      loadFreeOdds(); checkPremium(); loadNotificationsCount();
    }
  });
});

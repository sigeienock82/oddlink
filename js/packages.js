document.addEventListener('DOMContentLoaded', () => {
  const buy1 = document.getElementById('buy1');
  const buy3 = document.getElementById('buy3');
  const buy7 = document.getElementById('buy7');
  const buy30 = document.getElementById('buy30');

  const status1 = document.getElementById('status1');
  const status3 = document.getElementById('status3');
  const status7 = document.getElementById('status7');
  const status30 = document.getElementById('status30');

  const modal = document.getElementById('pkgPhotoModal');
  const closePkgPhoto = document.getElementById('closePkgPhoto');
  const pkgModalImage = document.getElementById('pkgModalImage');
  const pkgModalDate = document.getElementById('pkgModalDate');

  const PRICES = { 1: 400, 3: 1000, 7: 2500, 30: 10500 };

  function getCurrentUser() {
    const raw = localStorage.getItem('currentUser') || localStorage.getItem('loggedUser');
    return raw ? JSON.parse(raw) : null;
  }

  function saveCurrentUser(user) {
    localStorage.setItem('currentUser', JSON.stringify(user));
    localStorage.setItem('loggedUser', JSON.stringify(user));
    const users = JSON.parse(localStorage.getItem('users') || '[]');
    const idx = users.findIndex(u => u.email === user.email);
    if (idx >= 0) { users[idx] = user; localStorage.setItem('users', JSON.stringify(users)); }
  }

  function updateStatuses() {
    const user = getCurrentUser();
    [status1, status3, status7, status30].forEach(s => s.innerHTML = '');
    [buy1,buy3,buy7,buy30].forEach(b => { b.disabled = false; b.style.opacity = '1'; b.style.pointerEvents = 'auto'; });

    if (!user) return;

    const now = new Date();
    const expiry = user.premiumExpiry ? new Date(user.premiumExpiry) : null;
    const pkg = user.premiumType ? Number(user.premiumType) : null;

    [1,3,7,30].forEach(days => {
      const el = document.getElementById('status' + days);
      const btn = document.getElementById('buy' + days);
      if (expiry && expiry > now && pkg === days) {
        el.innerHTML = `Status: Unlocked until ${expiry.toLocaleString()}`;
        btn.disabled = false;
        btn.style.cursor = 'pointer';
      } else {
        el.innerHTML = '';
      }
    });
  }

  function addPurchaseRecord(user, days, price, expiry) {
    const purchases = JSON.parse(localStorage.getItem('purchases') || '[]');
    purchases.unshift({
      id: 'p_' + Date.now(),
      userEmail: user.email,
      userName: user.full_name || (user.firstName + ' ' + user.lastName),
      phone: user.phone,
      packageDays: days,
      amount: price,
      expiry: expiry.toISOString(),
      createdAt: new Date().toISOString()
    });
    localStorage.setItem('purchases', JSON.stringify(purchases));
  }

  function buyPackage(days) {
    const user = getCurrentUser();
    if (!user) { alert('Please login to buy packages'); window.location.href = 'login.html'; return; }

    const now = new Date();
    if (user.premiumExpiry) {
      const expiry = new Date(user.premiumExpiry);
      if (expiry > now && Number(user.premiumType) === Number(days)) {
        openPackagePhoto(days);
        return;
      }
    }

    user.balance = Number(user.balance || 0);
    const price = PRICES[days];
    if (user.balance >= price) {
      user.balance = user.balance - price;
      const expiry = new Date(); expiry.setDate(expiry.getDate() + Number(days));
      user.premiumExpiry = expiry.toISOString();
      user.premiumType = days;
      saveCurrentUser(user);
      addPurchaseRecord(user, days, price, expiry);
      alert('Purchase successful. Premium active until ' + expiry.toLocaleString());
      updateStatuses();
      window.dispatchEvent(new Event('storage'));
      return;
    }

    if (confirm('Insufficient balance. Go to Deposit and simulate payment?')) {
      localStorage.setItem('pendingPackage', JSON.stringify({ days, price }));
      window.location.href = 'deposit.html';
    }
  }

  function openPackagePhoto(days) {
    const posts = JSON.parse(localStorage.getItem('postList') || '[]');
    let related = posts.filter(p => p.type === 'premium' && String(p.attachPackage) === String(days));
    related.sort((a,b) => new Date(b.date) - new Date(a.date));
    if (!related.length) { alert('No photo posted for this package yet.'); return; }
    const latest = related[0];
    pkgModalImage.src = latest.photo;
    pkgModalDate.textContent = latest.date || '';
    modal.style.display = 'flex';
  }

  closePkgPhoto && (closePkgPhoto.onclick = () => { modal.style.display = 'none'; });

  buy1 && (buy1.onclick = () => buyPackage(1));
  buy3 && (buy3.onclick = () => buyPackage(3));
  buy7 && (buy7.onclick = () => buyPackage(7));
  buy30 && (buy30.onclick = () => buyPackage(30));

  updateStatuses();

  setInterval(() => {
    const user = getCurrentUser();
    if (!user) return;
    if (user.premiumExpiry) {
      const expiry = new Date(user.premiumExpiry);
      if (expiry <= new Date()) {
        user.premiumExpiry = null;
        user.premiumType = null;
        saveCurrentUser(user);
      }
    }
    updateStatuses();
  }, 60 * 1000);

  window.addEventListener('storage', (e) => {
    if (['currentUser', 'loggedUser', 'purchases', 'postList'].includes(e.key)) updateStatuses();
  });

  window.addEventListener('focus', updateStatuses);
});

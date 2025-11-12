(function(){
  document.addEventListener('DOMContentLoaded', () => {
    const adminFlag = localStorage.getItem('adminLoggedIn');
    if (!adminFlag) { alert('Admin not logged in. Redirecting to admin login.'); window.location.href = 'adminlogin.html' || 'login.html'; return; }

    const panels = Array.from(document.querySelectorAll('.admin-panel'));
    const navBtns = Array.from(document.querySelectorAll('.admin-nav'));
    const adminLogout = document.getElementById('adminLogout');

    const statUsers = document.getElementById('statUsers');
    const statDeposits = document.getElementById('statDeposits');
    const statPurchases = document.getElementById('statPurchases');
    const recentPosts = document.getElementById('recentPosts');

    const freeDesc = document.getElementById('freeDesc');
    const freePhotoInput = document.getElementById('freePhotoInput');
    const postFreeBtn = document.getElementById('postFreeBtn');
    const freeList = document.getElementById('freeList');

    const premDesc = document.getElementById('premDesc');
    const premPackage = document.getElementById('premPackage');
    const premPhotoInput = document.getElementById('premPhotoInput');
    const postPremBtn = document.getElementById('postPremBtn');
    const premList = document.getElementById('premList');

    const bgInput = document.getElementById('bgInput');
    const uploadBgBtn = document.getElementById('uploadBgBtn');
    const bgList = document.getElementById('bgList');

    const usersTableBody = document.querySelector('#usersTable tbody');
    const purchasesTableBody = document.querySelector('#purchasesTable tbody');

    function getUsers(){ return JSON.parse(localStorage.getItem('users') || '[]'); }
    function setUsers(u){ localStorage.setItem('users', JSON.stringify(u)); }
    function getPosts(){ return JSON.parse(localStorage.getItem('postList') || '[]'); }
    function setPosts(p){ localStorage.setItem('postList', JSON.stringify(p)); }
    function getBackgrounds(){ return JSON.parse(localStorage.getItem('backgrounds') || '[]'); }
    function setBackgrounds(b){ localStorage.setItem('backgrounds', JSON.stringify(b)); }
    function getPurchases(){ return JSON.parse(localStorage.getItem('purchases') || '[]'); }
    function setPurchases(p){ localStorage.setItem('purchases', JSON.stringify(p)); }

    window.openPanel = function(name){ panels.forEach(p => p.style.display = 'none'); const el = document.getElementById('panel-' + name); if (el) el.style.display = 'block'; };
    navBtns.forEach(btn => btn.onclick = ()=> openPanel(btn.dataset.panel));
    openPanel('overview');

    adminLogout && (adminLogout.onclick = ()=> { localStorage.removeItem('adminLoggedIn'); alert('Admin logged out.'); window.location.href = 'index.html'; });

    function renderOverview(){
      const users = getUsers();
      const deposits = JSON.parse(localStorage.getItem('pendingDeposits') || '[]');
      const purchases = getPurchases();
      const posts = getPosts();

      statUsers.textContent = users.length;
      statDeposits.textContent = deposits.filter(d=>d.status==='pending').length;
      statPurchases.textContent = purchases.length;

      const recent = posts.slice().sort((a,b)=> new Date(b.date) - new Date(a.date)).slice(0,6);
      recentPosts.innerHTML = '';
      recent.forEach(p => {
        const d = document.createElement('div'); d.className='post-card';
        d.style.marginTop='8px';
        d.innerHTML = `<strong>${p.type.toUpperCase()}</strong> <div style="opacity:0.85">${p.date}</div><p>${p.desc||''}</p>`;
        recentPosts.appendChild(d);
      });
    }
    renderOverview();

    postFreeBtn.onclick = () => {
      const desc = (freeDesc.value || '').trim();
      const file = freePhotoInput.files[0];
      if (!file) { alert('Please choose a photo to post'); return; }
      const reader = new FileReader();
      reader.onload = function(e){
        const imgData = e.target.result;
        const posts = getPosts();
        posts.unshift({ id: 'post_' + Date.now(), type: 'free', attachPackage: null, photo: imgData, desc: desc, date: new Date().toISOString() });
        setPosts(posts);
        freeDesc.value = ''; freePhotoInput.value = '';
        alert('Free post created.'); renderFreeList(); renderOverview(); window.dispatchEvent(new Event('storage'));
      };
      reader.readAsDataURL(file);
    };

    function renderFreeList(){
      const posts = getPosts().filter(p=>p.type==='free').sort((a,b)=> new Date(b.date) - new Date(a.date));
      freeList.innerHTML = '';
      posts.forEach(p => {
        const div = document.createElement('div'); div.className='post-card'; div.style.marginTop='8px';
        div.innerHTML = `<div style="display:flex;gap:12px;align-items:center"><img src="${p.photo}" style="width:120px;height:72px;object-fit:cover;border-radius:8px" /><div style="flex:1"><strong>${new Date(p.date).toLocaleString()}</strong><p style="margin-top:6px">${p.desc||''}</p></div><div style="display:flex;flex-direction:column;gap:6px"><button class="dashboard-btn viewPost" data-id="${p.id}">View</button><button class="backBtn deletePost" data-id="${p.id}">Delete</button></div></div>`;
        freeList.appendChild(div);
      });
      freeList.querySelectorAll('.viewPost').forEach(b => b.onclick = (e)=> viewPostById(b.dataset.id));
      freeList.querySelectorAll('.deletePost').forEach(b => b.onclick = (e)=> deletePostById(b.dataset.id));
    }

    postPremBtn.onclick = () => {
      const desc = (premDesc.value || '').trim();
      const pkg = premPackage.value || null;
      const file = premPhotoInput.files[0];
      if (!file) { alert('Please choose a photo to post'); return; }
      const reader = new FileReader();
      reader.onload = function(e){
        const imgData = e.target.result;
        const posts = getPosts();
        posts.unshift({ id: 'post_' + Date.now(), type: 'premium', attachPackage: pkg ? Number(pkg) : null, photo: imgData, desc: desc, date: new Date().toISOString() });
        setPosts(posts);
        premDesc.value = ''; premPhotoInput.value = ''; premPackage.value = '';
        alert('Premium post created.'); renderPremiumList(); renderOverview(); window.dispatchEvent(new Event('storage'));
      };
      reader.readAsDataURL(file);
    };

    function renderPremiumList(){
      const posts = getPosts().filter(p=>p.type==='premium').sort((a,b)=> new Date(b.date) - new Date(a.date));
      premList.innerHTML = '';
      posts.forEach(p => {
        const attach = p.attachPackage ? `Package ${p.attachPackage}d` : 'All premium';
        const div = document.createElement('div'); div.className='post-card'; div.style.marginTop='8px';
        div.innerHTML = `<div style="display:flex;gap:12px;align-items:center"><img src="${p.photo}" style="width:120px;height:72px;object-fit:cover;border-radius:8px" /><div style="flex:1"><strong>${attach} • ${new Date(p.date).toLocaleString()}</strong><p style="margin-top:6px">${p.desc||''}</p></div><div style="display:flex;flex-direction:column;gap:6px"><button class="dashboard-btn viewPost" data-id="${p.id}">View</button><button class="backBtn deletePost" data-id="${p.id}">Delete</button></div></div>`;
        premList.appendChild(div);
      });
      premList.querySelectorAll('.viewPost').forEach(b => b.onclick = ()=> viewPostById(b.dataset.id));
      premList.querySelectorAll('.deletePost').forEach(b => b.onclick = ()=> deletePostById(b.dataset.id));
    }

    function viewPostById(id) {
      const posts = getPosts();
      const p = posts.find(x => x.id === id);
      if (!p) return alert('Post not found');
      const overlay = document.createElement('div'); overlay.className='photo-modal-overlay';
      overlay.innerHTML = `<div class="photo-modal-content"><button class="close-photo">×</button><img src="${p.photo}"><p style="text-align:center;color:var(--text);margin-top:8px">${p.desc||''}<br>${new Date(p.date).toLocaleString()}</p></div>`;
      document.body.appendChild(overlay);
      overlay.querySelector('.close-photo').onclick = ()=> document.body.removeChild(overlay);
    }

    function deletePostById(id) {
      if (!confirm('Delete this post?')) return;
      let posts = getPosts();
      posts = posts.filter(x => x.id !== id);
      setPosts(posts);
      renderFreeList();
      renderPremiumList();
      renderOverview();
      window.dispatchEvent(new Event('storage'));
    }

    uploadBgBtn.onclick = () => {
      const file = bgInput.files[0];
      if (!file) { alert('Choose an image'); return; }
      const reader = new FileReader();
      reader.onload = function(e){
        const imgData = e.target.result;
        const bgs = getBackgrounds();
        const item = { id: 'bg_'+Date.now(), data: imgData, createdAt: new Date().toISOString() };
        bgs.unshift(item);
        setBackgrounds(bgs);
        bgInput.value = '';
        renderBgList();
        alert('Background uploaded. You can set it active for all pages.');
        window.dispatchEvent(new Event('storage'));
      };
      reader.readAsDataURL(file);
    };

    function renderBgList(){
      const bgs = getBackgrounds();
      const activeId = localStorage.getItem('activeBackground') || null;
      bgList.innerHTML = '';
      if (!bgs.length) { bgList.innerHTML = '<p>No backgrounds uploaded.</p>'; return; }
      bgs.forEach(bg => {
        const div = document.createElement('div'); div.className='post-card'; div.style.marginTop='8px';
        div.innerHTML = `<div style="display:flex;gap:12px;align-items:center"><img src="${bg.data}" style="width:120px;height:72px;object-fit:cover;border-radius:8px" /><div style="flex:1"><strong>${new Date(bg.createdAt).toLocaleString()}</strong></div><div style="display:flex;flex-direction:column;gap:6px"><button class="dashboard-btn setBg" data-id="${bg.id}">${bg.id === activeId ? 'Active' : 'Set Active'}</button><button class="backBtn delBg" data-id="${bg.id}">Delete</button></div></div>`;
        bgList.appendChild(div);
      });
      bgList.querySelectorAll('.setBg').forEach(b => b.onclick = () => {
        const id = b.dataset.id;
        localStorage.setItem('activeBackground', id);
        const img = getBackgrounds().find(x=>x.id===id);
        if(img) localStorage.setItem('activeBackgroundData', img.data);
        alert('Background set active. It will apply to all non-home pages.');
        renderBgList();
        window.dispatchEvent(new Event('storage'));
      });
      bgList.querySelectorAll('.delBg').forEach(b => b.onclick = () => {
        if (!confirm('Delete this background?')) return;
        let bgs = getBackgrounds();
        bgs = bgs.filter(x => x.id !== b.dataset.id);
        setBackgrounds(bgs);
        if (localStorage.getItem('activeBackground') === b.dataset.id) {
          localStorage.removeItem('activeBackground');
          localStorage.removeItem('activeBackgroundData');
        }
        renderBgList();
        window.dispatchEvent(new Event('storage'));
      });
    }

    function renderUsers(){
      const users = getUsers().slice().sort((a,b)=> (a.full_name||'').localeCompare(b.full_name||''));
      usersTableBody.innerHTML = '';
      users.forEach(u => {
        const tr = document.createElement('tr');
        const premium = (u.premiumExpiry && new Date(u.premiumExpiry) > new Date()) ? `${u.premiumType}d until ${new Date(u.premiumExpiry).toLocaleString()}` : 'Free';
        tr.innerHTML = `<td>${u.full_name||''}</td><td>${u.email}</td><td>${u.phone}</td><td>KES ${Number(u.balance||0).toLocaleString()}</td><td>${premium}</td><td><button class="dashboard-btn viewUser" data-email="${u.email}">Open</button><button class="backBtn creditUser" data-email="${u.email}">Credit</button><button class="backBtn activatePkg" data-email="${u.email}">Activate Package</button></td>`;
        usersTableBody.appendChild(tr);
      });

      usersTableBody.querySelectorAll('.viewUser').forEach(b => b.onclick = () => openUserDetail(b.dataset.email));
      usersTableBody.querySelectorAll('.creditUser').forEach(b => b.onclick = () => creditUserPrompt(b.dataset.email));
      usersTableBody.querySelectorAll('.activatePkg').forEach(b => b.onclick = () => activatePkgPrompt(b.dataset.email));
    }

    function openUserDetail(email){
      const users = getUsers();
      const u = users.find(x=>x.email === email);
      if (!u) return alert('User not found');
      alert(`User: ${u.full_name}\nEmail: ${u.email}\nPhone: ${u.phone}\nBalance: KES ${u.balance || 0}\nPremium: ${u.premiumType ? u.premiumType+'d until '+new Date(u.premiumExpiry).toLocaleString(): 'None'}`);
    }

    function creditUserPrompt(email){
      const amt = prompt('Enter amount to credit (KES):');
      if (!amt) return;
      const n = Number(amt);
      if (isNaN(n) || n <= 0) return alert('Invalid amount');
      const users = getUsers();
      const idx = users.findIndex(x=>x.email===email);
      if (idx === -1) return alert('User not found');
      users[idx].balance = Number(users[idx].balance || 0) + n;
      setUsers(users);
      alert('User credited KES ' + n);
      renderUsers();
      window.dispatchEvent(new Event('storage'));
    }

    function activatePkgPrompt(email){
      const days = prompt('Activate package for how many days? (1,3,7,30)');
      if (!days) return;
      const d = Number(days);
      if (![1,3,7,30].includes(d)) return alert('Invalid package days');
      const users = getUsers();
      const idx = users.findIndex(x=>x.email===email);
      if (idx === -1) return alert('User not found');
      const expiry = new Date(); expiry.setDate(expiry.getDate() + d);
      users[idx].premiumExpiry = expiry.toISOString();
      users[idx].premiumType = d;
      setUsers(users);

      const purchases = getPurchases();
      purchases.unshift({ id: 'p_' + Date.now(), userEmail: users[idx].email, userName: users[idx].full_name || '', phone: users[idx].phone, packageDays: d, amount: null, expiry: expiry.toISOString(), createdAt: new Date().toISOString(), approvedBy: 'admin' });
      setPurchases(purchases);

      alert('Package activated for user until ' + expiry.toLocaleString());
      renderUsers();
      renderPurchases();
      window.dispatchEvent(new Event('storage'));
    }

    function renderPurchases(){
      const purchases = getPurchases().slice().sort((a,b)=> new Date(b.createdAt) - new Date(a.createdAt));
      purchasesTableBody.innerHTML = '';
      purchases.forEach(p => {
        const tr = document.createElement('tr');
        tr.innerHTML = `<td>${p.userName||''}</td><td>${p.userEmail}</td><td>${p.packageDays || '-'}</td><td>${p.amount ? 'KES '+Number(p.amount).toLocaleString() : '-'}</td><td>${p.expiry ? new Date(p.expiry).toLocaleString() : '-'}</td><td>${new Date(p.createdAt).toLocaleString()}</td>`;
        purchasesTableBody.appendChild(tr);
      });
    }

    function deletePostByIdPublic(id) {
      let posts = getPosts();
      posts = posts.filter(x => x.id !== id);
      setPosts(posts);
      renderFreeList(); renderPremiumList(); renderOverview();
    }

    function initialRenderAll(){
      renderFreeList();
      renderPremiumList();
      renderBgList();
      renderUsers();
      renderPurchases();
      renderOverview();
    }
    initialRenderAll();

    window.addEventListener('storage', (e)=> {
      if (['users','postList','backgrounds','purchases','pendingDeposits'].includes(e.key)) initialRenderAll();
    });

    window.deletePostById = deletePostByIdPublic;
  });
})();

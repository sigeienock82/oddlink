document.addEventListener('DOMContentLoaded', () => {
  const gallery = document.getElementById('gallery');
  const filterBtns = Array.from(document.querySelectorAll('.filterBtn'));
  const photoModal = document.getElementById('photoModal');
  const closePhoto = document.getElementById('closePhoto');
  const photoModalImg = document.getElementById('photoModalImg');
  const photoModalMeta = document.getElementById('photoModalMeta');

  function fetchPosts(){ return JSON.parse(localStorage.getItem('postList') || '[]'); }

  function render(filter = 'all') {
    const posts = fetchPosts();
    posts.sort((a,b) => new Date(b.date) - new Date(a.date));

    let list = posts.slice();
    if(filter && filter !== 'all') {
      if(filter === 'free') list = list.filter(p => p.type === 'free');
      else list = list.filter(p => p.type === 'premium' && String(p.attachPackage) === String(filter));
    }

    gallery.innerHTML = '';
    if(!list.length){
      gallery.innerHTML = '<p style="grid-column:1/-1;text-align:center;opacity:0.9">No posts found for this category.</p>';
      return;
    }

    list.forEach(p => {
      const card = document.createElement('div');
      card.className = 'post-card';
      const attachLabel = p.type === 'premium' ? `<div style="font-weight:800;margin-bottom:6px">Premium${p.attachPackage ? ' • '+p.attachPackage+'d' : ''}</div>` : '<div style="font-weight:700;margin-bottom:6px">Free</div>';
      card.innerHTML = `
        <div style="height:160px;overflow:hidden;border-radius:10px">
          <img src="${p.photo}" style="width:100%;height:100%;object-fit:cover" alt="post image" />
        </div>
        <div style="margin-top:8px">
          ${attachLabel}
          <div style="opacity:0.9;font-size:0.95rem">${p.desc ? escapeHtml(p.desc) : ''}</div>
          <div style="opacity:0.7;margin-top:6px;font-size:0.85rem">${new Date(p.date).toLocaleString()}</div>
          <div style="margin-top:8px;display:flex;gap:8px">
            <button class="big-btn viewBtn">View</button>
          </div>
        </div>`;
      gallery.appendChild(card);
      card.querySelector('.viewBtn').onclick = () => openModal(p);
    });
  }

  function escapeHtml(str){ if(!str) return ''; return String(str).replace(/[&<>"']/g, s => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":"&#39;"}[s])); }

  function openModal(post){
    photoModalImg.src = post.photo;
    photoModalMeta.textContent = `${post.type === 'premium' ? 'Premium' : 'Free'} ${post.attachPackage ? ' • '+post.attachPackage+'d' : ''} — ${new Date(post.date).toLocaleString()}`;
    photoModal.style.display = 'flex';
    photoModalImg.style.cursor = 'zoom-in';
    photoModalImg.onclick = () => {
      const isZoomed = photoModalImg.style.transform === 'scale(1.8)';
      photoModalImg.style.transform = isZoomed ? 'scale(1)' : 'scale(1.8)';
      photoModalImg.style.transition = 'transform .25s ease';
    };
  }

  closePhoto && (closePhoto.onclick = () => { photoModal.style.display = 'none'; photoModalImg.style.transform = 'scale(1)'; });

  filterBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      filterBtns.forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      render(btn.dataset.filter);
    });
  });

  render('all');

  window.addEventListener('storage', (e) => {
    if (e.key === 'postList' || e.key === 'backgrounds' || e.key === 'activeBackground') {
      render(document.querySelector('.filterBtn.active') ? document.querySelector('.filterBtn.active').dataset.filter : 'all');
    }
  });
});

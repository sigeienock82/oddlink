// Handle side menu toggling
document.addEventListener('DOMContentLoaded', () => {
  const openMenuBtn = document.getElementById('openMenu');
  const closeMenuBtn = document.getElementById('closeMenu');
  const sideMenu = document.getElementById('sideMenu');

  if(openMenuBtn) openMenuBtn.onclick = () => sideMenu.classList.add('open');
  if(closeMenuBtn) closeMenuBtn.onclick = () => sideMenu.classList.remove('open');

  const themeBtn = document.getElementById('themeToggleMenu');
  if(themeBtn) themeBtn.onclick = () => document.body.classList.toggle('light-theme');
});





// Store all photos with history.
let packagePhotos = JSON.parse(localStorage.getItem("packagePhotos")) || {
    "1day":   { current: null, history: [] },
    "3days":  { current: null, history: [] },
    "7days":  { current: null, history: [] },
    "30days": { current: null, history: [] }
};

function savePackagePhotos() {
    localStorage.setItem("packagePhotos", JSON.stringify(packagePhotos));
}

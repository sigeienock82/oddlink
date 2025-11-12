/* global.js — menu, theme, apply active background across pages */

function openMenu() { document.getElementById("sideMenu").classList.add("open"); }
function closeMenu(){ document.getElementById("sideMenu").classList.remove("open"); }

function toggleTheme(){
  const isLight = document.body.classList.toggle('light-theme');
  localStorage.setItem('secOddsTheme', isLight ? 'light' : 'dark');
}

// Apply persisted theme & background early
(function(){
  const saved = localStorage.getItem('secOddsTheme');
  if(saved === 'light') document.body.classList.add('light-theme');

  function applyActiveBackground(){
    try {
      const data = localStorage.getItem('activeBackgroundData');
      if(data && document && !document.body.classList.contains('home')) {
        document.body.style.backgroundImage = `url('${data}')`;
        document.body.style.backgroundSize = 'cover';
        document.body.style.backgroundRepeat = 'no-repeat';
        document.body.style.backgroundPosition = 'center center';
      } else {
        // keep CSS default gradient
      }
    } catch(e){
      console.error('applyActiveBackground error', e);
    }
  }

  window.addEventListener('DOMContentLoaded', applyActiveBackground);
  window.addEventListener('storage', function(e){
    if(e.key === 'activeBackground' || e.key === 'activeBackgroundData' || e.key === 'backgrounds') applyActiveBackground();
  });
})();

// Close menu when clicking outside
document.addEventListener("click", function (e) {
  const menu = document.getElementById("sideMenu");
  const toggle = document.querySelector(".menu-toggle");
  if (!menu || !toggle) return;
  const isMenuOpen = menu.classList.contains("open");
  const clickedInsideMenu = menu.contains(e.target);
  const clickedToggleButton = toggle.contains(e.target);
  if (isMenuOpen && !clickedInsideMenu && !clickedToggleButton) closeMenu();
});

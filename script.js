// script.js
// Enhance pixel-art style navigation interaction
// Smooth scrolling for nav links + pixel effect

document.addEventListener('DOMContentLoaded', () => {
  document.querySelectorAll('nav a').forEach(link => {
    link.addEventListener('click', e => {
      e.preventDefault();
      // Pixel scale animation
      link.style.transform = 'scale(0.92)';
      link.style.boxShadow = '0 0 0 4px #8be9fd, 0 0 8px 2px #ffb86c';
      setTimeout(() => {
        link.style.transform = '';
        link.style.boxShadow = '';
      }, 120);
      const target = document.querySelector(link.getAttribute('href'));
      if (target) target.scrollIntoView({ behavior: 'smooth' });
    });
  });
});
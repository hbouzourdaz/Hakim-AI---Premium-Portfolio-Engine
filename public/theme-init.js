(function() {
  try {
    const savedMode = localStorage.getItem('darkMode');
    if (savedMode === 'false') {
      document.documentElement.classList.remove('dark');
    } else {
      document.documentElement.classList.add('dark');
    }
  } catch (e) {}
})();

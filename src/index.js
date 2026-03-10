if ('serviceWorker' in navigator) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('/service-worker.js')
      .then(reg => console.log('PWA Ready:', reg.scope))
      .catch(err => console.log('PWA Fail:', err));
  });
}
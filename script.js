// Native page scrolling remains untouched. Decorations follow scroll in both directions.
(() => {
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  const opening = document.querySelector('.opening');
  const leftDoor = document.querySelector('.door-left');
  const rightDoor = document.querySelector('.door-right');
  const seal = document.querySelector('.seal');
  const hint = document.querySelector('.scroll-invitation');
  const reveals = [...document.querySelectorAll('.reveal')];
  const clamp = value => Math.min(1, Math.max(0, value));
  let queued = false;
  let observer;

  function renderDoors() {
    queued = false;
    if (reducedMotion.matches) return;
    const distance = opening.offsetHeight - window.innerHeight;
    const progress = clamp(-opening.getBoundingClientRect().top / Math.max(distance * .83, 1));
    const eased = 1 - Math.pow(1 - progress, 3);
    leftDoor.style.transform = `perspective(900px) rotateY(${-104 * eased}deg)`;
    rightDoor.style.transform = `perspective(900px) rotateY(${104 * eased}deg)`;
    leftDoor.style.opacity = rightDoor.style.opacity = String(1 - clamp((progress - .78) / .22));
    seal.style.opacity = String(1 - clamp(progress * 5));
    seal.style.transform = `translate(-50%, -50%) scale(${1 - progress * .08})`;
    hint.style.opacity = String(1 - clamp(progress * 4));
  }

  function requestRender() {
    if (!queued) {
      queued = true;
      window.requestAnimationFrame(renderDoors);
    }
  }

  function configureMotion() {
    observer?.disconnect();
    document.documentElement.classList.remove('motion-ready');
    if (!reducedMotion.matches && 'IntersectionObserver' in window) {
      observer = new IntersectionObserver(entries => {
        entries.forEach(entry => {
          // Reset only after leaving the viewport, never while guests read the text.
          entry.target.classList.toggle('is-visible', entry.isIntersecting);
        });
      }, { threshold: 0, rootMargin: '0px 0px -24px 0px' });
      reveals.forEach(element => observer.observe(element));
      document.documentElement.classList.add('motion-ready');
    }
    requestRender();
  }

  window.addEventListener('scroll', requestRender, { passive: true });
  window.addEventListener('resize', requestRender, { passive: true });
  reducedMotion.addEventListener('change', configureMotion);
  configureMotion();
})();

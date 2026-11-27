const projects = [...document.querySelectorAll('.project')];
const filterButtons = [...document.querySelectorAll('.filter')];
const result = document.querySelector('#dispatch-result');
const surpriseButtons = [
  document.querySelector('#surprise-top'),
  document.querySelector('#surprise-main'),
].filter(Boolean);

const updateClock = () => {
  const clock = document.querySelector('#local-time');
  if (!clock) return;
  const time = new Intl.DateTimeFormat('tr-TR', {
    timeZone: 'Europe/Istanbul',
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
  }).format(new Date());
  clock.textContent = `İST — ${time}`;
};

updateClock();
setInterval(updateClock, 30_000);

filterButtons.forEach((button) => {
  button.addEventListener('click', () => {
    const filter = button.dataset.filter;

    filterButtons.forEach((item) => {
      const active = item === button;
      item.classList.toggle('is-active', active);
      item.setAttribute('aria-pressed', String(active));
    });

    projects.forEach((project) => {
      const categories = project.dataset.category.split(' ');
      project.classList.toggle('is-hidden', filter !== 'all' && !categories.includes(filter));
    });
  });
});

const pickProject = () => {
  const visibleProjects = projects.filter((project) => !project.classList.contains('is-hidden'));
  const chosen = visibleProjects[Math.floor(Math.random() * visibleProjects.length)];
  if (!chosen) return;

  const title = chosen.dataset.title;
  if (result) {
    result.classList.add('is-picked');
    result.innerHTML = `<span>SEÇİLDİ</span><strong>${title}</strong>`;
  }

  chosen.animate(
    [
      { transform: 'translateY(0)', boxShadow: '0 0 0 #0d0d0d' },
      { transform: 'translateY(-10px)', boxShadow: '10px 10px 0 #0d0d0d' },
      { transform: 'translateY(0)', boxShadow: '0 0 0 #0d0d0d' },
    ],
    { duration: 700, easing: 'ease-out' },
  );

  window.setTimeout(() => {
    window.open(chosen.dataset.url, '_blank', 'noopener,noreferrer');
  }, 650);
};

surpriseButtons.forEach((button) => button.addEventListener('click', pickProject));

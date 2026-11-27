const projects = [...document.querySelectorAll('.project')];
const collectionCount = String(projects.length).padStart(2, '0');
document.querySelectorAll('[data-collection-count]').forEach((counter) => {
  counter.textContent = collectionCount;
});
document.querySelector('.progress-track')?.style.setProperty('--collection-progress', `${Math.min(projects.length, 100)}%`);

const filterButtons = [...document.querySelectorAll('.filter')];
const result = document.querySelector('#dispatch-result');
const surpriseButtons = [
  document.querySelector('#surprise-top'),
  document.querySelector('#surprise-main'),
].filter(Boolean);

const clock = document.querySelector('#local-time');
const clockHours = document.querySelector('#clock-hours');
const clockMinutes = document.querySelector('#clock-minutes');
const istanbulTime = new Intl.DateTimeFormat('tr-TR', {
  timeZone: 'Europe/Istanbul',
  hour: '2-digit',
  minute: '2-digit',
  hour12: false,
});

const updateClock = () => {
  const time = istanbulTime.format(new Date());
  if (clock.dateTime === time) return;

  const [hours, minutes] = time.split(':');
  clock.dateTime = time;
  clockHours.textContent = hours;
  clockMinutes.textContent = minutes;
};

if (clock && clockHours && clockMinutes) {
  updateClock();
  setInterval(updateClock, 1_000);
}

const matchesFilter = (project, filter) => (
  filter === 'all' || project.dataset.category.split(' ').includes(filter)
);

filterButtons.forEach((button) => {
  const filter = button.dataset.filter;
  const matchingProjects = new Set(projects.filter((project) => matchesFilter(project, filter)));
  button.querySelector('span').textContent = String(matchingProjects.size).padStart(2, '0');

  button.addEventListener('click', () => {
    filterButtons.forEach((item) => {
      const active = item === button;
      item.classList.toggle('is-active', active);
      item.setAttribute('aria-pressed', String(active));
    });

    projects.forEach((project) => {
      project.classList.toggle('is-hidden', !matchingProjects.has(project));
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

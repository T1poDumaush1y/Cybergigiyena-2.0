const scenarios = [
  { id: 'email-phishing', name: 'Фишинг в почте', description: 'Письма от имени банка, сервиса или коллеги с опасной ссылкой либо вложением.', glyph: '✉', color: '#69c8ff', visual: 'mail' },
  { id: 'smishing', name: 'Смишинг', description: 'Срочные SMS и сообщения в мессенджерах: «посылка», «штраф» или «подтвердите вход».', glyph: '▣', color: '#9fa7ff', visual: 'sms' },
  { id: 'vishing', name: 'Вишинг', description: 'Звонки «из службы безопасности», где торопят назвать код или установить приложение.', glyph: '◖◗', color: '#55e4d3', visual: 'call' },
  { id: 'spear-phishing', name: 'Целевой фишинг', description: 'Персональная атака: злоумышленник изучает человека, команду или организацию.', glyph: '⌁', color: '#ffb15b', visual: 'target' },
  { id: 'whaling', name: 'Уэйлинг', description: 'Обман руководителей и тех, кто принимает важные финансовые решения.', glyph: '◒', color: '#ff7896', visual: 'whale' },
  { id: 'social-media-phishing', name: 'Фишинг в соцсетях', description: 'Фальшивые аккаунты, розыгрыши и личные сообщения с просьбой перейти по ссылке.', glyph: '@', color: '#c385ff', visual: 'social' },
  { id: 'quishing', name: 'Квишинг', description: 'QR-коды на афишах, чеках и в письмах, ведущие на поддельные страницы.', glyph: '▦', color: '#62dc8a', visual: 'qr' },
  { id: 'pharming', name: 'Фарминг', description: 'Незаметная подмена адреса или сайта, даже если вы ввели привычный домен.', glyph: '⌘', color: '#6ee2e8', visual: 'dns' },
];

const grid = document.querySelector('.scenario-grid');
const cardTemplate = document.querySelector('#scenario-card-template');

scenarios.forEach((scenario, index) => {
  const card = cardTemplate.content.cloneNode(true);
  const article = card.querySelector('.scenario-card');
  article.dataset.simulationId = scenario.id;
  article.style.setProperty('--accent', scenario.color);
  card.querySelector('.card-index').textContent = String(index + 1).padStart(2, '0');
  card.querySelector('.card-glyph').textContent = scenario.glyph;
  card.querySelector('h3').textContent = scenario.name;
  card.querySelector('.card-main p').textContent = scenario.description;
  card.querySelector('.card-visual').dataset.kind = scenario.visual;
  grid.append(card);
});

const canvas = document.querySelector('.matrix-canvas');
const context = canvas.getContext('2d', { alpha: false });
const toggle = document.querySelector('.motion-toggle');
const motionLabel = document.querySelector('.motion-label');
const motionIcon = document.querySelector('.motion-icon');
const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
let animationFrame;
let isPaused = reduceMotion.matches;
let columns = [];
let frame = 0;

function fitCanvas() {
  const scale = Math.min(window.devicePixelRatio || 1, 1.5);
  canvas.width = Math.floor(canvas.clientWidth * scale);
  canvas.height = Math.floor(canvas.clientHeight * scale);
  context.setTransform(scale, 0, 0, scale, 0, 0);
  const count = Math.ceil(canvas.clientWidth / 25);
  columns = Array.from({ length: count }, () => Math.random() * -canvas.clientHeight / 22);
}

function drawMatrix() {
  const width = canvas.clientWidth;
  const height = canvas.clientHeight;
  context.fillStyle = 'rgba(4, 18, 35, 0.14)';
  context.fillRect(0, 0, width, height);
  context.font = '19px "IBM Plex Mono", monospace';
  context.textBaseline = 'top';
  const code = '01';
  columns.forEach((drop, index) => {
    const y = Math.floor(drop) * 22;
    const x = index * 25 + 2;
    const intensity = 0.35 + ((index * 19 + frame) % 45) / 100;
    context.fillStyle = `rgba(89, 190, 255, ${intensity})`;
    context.fillText(code[(index + frame) % 2], x, y);
    columns[index] += 0.055 + (index % 6) * 0.01;
    if (y > height && Math.random() > 0.97) columns[index] = -Math.random() * 22;
  });
  frame += 1;
  if (!isPaused) animationFrame = requestAnimationFrame(drawMatrix);
}

function setMotionState(paused) {
  isPaused = paused;
  cancelAnimationFrame(animationFrame);
  toggle.setAttribute('aria-pressed', String(paused));
  motionLabel.textContent = paused ? 'Включить анимацию' : 'Пауза анимации';
  motionIcon.textContent = paused ? '▶' : 'Ⅱ';
  if (!paused) drawMatrix();
}

toggle.addEventListener('click', () => setMotionState(!isPaused));
reduceMotion.addEventListener('change', ({ matches }) => setMotionState(matches));
window.addEventListener('resize', () => {
  cancelAnimationFrame(animationFrame);
  fitCanvas();
  if (!isPaused) drawMatrix();
}, { passive: true });

fitCanvas();
context.fillStyle = '#061526';
context.fillRect(0, 0, canvas.clientWidth, canvas.clientHeight);
if (!isPaused) drawMatrix();
else setMotionState(true);

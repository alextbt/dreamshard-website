{
const $ = id => document.getElementById(id);
const root = document.documentElement;
const calm = matchMedia('(prefers-reduced-motion: reduce)');
const say = (fr, en) => root.lang === 'fr' ? fr : en;

/* Langue */
$('lang').addEventListener('click', () => {
  root.lang = root.lang === 'fr' ? 'en' : 'fr';
  try { localStorage.setItem('ds-lang', root.lang); } catch (e) {}
});

/* Logo du jeu : 40 images de 420 x 150, 4 par ligne, dont on ne montre que les lettres. */
const loop = new Image();
loop.onload = () => {
  const c = document.createElement('canvas'), g = c.getContext('2d');
  c.width = 400; c.height = 112; c.style.cssText = 'display:block;width:108.1%;margin-left:-4.05%;image-rendering:pixelated';
  const draw = f => { g.clearRect(0, 0, 400, 112); g.drawImage(loop, f % 4 * 420 + 8, (f / 4 | 0) * 150 + 17, 400, 112, 0, 0, 400, 112); };
  draw(0);
  $('logo').style.background = 'none'; $('logo').style.aspectRatio = 'auto'; $('logo').append(c);
  let f = 0;
  setInterval(() => { if (!calm.matches && scrollY < innerHeight) draw(f = (f + 1) % 40); }, 90);
};
loop.src = 'img/logo-loop.webp';

/* S'endormir, se réveiller : les paupières se ferment, le monde change, elles se rouvrent. */
const view = document.querySelector('.view');
$('sleep').addEventListener('click', () => {
  if (view.classList.contains('shut')) return;
  view.classList.add('shut');
  setTimeout(() => {
    const dream = document.body.dataset.world === 'awake';
    document.body.dataset.world = dream ? 'dream' : 'awake';
    $('sleep').setAttribute('aria-pressed', dream);
    view.classList.remove('shut');
  }, calm.matches ? 0 : 520);
});

/* Le duel. Délais du jeu : parade 0,16 s, parade parfaite 0,06 s avant l'impact. */
const PARRY = 160, PERFECT = 60, FLIGHTS = [820, 640, 720], WINDUP = 520;
const duel = $('duel'), sol = $('dsol'), fx = $('dfx'), pawn = $('dpawn'), lance = $('dlance'), ring = $('dring'), btn = $('parry');
let scale = 3, on = false, pressed = -1, timer = 0;
const fit = new ResizeObserver(() => { scale = Math.max(1.5, Math.round(duel.clientWidth / 380 * 2) / 2); duel.style.setProperty('--d', scale); });
fit.observe(duel);
const pose = (el, name, frames, frame) => {
  el.style.setProperty('--s', `url(img/${name}.png)`); el.style.setProperty('--n', frames);
  el.style.backgroundPositionX = -frame * 96 * scale + 'px';
};
const wait = ms => new Promise(r => setTimeout(r, ms));
const play = async (el, name, frames, ms) => { for (let i = 0; i < frames; i++) { pose(el, name, frames, i); await wait(ms); } };
for (const n of ['sol-parry', 'sol-hurt', 'pawn-throw']) new Image().src = `img/${n}.png`;
let tick = 0;
setInterval(() => { if (calm.matches) return; tick++; if (!sol.busy) pose(sol, 'sol-idle', 6, tick % 6); if (!pawn.busy) pose(pawn, 'pawn-idle', 4, tick % 4); }, 180);

const act = async (el, ...a) => { el.busy = true; await play(el, ...a); el.busy = false; };
function answer() {
  if (!on || pressed >= 0) return;
  pressed = performance.now();
  act(sol, 'sol-parry', 6, 55);
}
function fly(ms) {
  return new Promise(done => {
    const box = duel.getBoundingClientRect(), s = sol.getBoundingClientRect(), p = pawn.getBoundingClientRect();
    const y = s.top - box.top + s.height * .45, x0 = p.left - box.left, x1 = s.left - box.left + s.width * .62;
    const start = performance.now();
    lance.hidden = ring.hidden = false;
    const step = now => {
      const t = Math.min(1, Math.max(0, (now - start) / ms));
      lance.style.transform = `translate(${x0 + (x1 - x0) * t}px,${y - 8 * scale}px)`;
      ring.style.transform = `translate(${x1 - 60}px,${y - 60}px) rotate(45deg) scale(${.35 + 1.5 * (1 - t)})`;
      if (t < 1) return requestAnimationFrame(step);
      lance.hidden = ring.hidden = true;
      done(pressed < 0 ? Infinity : now - pressed);
    };
    requestAnimationFrame(step);
  });
}
async function fight() {
  let good = 0, perfect = 0;
  btn.innerHTML = say('Parer', 'Parry'); btn.dataset.state = 'fight';
  $('dsay').textContent = say('Prépare-toi', 'Get ready');
  await wait(900);
  for (const ms of FLIGHTS) {
    $('dsay').textContent = '';
    pressed = -1;
    pawn.busy = true;
    for (let i = 0; i < 4; i++) { pose(pawn, 'pawn-throw', 6, i); await wait(WINDUP / 4); }
    pose(pawn, 'pawn-throw', 6, 4);
    on = true;
    const age = await fly(ms);
    on = false;
    if (age <= PARRY) {
      good++; if (age <= PERFECT) perfect++;
      $('dsay').textContent = age <= PERFECT ? say('Parade parfaite !', 'Perfect parry!') : say('Paré !', 'Parried!');
      fx.hidden = false; pose(fx, 'sol-parry-fx', 6, 2); await wait(120); pose(fx, 'sol-parry-fx', 6, 3); await wait(90); fx.hidden = true;
    } else {
      $('dsay').textContent = age === Infinity ? say('Touché.', 'Hit.') : say('Trop tôt.', 'Too early.');
      while (sol.busy) await wait(20);
      await act(sol, 'sol-hurt', 3, 90);
    }
    pawn.busy = false;
    await wait(650);
  }
  $('dsay').textContent = perfect === 3 ? say('Trois parades parfaites. Le pion est vexé.', 'Three perfect parries. The pawn is offended.')
    : good === 3 ? say('Rien n’est passé.', 'Nothing got through.')
    : good ? say(`${good} sur 3. Le pion reste poli.`, `${good} out of 3. The pawn stays polite.`)
    : say('0 sur 3. Le pion s’excuse.', '0 out of 3. The pawn apologises.');
  btn.innerHTML = say('Recommencer', 'Try again'); btn.dataset.state = '';
}
/* pointerdown et keydown : la parade compte à l'appui, pas au relâchement. */
duel.addEventListener('pointerdown', () => { if (btn.dataset.state === 'fight') answer(); });
btn.addEventListener('keydown', e => { if (btn.dataset.state === 'fight' && !e.repeat && (e.key === ' ' || e.key === 'Enter')) { e.preventDefault(); answer(); } });
btn.addEventListener('click', () => { if (btn.dataset.state !== 'fight') fight(); });

/* Lieux */
const reel = $('reel');
const slide = d => reel.scrollBy({ left: d * (reel.firstElementChild.offsetWidth + 20), behavior: calm.matches ? 'auto' : 'smooth' });
$('prev').addEventListener('click', () => slide(-1));
$('next').addEventListener('click', () => slide(1));
reel.addEventListener('keydown', e => { const d = { ArrowLeft: -1, ArrowRight: 1 }[e.key]; if (d) { e.preventDefault(); slide(d); } });

/* Bêta et liens : tout vient de config.js. Rien ne s'affiche sans adresse. */
const fill = (box, map, cls) => { for (const [name, url] of Object.entries(map)) if (url) { const a = document.createElement('a'); a.href = url; a.textContent = name; a.className = cls; box.append(a); } };
fill($('downloads'), SITE.downloads, 'btn');
fill($('links'), SITE.links, 'link');
$('proof').textContent = [SITE.version && 'Version ' + SITE.version, SITE.sha256 && 'SHA-256 : ' + SITE.sha256].filter(Boolean).join(' · ');
if (SITE.betaOpen && $('downloads').children.length) { $('closed').hidden = true; $('open').hidden = false; }

/* Contact : le site n'envoie rien lui-même, il ouvre l'application de mail du visiteur. */
$('address').textContent = SITE.contact;
$('address').href = 'mailto:' + SITE.contact;
$('copy').addEventListener('click', async () => {
  try { await navigator.clipboard.writeText(SITE.contact); $('told').textContent = say('Adresse copiée.', 'Address copied.'); }
  catch (e) { getSelection().selectAllChildren($('address')); $('told').textContent = say('Adresse sélectionnée, il reste à la copier.', 'Address selected, ready to copy.'); }
});
$('write').addEventListener('submit', e => {
  e.preventDefault();
  const part = id => encodeURIComponent($(id).value.trim().replace(/\r?\n/g, '\r\n'));
  location.href = `mailto:${SITE.contact}?subject=${part('subject')}&body=${part('message')}`;
  $('told').textContent = say('Vérifie le message dans ton application de mail, puis envoie-le. Si rien ne s’ouvre, copie l’adresse.', 'Check the message in your mail app, then send it. If nothing opens, copy the address.');
});
}

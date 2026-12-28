// Put your real email here (and in index.html, Contact section)
const MY_EMAIL = "your-email@example.com";

document.documentElement.classList.add("js");
const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;

// Mobile menu
const burger = document.querySelector(".burger");
const nav = document.querySelector("#menu");
function setMenu(open) {
  nav.classList.toggle("open", open);
  burger.setAttribute("aria-expanded", open);
  burger.setAttribute("aria-label", open ? "Close menu" : "Open menu");
}
burger.addEventListener("click", () => setMenu(!nav.classList.contains("open")));
nav.addEventListener("click", e => { if (e.target.closest("a")) setMenu(false); });
addEventListener("keydown", e => { if (e.key === "Escape") setMenu(false); });

// Highlight the section you are reading
const sections = [...document.querySelectorAll("main section")];
const links = [...nav.querySelectorAll("a")];
function highlight() {
  let current = sections[0].id;
  sections.forEach(s => { if (s.getBoundingClientRect().top < innerHeight * 0.4) current = s.id; });
  if (innerHeight + scrollY >= document.body.scrollHeight - 5) current = "contact";
  links.forEach(a => a.classList.toggle("active", a.hash === "#" + current));
}
addEventListener("scroll", highlight, { passive: true });
highlight();

// Scroll reveal
if (!calm && "IntersectionObserver" in window) {
  const watcher = new IntersectionObserver(entries => entries.forEach(en => {
    if (en.isIntersecting) { en.target.classList.remove("hide"); watcher.unobserve(en.target); }
  }), { rootMargin: "0px 0px -60px 0px" });
  document.querySelectorAll(".reveal").forEach(el => { el.classList.add("hide"); watcher.observe(el); });
}

// Messages for links you have not filled in yet
const toast = document.querySelector("#toast");
let timer;
function showToast(text) {
  toast.textContent = text;
  toast.classList.add("show");
  clearTimeout(timer);
  timer = setTimeout(() => toast.classList.remove("show"), 3000);
}
document.querySelectorAll("[data-placeholder]").forEach(a => a.addEventListener("click", e => {
  if (a.getAttribute("href") === "#") {
    e.preventDefault();
    showToast("Add your " + a.dataset.placeholder + " in index.html");
  }
}));

// Contact form: opens the visitor's email app (no server needed)
document.querySelector("#form").addEventListener("submit", e => {
  e.preventDefault();
  const status = document.querySelector("#status");
  if (MY_EMAIL.endsWith("@example.com")) {
    status.textContent = "Not sent. The site owner still needs to add a real email address.";
    return;
  }
  const d = new FormData(e.target);
  const subject = encodeURIComponent("Portfolio message from " + d.get("name"));
  const body = encodeURIComponent(d.get("message") + "\n\nReply to: " + d.get("email"));
  location.href = `mailto:${MY_EMAIL}?subject=${subject}&body=${body}`;
  status.textContent = "Press send in your email app to deliver the message.";
});

document.querySelector("#year").textContent = new Date().getFullYear();

// Background: slowly shifting "eclipse" rings that lean toward your pointer
const canvas = document.querySelector("#rings");
const ctx = canvas.getContext("2d");
let w, h, mx = 0, my = 0, visible = true;

function resize() {
  const dpr = Math.min(devicePixelRatio || 1, 2);
  w = canvas.clientWidth;
  h = canvas.clientHeight;
  canvas.width = w * dpr;
  canvas.height = h * dpr;
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  draw(0);
}

function draw(time) {
  const t = time / 2500;
  const base = Math.min(w, h) * 0.22;
  ctx.clearRect(0, 0, w, h);
  for (let i = 0; i < 16; i++) {
    ctx.beginPath();
    for (let a = 0; a <= Math.PI * 2 + 0.05; a += 0.05) {
      const r = base + i * 18 + Math.sin(a * 3 + t + i * 0.35) * (6 + i * 1.5);
      const x = w / 2 + mx * i * 2 + Math.cos(a) * r;
      const y = h / 2 + my * i * 2 + Math.sin(a) * r;
      a ? ctx.lineTo(x, y) : ctx.moveTo(x, y);
    }
    ctx.strokeStyle = `rgba(255,255,255,${0.4 - i * 0.023})`;
    ctx.stroke();
  }
}

function loop(time) {
  if (visible) draw(time);
  requestAnimationFrame(loop);
}

addEventListener("resize", resize);
addEventListener("pointermove", e => {
  if (calm) return;
  mx = e.clientX / innerWidth - 0.5;
  my = e.clientY / innerHeight - 0.5;
});
if ("IntersectionObserver" in window) {
  new IntersectionObserver(([en]) => { visible = en.isIntersecting; }).observe(canvas);
}
resize();
if (!calm) requestAnimationFrame(loop);

// Headline letters fly up one by one
const title = document.querySelector("h1");
if (!calm) {
  title.setAttribute("aria-label", title.textContent);
  title.innerHTML = [...title.textContent].map((c, i) =>
    `<span class="ch" aria-hidden="true"><i style="--n:${i}">${c}</i></span>`).join("");
}

// Giant text strip that slides as you scroll
const strip = document.querySelector(".marquee p");
strip.textContent = "Less color. More character. ✦ ".repeat(6);

// Projects: scrolling down moves the cards sideways (large screens only)
const projects = document.querySelector("#projects");
const box = document.createElement("div");
box.className = "pin-box";
box.append(...projects.children);
projects.append(box);
const row = projects.querySelector(".grid");
let distance = 0;

function setupPin() {
  const on = !calm && innerWidth > 760 && innerHeight >= 700;
  projects.classList.toggle("pin", on);
  row.style.transform = "";
  projects.style.height = "";
  distance = on ? Math.max(0, row.scrollWidth - innerWidth * 0.9) : 0;
  if (on) projects.style.height = distance + innerHeight + "px";
  move();
}

function move() {
  if (calm) return;
  strip.style.transform = `translateX(${-(scrollY * 0.6) % (strip.scrollWidth / 6)}px)`;
  const hero = document.querySelector(".hero-text");
  hero.style.transform = `translateY(${scrollY * 0.35}px)`;
  hero.style.opacity = Math.max(0, 1 - scrollY / (innerHeight * 0.8));
  if (distance) {
    const passed = Math.min(distance, Math.max(0, 72 - projects.getBoundingClientRect().top));
    row.style.transform = `translateX(${-passed}px)`;
  }
}

// Keyboard users: bring the focused card into view
row.addEventListener("focusin", e => {
  if (!distance) return;
  const card = e.target.closest(".card");
  scrollTo({ top: projects.offsetTop - 72 + Math.min(distance, card.offsetLeft - row.offsetLeft) });
});

addEventListener("scroll", move, { passive: true });
addEventListener("resize", setupPin);
setupPin();

// Scroll progress line
const bar = document.body.appendChild(document.createElement("div"));
bar.className = "progress";
function progress() {
  const max = document.documentElement.scrollHeight - innerHeight;
  return max > 0 ? Math.min(1, Math.max(0, scrollY / max)) : 0;
}
addEventListener("scroll", () => { bar.style.transform = `scaleX(${progress()})`; }, { passive: true });

// Sound, made in code (no audio files needed)
let audio = null, master = null;
const soundBtn = document.body.appendChild(document.createElement("button"));
soundBtn.className = "sound";
soundBtn.textContent = "Sound off";
function soundOn(on) {
  if (!audio) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;
    audio = new AC();
    master = audio.createGain();
    master.connect(audio.destination);
    startMusic();
  }
  audio.resume();
  master.gain.value = on ? 1 : 0;
  soundBtn.textContent = on ? "Sound on" : "Sound off";
}
soundBtn.addEventListener("click", () => soundOn(soundBtn.textContent === "Sound off"));
// Calm music with a different mood (chord) for each section
const MOODS = {
  home:     [220.0, 261.6, 329.6, 493.9], // mysterious
  about:    [261.6, 329.6, 392.0, 493.9], // warm
  travel:   [196.0, 293.7, 370.0, 440.0],
  gallery:  [220.0, 277.2, 329.6, 415.3],
  philosophy: [146.8, 220.0, 293.7, 370.0],
  story:    [146.8, 220.0, 261.6, 349.2], // emotional
  skills:   [196.0, 246.9, 293.7, 440.0], // bright
  projects: [174.6, 220.0, 261.6, 392.0], // open
  contact:  [261.6, 329.6, 392.0, 587.3]  // hopeful
};
function startMusic() {
  const pad = audio.createGain(), soft = audio.createBiquadFilter();
  pad.gain.value = 0;
  soft.type = "lowpass";
  soft.frequency.value = 900;
  soft.connect(pad).connect(master);
  const voices = MOODS.home.map(freq => {
    const o = audio.createOscillator(), g = audio.createGain();
    o.type = "sine";
    o.frequency.value = freq;
    g.gain.value = 0.025;
    o.connect(g).connect(soft);
    o.start();
    return o;
  });
  let step = 0;
  setInterval(() => {
    const t = audio.currentTime;
    const intro = document.querySelector(".loader"); // stay quiet during the intro
    pad.gain.setTargetAtTime(intro || document.hidden ? 0 : 1, t, 0.8);
    const link = document.querySelector("#menu a.active");
    const chord = MOODS[link ? link.hash.slice(1) : "home"] || MOODS.home;
    voices.forEach((o, i) => o.frequency.setTargetAtTime(chord[i], t, 0.6));
    if (intro || document.hidden || ++step % 3) return;
    const bell = audio.createOscillator(), g = audio.createGain(); // gentle piano-like note
    bell.frequency.value = chord[(step / 3 * 3) % 4] * 2;
    g.gain.setValueAtTime(0, t);
    g.gain.linearRampToValueAtTime(0.04, t + 0.04);
    g.gain.exponentialRampToValueAtTime(0.001, t + 2.5);
    bell.connect(g).connect(master);
    bell.start(t);
    bell.stop(t + 2.6);
  }, 600);
}
function beep(freq, length, volume = 0.1, type = "square") {
  if (!audio) return;
  const o = audio.createOscillator(), g = audio.createGain(), t = audio.currentTime;
  o.type = type;
  o.frequency.value = freq;
  g.gain.setValueAtTime(volume, t);
  g.gain.exponentialRampToValueAtTime(0.001, t + length);
  o.connect(g).connect(master);
  o.start(t);
  o.stop(t + length);
}
function bang(length = 0.6, volume = 0.6) {
  if (!audio) return;
  const buffer = audio.createBuffer(1, audio.sampleRate * length, audio.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < data.length; i++) data[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / data.length, 4);
  const src = audio.createBufferSource(), g = audio.createGain();
  src.buffer = buffer;
  g.gain.value = volume;
  src.connect(g).connect(master);
  src.start();
}

// Gunshot: sharp crack + heavy thump + body + echoes + bullet whizz
function gunshot() {
  if (!audio) return;
  const t = audio.currentTime;
  const out = audio.createDynamicsCompressor(); // makes it punchy without distorting badly
  out.connect(master);
  function blast(delay, length, type, freq, volume) {
    const buffer = audio.createBuffer(1, Math.ceil(audio.sampleRate * length), audio.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < data.length; i++) data[i] = (Math.random() * 2 - 1) * Math.exp(-6 * i / data.length);
    const src = audio.createBufferSource(), filter = audio.createBiquadFilter(), g = audio.createGain();
    src.buffer = buffer;
    filter.type = type;
    filter.frequency.value = freq;
    g.gain.value = volume;
    src.connect(filter).connect(g).connect(out);
    src.start(t + delay);
  }
  blast(0, 0.05, "highpass", 1500, 2.5);   // crack
  blast(0, 0.35, "lowpass", 2500, 1.8);    // body
  blast(0.02, 1.4, "lowpass", 600, 0.9);   // rumble
  blast(0.16, 0.5, "lowpass", 1200, 0.45); // first echo
  blast(0.34, 0.7, "lowpass", 800, 0.25);  // second echo
  blast(0.05, 0.3, "bandpass", 3000, 0.5); // whizz
  const thump = audio.createOscillator(), g = audio.createGain();
  thump.frequency.setValueAtTime(160, t);
  thump.frequency.exponentialRampToValueAtTime(40, t + 0.18);
  g.gain.setValueAtTime(1.2, t);
  g.gain.exponentialRampToValueAtTime(0.001, t + 0.3);
  thump.connect(g).connect(out);
  thump.start(t);
  thump.stop(t + 0.3);
}

if (!calm) {
  // Intro: race timer, big words, line sweep, screen opens
  const BIG_WORDS = ["MYSTERY", "ON"]; // change the big words here
  let openedAt = null;
  const loader = document.body.appendChild(document.createElement("div"));
  loader.className = "loader";
    loader.innerHTML = `
    <div class="timer">
      <p class="label">Kxnaiya.noh control</p>
      <div class="clock">00:<b id="sec">00</b><em>.<span id="ms">000</span></em></div>
      <div class="stats">
        <p>Speed<strong><span id="spd">000</span><small> km/h</small></strong></p>
        <p>Altitude<strong><span id="alt">00</span><small> m</small></strong></p>
        <p>G-force<strong><span id="g">0.0</span></strong></p>
      </div>
    </div>
    <div class="big">${BIG_WORDS.join("<br>")}</div>
    <i class="line"></i><i class="bullet"></i>
    <div class="gate">
      <button class="btn" data-sound="yes">Enter with sound</button>
      <button class="btn" data-sound="no">Enter silently</button>
    </div>`;
  document.documentElement.classList.add("loading");
  const put = (id, value) => { loader.querySelector("#" + id).textContent = value; };
  let start = 0;
  const timers = [];
  const later = (ms, step) => timers.push(setTimeout(step, ms));
  function open() {
    if (openedAt !== null) return;
    openedAt = performance.now();
    timers.forEach(clearTimeout);
    loader.classList.add("open");
    document.documentElement.classList.remove("loading");
    setTimeout(() => loader.remove(), 900);
  }
  let lastTick = 0;
  function count(now) {
    if (openedAt !== null) return;
    const t = Math.min(1, Math.max(0, (now - start) / 2200));
    const e = (1 - Math.cos(Math.PI * t)) / 2; // slow, fast, slow
    const total = Math.round(58371 * e);
    put("sec", String(Math.floor(total / 1000)).padStart(2, "0"));
    put("ms", String(total % 1000).padStart(3, "0"));
    put("spd", String(Math.round(370 * e)).padStart(3, "0"));
    put("alt", String(Math.round(25 * e)).padStart(2, "0"));
    put("g", (10 * e).toFixed(1));
    if (now - lastTick > 90 && t < 1) { beep(900 + 900 * e, 0.03, 0.05); lastTick = now; }
    if (t < 1) requestAnimationFrame(count);
  }
  const stage = name => loader.classList.add(name);
  function run() {
    start = performance.now();
    requestAnimationFrame(count);
    later(2300, () => { stage("flicker"); [0, 110, 260, 340].forEach(d => later(d, () => beep(110, 0.05, 0.06, "triangle"))); });
    later(2900, () => stage("dark"));
    later(3400, () => { stage("glow"); beep(70, 1, 0.3, "sine"); });
    later(4600, () => stage("words"));            // white words
    later(5500, () => { stage("shoot"); gunshot(); }); // bullet and red line
    later(6900, open);
  }
  loader.querySelector(".gate").addEventListener("click", e => {
    const button = e.target.closest("button");
    if (!button) return;
    e.stopPropagation();
    if (button.dataset.sound === "yes") soundOn(true);
    button.parentElement.remove();
    stage("started");
    run();
  });

  // Cursor dot (mouse only)
  if (matchMedia("(pointer: fine)").matches) {
    const dot = document.body.appendChild(document.createElement("div"));
    dot.className = "dot";
    dot.style.opacity = 0;
    addEventListener("pointermove", e => {
      dot.style.opacity = 1;
      const big = e.target.closest("a, button") ? 2.5 : 1;
      dot.style.transform = `translate(${e.clientX}px, ${e.clientY}px) scale(${big})`;
    });
  }

  // Paper plane that flies as you scroll, leaving smoke behind
  const sky = document.body.appendChild(document.createElement("canvas"));
  sky.id = "sky";
  sky.setAttribute("aria-hidden", "true");
  const pen = sky.getContext("2d");
  const fit = () => { sky.width = innerWidth; sky.height = innerHeight; };
  addEventListener("resize", fit);
  fit();

  let x = innerWidth * 0.85, y = innerHeight * 0.25, angle = Math.PI;
  const smoke = [];
  // The plane leans with mouse movement; click or tap the plane to set it on fire
  let tilt = 0, burnt = 0, fall = 0;
  const flames = [];
  const drift = { x: 0, y: 0 };
  addEventListener("pointermove", e => {
    if (e.pointerType !== "mouse") return;
    drift.x = (e.clientX / innerWidth - 0.5) * 70; // small nudge, never follows the cursor
    drift.y = (e.clientY / innerHeight - 0.5) * 50;
    tilt = Math.max(-0.6, Math.min(0.6, tilt + e.movementX * 0.006));
  });
  addEventListener("pointerdown", e => {
    if (burnt || openedAt === null || Math.hypot(e.clientX - x, e.clientY - y) > 80 || sky.style.opacity === "0") return;
    burnt = performance.now();
    bang(1, 0.4);
    fall = -3;
  });
  (function fly(time) {
    const p = progress();
    const age = burnt ? time - burnt : 0;
    if (age > 2800) { // a new plane flies in from the left
      burnt = 0;
      x = -60;
      y = sky.height * 0.4;
      angle = 0;
      smoke.length = 0;
    }
    if (burnt) {
      smoke.shift(); // old smoke fades away
      fall += 0.15;
      y += fall;
      angle += 0.08;
      if (age < 2000) {
        for (let i = 0; i < 12; i++) flames.push({ x, y, vx: (Math.random() - 0.5) * 5, vy: -Math.random() * 4, life: 1 });
      }
    } else {
      const tx = sky.width * (0.5 + 0.38 * Math.cos(p * Math.PI * 7)) + Math.cos(time / 900) * 30 + drift.x;
      const ty = sky.height * (0.5 - 0.28 * Math.cos(p * Math.PI * 4)) + Math.sin(time / 600) * 18 + drift.y;
      const dx = (tx - x) * 0.07, dy = (ty - y) * 0.07;
      x += dx;
      y += dy;
      if (Math.hypot(dx, dy) > 0.6) {
        const turn = Math.atan2(dy, dx) - angle;
        angle += Math.atan2(Math.sin(turn), Math.cos(turn)) * 0.15;
      }
      smoke.push({ x: x - Math.cos(angle) * 20, y: y - Math.sin(angle) * 20 });
      if (smoke.length > 60) smoke.shift();
    }

    pen.clearRect(0, 0, sky.width, sky.height);
    smoke.forEach((s, i) => {
      const age = smoke.length - i;
      pen.fillStyle = `rgba(255,255,255,${0.12 * (1 - age / 60)})`;
      pen.beginPath();
      pen.arc(s.x, s.y - age * 0.2, 2 + age * 0.15, 0, Math.PI * 2);
      pen.fill();
    });

    for (let i = flames.length - 1; i >= 0; i--) {
      const f = flames[i];
      f.x += f.vx;
      f.y += f.vy;
      f.life -= 0.025;
      if (f.life <= 0) { flames.splice(i, 1); continue; }
      const hue = f.life > 0.75 ? "255,240,210" : f.life > 0.4 ? "255,45,20" : "90,20,20";
      pen.fillStyle = `rgba(${hue},${f.life})`;
      pen.beginPath();
      pen.arc(f.x, f.y, 5 + (1 - f.life) * 20, 0, Math.PI * 2);
      pen.fill();
    }

    sky.style.mixBlendMode = burnt ? "normal" : "difference";
    if (age > 2000) return requestAnimationFrame(fly); // plane is gone
    pen.save();
    pen.translate(x, y);
    tilt *= 0.93; // settles back when the mouse stops
    pen.rotate(angle + tilt);
    const grow = openedAt === null ? 0 : Math.min(1, (performance.now() - openedAt) / 2000);
    const size = (sky.width < 760 ? 0.6 : 1.2) * (0.15 + 0.85 * grow); // flies in from far away
    pen.scale(size, size * (1 - Math.abs(tilt) * 0.7)); // banking
    pen.fillStyle = burnt ? "#5a0a05" : "#fff";
    pen.beginPath();
    pen.moveTo(32, 0);
    pen.lineTo(-24, -22);
    pen.lineTo(-12, 0);
    pen.lineTo(-24, 22);
    pen.fill();
    pen.strokeStyle = "#000";
    pen.beginPath();
    pen.moveTo(32, 0);
    pen.lineTo(-12, 0);
    pen.stroke();
    pen.restore();
    requestAnimationFrame(fly);
  })(0);
}

// TRAVEL: edit this list. Set visited: true only for places you have really been.
// lon = east/west, lat = north/south (search "Japan coordinates" to find them)
const COUNTRIES = [
  { name: "[Dream country 1]", visited: false, lat: null, lon: null },
  { name: "[Dream country 2]", visited: false, lat: null, lon: null },
  { name: "[Dream country 3]", visited: false, lat: null, lon: null }
];
let saved = {};
try { saved = JSON.parse(localStorage.getItem("visited")) || {}; } catch (e) {}
const map = document.querySelector("#map");

// Simple continent outlines as [lon, lat] points
const LAND = [
  [[-168,66],[-130,70],[-95,70],[-80,62],[-55,50],[-75,35],[-82,25],[-97,26],[-83,9],[-105,20],[-125,40],[-135,58],[-165,55]],
  [[-80,9],[-60,10],[-35,-7],[-48,-28],[-68,-55],[-75,-45],[-70,-18],[-81,-5]],
  [[-17,15],[-6,36],[10,37],[32,31],[43,12],[51,12],[40,-5],[35,-22],[19,-35],[12,-17],[9,4],[-8,4]],
  [[-10,36],[-9,44],[-5,49],[5,59],[25,71],[60,70],[110,77],[180,68],[160,60],[140,54],[122,40],[121,25],[108,18],[105,9],[98,8],[90,22],[80,8],[72,20],[57,25],[48,30],[55,18],[43,13],[35,30],[27,37],[15,38],[3,43]],
  [[114,-22],[131,-12],[142,-11],[153,-28],[146,-39],[115,-34]],
  [[-55,60],[-20,70],[-30,83],[-65,78]]
];
function inside(x, y, shape) {
  let hit = false;
  for (let i = 0, j = shape.length - 1; i < shape.length; j = i++) {
    const [xi, yi] = shape[i], [xj, yj] = shape[j];
    if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) hit = !hit;
  }
  return hit;
}
const isVisited = c => saved[c.name] ?? c.visited;
function drawMap() {
  const w = map.clientWidth, h = w / 2.3, g = map.getContext("2d");
  map.width = w;
  map.height = h;
  const px = lon => (lon + 180) / 360 * w;
  const py = lat => (84 - lat) / 142 * h;
  g.fillStyle = "#555";
  for (let lon = -180; lon < 180; lon += 3.5)
    for (let lat = -56; lat < 84; lat += 3.5)
      if (LAND.some(shape => inside(lon, lat, shape))) g.fillRect(px(lon), py(lat), w / 300, w / 300);
  const mark = (name, lon, lat, filled) => {
    g.strokeStyle = g.fillStyle = "#fff";
    g.beginPath();
    g.arc(px(lon), py(lat), 5, 0, 7);
    filled ? g.fill() : g.stroke();
    g.font = "12px sans-serif";
    g.fillText(name, px(lon) + 9, py(lat) + 4);
  };
  mark("Nepal (home)", 84, 28, true);
  COUNTRIES.filter(c => c.lat !== null).forEach(c => mark(c.name, c.lon, c.lat, isVisited(c)));
}
function showCountries() {
  const list = document.querySelector("#dreams");
  list.innerHTML = "";
  COUNTRIES.forEach(c => {
    const card = document.createElement("article");
    card.className = "card";
    card.innerHTML = "<div class='shot'>Future travel photo</div><h3></h3><button class='btn'></button>";
    card.querySelector("h3").textContent = c.name;
    const button = card.querySelector("button");
    button.textContent = isVisited(c) ? "Visited ✓" : "Mark as visited";
    button.setAttribute("aria-pressed", isVisited(c));
    button.addEventListener("click", () => {
      saved[c.name] = !isVisited(c);
      try { localStorage.setItem("visited", JSON.stringify(saved)); } catch (e) {}
      showCountries();
      drawMap();
    });
    list.append(card);
  });
  const been = COUNTRIES.filter(isVisited).map(c => c.name);
  document.querySelector("#visited").textContent = been.join(", ") || "None marked yet. The first stamp is waiting.";
}
showCountries();
drawMap();
addEventListener("resize", drawMap);

// Missing photos show a placeholder instead of a broken image
document.querySelectorAll(".frame img, .hero-photo").forEach(img => {
  const missing = () => img.remove();
  img.addEventListener("error", missing);
  if (img.complete && !img.naturalWidth) missing();
});

// Lightbox (Escape closes it automatically)
const box2 = document.querySelector("#lightbox");
document.querySelectorAll(".shot-btn").forEach(b => b.addEventListener("click", () => {
  const img = b.querySelector("img");
  if (!img) return showToast("Add this photo to the images folder");
  box2.querySelector("img").src = img.src;
  box2.querySelector("img").alt = img.alt;
  box2.showModal();
}));
box2.querySelector("button").addEventListener("click", () => box2.close());

// Flyover: a plane crosses a giant headline as you scroll
const flyover = document.createElement("section");
flyover.className = "flyover";
flyover.setAttribute("aria-label", "One life. Endless places. The world is my destination.");
const craft = `<path d="M70 335 Q110 305 250 312 L440 335 L560 342 L560 358 L440 365 L250 388 Q110 395 70 365 Z"/>
  <path d="M230 318 L250 20 Q290 5 305 25 L370 330 Z M230 382 L250 680 Q290 695 305 675 L370 370 Z"/>
  <path d="M495 342 L505 240 H555 L575 342 Z M495 358 L505 460 H555 L575 358 Z"/>
  <path d="M70 335 Q35 340 35 350 Q35 360 70 365 Z"/><rect x="55" y="270" width="9" height="160" rx="4"/>`;
flyover.innerHTML = `<div class="fly-box" aria-hidden="true">
  <p>One life, endless</p><p class="huge">Places await</p><p>The world is mine</p>
  <div class="jet">
    <svg class="jet-shadow" viewBox="0 0 600 700">${craft}</svg>
    <svg viewBox="0 0 600 700">${craft}
      <ellipse cx="270" cy="350" rx="65" ry="19" fill="#666"/>
      <text transform="translate(292 190) rotate(-90)" text-anchor="middle">KXNAIYA</text>
      <text transform="translate(292 510) rotate(-90)" text-anchor="middle">NOH</text>
    </svg>
    <i></i>
  </div>
</div>`;
document.querySelector("footer").before(flyover);

const jet = flyover.querySelector(".jet");
const rows = flyover.querySelectorAll("p");
function flyAcross() {
  if (calm) return;
  const r = flyover.getBoundingClientRect();
  const p = Math.min(1, Math.max(0, (innerHeight * 0.5 - r.top) / (r.height - innerHeight * 0.5)));
  const width = jet.offsetWidth;
  const x = innerWidth - p * (innerWidth + width * 1.8); // right to left
  jet.style.transform = `translate(${x}px, -50%) rotate(${Math.sin(p * Math.PI * 2) * 6}deg)`;
  rows.forEach((row, i) => { row.style.transform = `translateX(${(i % 2 ? 1 : -1) * (0.5 - p) * 12}vw) skewX(-10deg)`; });
  const sky = document.querySelector("#sky"); // hide the paper plane during this scene
  if (sky) sky.style.opacity = r.top < innerHeight * 0.6 && r.bottom > innerHeight * 0.4 ? 0 : 1;
}
addEventListener("scroll", flyAcross, { passive: true });
addEventListener("resize", flyAcross);
flyAcross();

// Click the big plane to set it on fire
jet.addEventListener("click", () => {
  if (jet.classList.contains("burning")) return;
  jet.classList.add("burning");
  bang(1.5, 0.5);
  const fire = setInterval(() => {
    for (let i = 0; i < 5; i++) {
      const flame = document.createElement("b");
      flame.style.left = 10 + Math.random() * 75 + "%";
      flame.style.top = 25 + Math.random() * 50 + "%";
      jet.append(flame);
      setTimeout(() => flame.remove(), 900);
    }
  }, 80);
  setTimeout(() => clearInterval(fire), 2800);
  setTimeout(() => jet.classList.remove("burning"), 3800);
});

// Story: one screen, one chapter at a time
const timeline = document.querySelector(".timeline");
if (timeline) {
  const chapters = [...timeline.querySelectorAll(".chapter")];
  const tabs = document.createElement("div");
  tabs.className = "tabs";
  const next = document.createElement("button");
  next.className = "btn";
  function showChapter(n) {
    chapters.forEach((c, i) => c.classList.toggle("on", i === n));
    [...tabs.children].forEach((t, i) => t.setAttribute("aria-pressed", i === n));
    next.textContent = n === chapters.length - 1 ? "Read again" : "Next chapter";
    next.onclick = () => showChapter((n + 1) % chapters.length);
  }
  chapters.forEach((c, i) => {
    c.classList.remove("reveal", "hide");
    c.dataset.n = "0" + (i + 1);
    c.querySelectorAll("h3, p").forEach((line, j) => line.style.setProperty("--d", j * 0.25 + "s"));
    const tab = document.createElement("button");
    tab.textContent = c.querySelector("h3").textContent;
    tab.addEventListener("click", () => showChapter(i));
    tabs.append(tab);
  });
  timeline.classList.add("reel");
  timeline.prepend(tabs);
  timeline.append(next);
  showChapter(0);
}

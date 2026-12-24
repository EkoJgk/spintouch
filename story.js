const NS = "http://www.w3.org/2000/svg";
const C = {
  o1: "#FD5901", o2: "#F78104", o3: "#FAAB36",
  t1: "#249EA0", t2: "#008083", t3: "#005F60",
  steel: "#9fb3b5", steelDark: "#6d8587", copper: "#c9752f", ink: "#0b2526"
};

const svg = document.getElementById("scene");
const capBox = document.getElementById("caption");
const capStep = document.getElementById("capStep");
const capTitle = document.getElementById("capTitle");
const capText = document.getElementById("capText");
const bar = document.getElementById("progressBar");

function el(tag, attrs = {}, parent = svg) {
  const e = document.createElementNS(NS, tag);
  for (const k in attrs) e.setAttribute(k, attrs[k]);
  parent.appendChild(e);
  return e;
}
const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const lerp = (a, b, t) => a + (b - a) * t;
const ease = t => t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
const seg = (p, a, b) => ease(clamp((p - a) / (b - a)));

const defs = el("defs");
defs.innerHTML = `
  <linearGradient id="sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#bfe9ea"/><stop offset="1" stop-color="#f3fbfb"/></linearGradient>
  <linearGradient id="cover" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${C.o3}"/><stop offset="1" stop-color="${C.o1}"/></linearGradient>
  <linearGradient id="rotor" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${C.t1}"/><stop offset="1" stop-color="${C.t3}"/></linearGradient>
  <radialGradient id="glow"><stop offset="0" stop-color="${C.o3}" stop-opacity=".55"/><stop offset="1" stop-color="${C.o3}" stop-opacity="0"/></radialGradient>
  <filter id="blur"><feGaussianBlur stdDeviation="8"/></filter>`;
el("rect", { x: 0, y: 0, width: 1600, height: 900, fill: "url(#sky)" });
const gridG = el("g", { opacity: .35 });
for (let x = 0; x <= 1600; x += 80) el("line", { x1: x, y1: 0, x2: x, y2: 900, stroke: "#9fd3d4", "stroke-width": 1 }, gridG);
for (let y = 0; y <= 900; y += 80) el("line", { x1: 0, y1: y, x2: 1600, y2: y, stroke: "#9fd3d4", "stroke-width": 1 }, gridG);

const deviceG = el("g");
const glowSpot = el("circle", { r: 260, fill: "url(#glow)", opacity: 0 }, deviceG);
const axle = el("rect", { x: -520, y: -14, width: 1040, height: 28, rx: 14, fill: C.steelDark, opacity: .5 }, deviceG);

function disc(parent, { r, t, fill, stroke = C.ink, hole = 0, holeFill = "#eaf6f6", teeth = 0, coils = 0 }) {
  const g = el("g", {}, parent);
  const rx = r * 0.32;
  el("ellipse", { cx: -t / 2, cy: 0, rx, ry: r, fill, stroke, "stroke-width": 2, opacity: .85 }, g);
  el("rect", { x: -t / 2, y: -r, width: t, height: r * 2, fill, stroke: "none" }, g);
  el("line", { x1: -t / 2, y1: -r, x2: t / 2, y2: -r, stroke, "stroke-width": 2 }, g);
  el("line", { x1: -t / 2, y1: r, x2: t / 2, y2: r, stroke, "stroke-width": 2 }, g);
  el("ellipse", { cx: t / 2, cy: 0, rx, ry: r, fill, stroke, "stroke-width": 2 }, g);
  for (let i = 0; i < teeth; i++) {
    const a = (i / teeth) * Math.PI * 2;
    el("rect", { x: t / 2 + Math.cos(a) * rx - 4, y: Math.sin(a) * r - 5, width: 8, height: 10, fill: C.steelDark }, g);
  }
  for (let i = 0; i < coils; i++) {
    const a = (i / coils) * Math.PI * 2;
    el("ellipse", { cx: t / 2 + Math.cos(a) * rx * .75, cy: Math.sin(a) * r * .75, rx: 6, ry: 12, fill: C.copper, stroke: "#7a4415", "stroke-width": 1.5 }, g);
  }
  if (hole) el("ellipse", { cx: t / 2, cy: 0, rx: hole * 0.32, ry: hole, fill: holeFill, stroke, "stroke-width": 2 }, g);
  return g;
}

const PARTS = [
  { key: "plate", name: "Carrier plate", text: "A fixed aluminium plate bolted to the end of the axle. It never spins. It gives the motor something solid to push against and holds everything together.",
    draw: g => disc(g, { r: 175, t: 24, fill: C.steel, hole: 40 }) },
  { key: "stator", name: "Stator and copper coils", text: "The still half of the motor. Electricity switched through the copper coils turns them into electromagnets, making a magnetic field that spins.",
    draw: g => disc(g, { r: 150, t: 46, fill: "#d9e4e5", hole: 50, coils: 12 }) },
  { key: "rotor", name: "Rotor and magnets", text: "A ring of permanent magnets around the outside of the stator. The spinning field drags the magnets round. A wide ring gives more torque, so no gearbox is needed.",
    draw: g => disc(g, { r: 182, t: 40, fill: "url(#rotor)", hole: 158 }) },
  { key: "clutch", name: "One-way sprag clutch", text: "The safety part. Like a bike freewheel, it lets the motor speed the wheel up but never slow it down. At touchdown it simply lets go.",
    draw: g => disc(g, { r: 120, t: 34, fill: C.t3, hole: 60, teeth: 16 }) },
  { key: "tone", name: "Tone ring and speed sensor", text: "A toothed ring on the wheel. A small sensor counts the teeth going past, so the controller always knows the real wheel speed.",
    draw: g => { disc(g, { r: 195, t: 14, fill: C.steel, hole: 170, teeth: 36 });
                 el("rect", { x: -18, y: -235, width: 36, height: 44, rx: 8, fill: C.o2, stroke: C.ink, "stroke-width": 2 }, g); } },
  { key: "cover", name: "Sealed hub cover", text: "An orange cover seals the whole kit against water, ice, de-icing fluid and runway grit, and makes it easy for engineers to spot.",
    draw: g => disc(g, { r: 185, t: 56, fill: "url(#cover)" }) },
  { key: "controller", name: "Controller box", text: "The brain, strapped to the landing gear leg. A control board runs our software and a power board drives the motor. It reads groundspeed and the weight-on-wheels signal.",
    draw: g => { el("rect", { x: -80, y: -60, width: 160, height: 120, rx: 14, fill: C.t2, stroke: C.ink, "stroke-width": 2 }, g);
                 el("rect", { x: -60, y: -40, width: 120, height: 34, rx: 6, fill: C.t1 }, g);
                 el("circle", { cx: 50, cy: 30, r: 8, fill: C.o3 }, g);
                 el("path", { d: "M0 60 C 0 120, -60 140, -60 200", stroke: C.ink, "stroke-width": 5, fill: "none" }, g); } }
];
const ASM = { plate: -70, stator: -30, rotor: -30, clutch: 10, tone: 40, cover: 75, controller: 0 };
const EXP = { plate: -560, stator: -360, rotor: -160, clutch: 40, tone: 230, cover: 430, controller: 0 };

PARTS.forEach(pt => {
  pt.g = el("g", {}, deviceG);
  pt.inner = el("g", {}, pt.g);
  pt.draw(pt.inner);
  pt.label = el("text", { "text-anchor": "middle", y: 255, "font-family": "Outfit", "font-weight": 700, "font-size": 24, fill: C.t3, opacity: 0 }, pt.g);
  pt.label.textContent = pt.name;
});

const wheelG = el("g", { opacity: 0 });
el("circle", { r: 300, fill: "#1d2b2c" }, wheelG);
el("circle", { r: 300, fill: "none", stroke: "#2f4344", "stroke-width": 30, "stroke-dasharray": "18 22" }, wheelG);
el("circle", { r: 205, fill: "#c4d3d4", stroke: C.ink, "stroke-width": 3 }, wheelG);
const wheelSpokes = el("g", {}, wheelG);
for (let i = 0; i < 8; i++) el("rect", { x: -8, y: -200, width: 16, height: 80, rx: 6, fill: "#8aa1a3", transform: `rotate(${i * 45})` }, wheelSpokes);
const hubKit = el("g", {}, wheelG);
el("circle", { r: 120, fill: "url(#cover)", stroke: C.ink, "stroke-width": 3 }, hubKit);
el("circle", { r: 70, fill: C.o2, stroke: "#ffffff66", "stroke-width": 3 }, hubKit);
el("rect", { x: -6, y: -112, width: 12, height: 40, rx: 6, fill: "#fff" }, hubKit);
el("text", { y: 8, "text-anchor": "middle", "font-family": "Outfit", "font-weight": 800, "font-size": 30, fill: "#fff" }, hubKit).textContent = "ST";

const skyG = el("g", { opacity: 0 });
el("rect", { x: 0, y: 0, width: 1600, height: 900, fill: "#9fdcdc" }, skyG);
el("circle", { cx: 1350, cy: 160, r: 70, fill: C.o3, opacity: .9 }, skyG);
const clouds = el("g", {}, skyG);
[[100, 160, 1], [520, 110, .8], [900, 220, 1.2], [1300, 300, .9], [1700, 150, 1], [2100, 250, .8]].forEach(([x, y, s]) => {
  const c = el("g", { transform: `translate(${x} ${y}) scale(${s})` }, clouds);
  el("ellipse", { cx: 0, cy: 0, rx: 90, ry: 32, fill: "#fff", opacity: .9 }, c);
  el("ellipse", { cx: 40, cy: -20, rx: 55, ry: 34, fill: "#fff", opacity: .9 }, c);
  el("ellipse", { cx: -40, cy: -12, rx: 45, ry: 26, fill: "#fff", opacity: .9 }, c);
});
const ground = el("g", {}, skyG);
el("rect", { x: 0, y: 720, width: 1600, height: 180, fill: "#6aa86b" }, ground);
el("rect", { x: 0, y: 740, width: 1600, height: 90, fill: "#3b4a4b" }, ground);
const dashes = el("g", {}, ground);
for (let x = 0; x < 3400; x += 120) el("rect", { x, y: 780, width: 60, height: 8, fill: "#fff" }, dashes);

const plane = el("g", {}, skyG);
const planeBody = el("g", {}, plane);
el("path", { d: "M-330 -150 L-260 -260 L-215 -260 L-230 -150 Z", fill: C.t2 }, planeBody);
el("path", { d: "M-340 -150 Q-340 -195 -280 -195 L260 -195 Q330 -195 360 -160 Q330 -120 260 -115 L-280 -115 Q-340 -115 -340 -150 Z", fill: "#f4f8f8", stroke: C.ink, "stroke-width": 3 }, planeBody);
el("path", { d: "M-300 -150 L300 -150", stroke: C.o1, "stroke-width": 8 }, planeBody);
for (let x = -220; x < 240; x += 34) el("rect", { x, y: -180, width: 16, height: 14, rx: 4, fill: C.t3 }, planeBody);
el("path", { d: "M300 -175 Q330 -175 345 -160 L300 -160 Z", fill: C.t3 }, planeBody);
el("path", { d: "M-40 -130 L120 -130 L-10 -40 L-70 -40 Z", fill: C.t1, stroke: C.ink, "stroke-width": 2 }, planeBody);
el("text", { x: -150, y: -125, "font-family": "Outfit", "font-weight": 800, "font-size": 22, fill: C.t3 }, planeBody).textContent = "SKYLUME";

const gearG = el("g", {}, plane);
el("rect", { x: 10, y: -120, width: 12, height: 90, fill: C.steelDark }, gearG);
el("rect", { x: 300, y: -120, width: 8, height: 80, fill: C.steelDark }, gearG);
const mainWheel = el("g", { transform: "translate(16 -24)" }, gearG);
el("circle", { r: 24, fill: "#1d2b2c" }, mainWheel);
el("circle", { r: 12, fill: C.o1 }, mainWheel);
el("rect", { x: -2, y: -22, width: 4, height: 12, fill: "#fff" }, mainWheel);
const noseWheel = el("g", { transform: "translate(304 -30)" }, gearG);
el("circle", { r: 14, fill: "#1d2b2c" }, noseWheel);
el("rect", { x: -2, y: -13, width: 4, height: 8, fill: "#fff" }, noseWheel);

const spinArc = el("path", { d: "M-20 -70 A 40 40 0 1 1 52 -70", stroke: C.o1, "stroke-width": 5, fill: "none", "stroke-linecap": "round", opacity: 0 }, plane);
const smoke = el("g", { opacity: 0, filter: "url(#blur)" }, skyG);
[[0, 0, 40], [-50, -10, 34], [-95, -18, 28], [-140, -26, 22]].forEach(([x, y, r]) => el("circle", { cx: x, cy: y, r, fill: "#b7c1c2" }, smoke));

const compare = el("g", { opacity: 0 });
el("rect", { x: 1030, y: 70, width: 500, height: 250, rx: 22, fill: "#fff", opacity: .95 }, compare);
const cmpTxt = [["Touchdown heat", "176 kJ", "44 kJ"], ["Skid length", "4.8 m", "1.7 m"], ["Peak tread temp*", "307°C", "193°C"]];
el("text", { x: 1060, y: 115, "font-family": "Outfit", "font-weight": 700, "font-size": 22, fill: C.t3 }, compare).textContent = "A320 main wheel";
el("text", { x: 1300, y: 115, "font-family": "Inter", "font-weight": 600, "font-size": 16, fill: "#7a8d8e" }, compare).textContent = "Today";
el("text", { x: 1400, y: 115, "font-family": "Inter", "font-weight": 600, "font-size": 16, fill: C.o1 }, compare).textContent = "SpinTouch";
cmpTxt.forEach(([a, b, c], i) => {
  const y = 165 + i * 48;
  el("text", { x: 1060, y, "font-family": "Inter", "font-size": 18, fill: C.ink }, compare).textContent = a;
  el("text", { x: 1300, y, "font-family": "Outfit", "font-weight": 700, "font-size": 22, fill: "#7a8d8e" }, compare).textContent = b;
  el("text", { x: 1400, y, "font-family": "Outfit", "font-weight": 800, "font-size": 24, fill: C.o1 }, compare).textContent = c;
});
el("text", { x: 1060, y: 305, "font-family": "Inter", "font-size": 12, fill: "#7a8d8e" }, compare).textContent = "Our model at 50% prespin. *Sussex simulations of a Boeing 747 wheel.";

const badge = el("g", { opacity: 0, transform: "translate(800 330)" });
el("rect", { x: -260, y: -60, width: 520, height: 120, rx: 60, fill: C.t3 }, badge);
el("text", { y: 14, "text-anchor": "middle", "font-family": "Outfit", "font-weight": 800, "font-size": 42, fill: "#fff" }, badge).textContent = "Smooth touchdown ✓";
const confetti = el("g", { opacity: 0 });
const confettiBits = [];
for (let i = 0; i < 60; i++) {
  const colors = [C.o1, C.o2, C.o3, C.t1, C.t2];
  const r = el("rect", { width: 12, height: 18, rx: 3, fill: colors[i % 5] }, confetti);
  confettiBits.push({ r, x: 300 + Math.random() * 1000, s: .4 + Math.random(), rot: Math.random() * 360, d: Math.random() });
}

function caption(step, title, text) {
  if (capTitle.textContent !== title) {
    capBox.classList.add("hide");
    setTimeout(() => {
      capStep.textContent = step; capTitle.textContent = title; capText.textContent = text;
      capBox.classList.remove("hide");
    }, 180);
  }
}

function render(p) {
  bar.style.width = (p * 100) + "%";

  const explode = seg(p, .06, .14) * (1 - seg(p, .56, .63));
  const intoWheel = seg(p, .63, .70);
  deviceG.setAttribute("opacity", p < .71 ? 1 - seg(p, .66, .70) : 0);
  gridG.setAttribute("opacity", .35 * (1 - seg(p, .68, .72)));
  deviceG.setAttribute("transform", `translate(800 ${lerp(420, 450, intoWheel)}) scale(${lerp(1, .35, intoWheel)})`);

  const partIndex = Math.floor((p - .14) / .06);
  PARTS.forEach((pt, i) => {
    const x = lerp(ASM[pt.key], EXP[pt.key], explode);
    const y = pt.key === "controller" ? lerp(-330, -290, explode) : 0;
    const active = p >= .14 && p < .56 && i === partIndex;
    pt.g.setAttribute("transform", `translate(${x} ${y + (active ? -30 : 0)})`);
    pt.g.setAttribute("opacity", (p >= .14 && p < .56 && !active) ? .35 : 1);
    pt.label.setAttribute("opacity", active ? 1 : 0);
    if (active) { glowSpot.setAttribute("cx", x); glowSpot.setAttribute("cy", y); }
  });
  glowSpot.setAttribute("opacity", p >= .14 && p < .56 ? 1 : 0);
  axle.setAttribute("opacity", .5 * (1 - intoWheel));

  const wheelIn = seg(p, .62, .67) * (1 - seg(p, .70, .73));
  wheelG.setAttribute("opacity", wheelIn);
  wheelG.setAttribute("transform", `translate(800 450) scale(${lerp(.8, 1, wheelIn)})`);
  hubKit.setAttribute("opacity", seg(p, .67, .70));
  hubKit.setAttribute("transform", `scale(${lerp(.6, 1, seg(p, .67, .70))})`);
  wheelSpokes.setAttribute("transform", `rotate(${p * 2000})`);

  skyG.setAttribute("opacity", seg(p, .70, .73));
  clouds.setAttribute("transform", `translate(${-p * 1800} 0)`);
  dashes.setAttribute("transform", `translate(${-(p * 6000) % 120} 0)`);

  const takeoff = seg(p, .72, .77), descend = seg(p, .80, .87);
  let px = lerp(300, 700, takeoff);
  let py = 740 - 360 * takeoff + 360 * descend;
  let pitch = -12 * Math.sin(Math.PI * takeoff) + 6 * Math.sin(Math.PI * descend);
  if (p > .87) { px = lerp(700, 900, seg(p, .87, 1)); pitch = 0; }
  plane.setAttribute("transform", `translate(${px} ${py}) rotate(${pitch})`);

  const gearOut = clamp(1 - seg(p, .75, .77) + seg(p, .78, .80));
  gearG.setAttribute("transform", `translate(0 ${lerp(-60, 0, gearOut)})`);
  gearG.setAttribute("opacity", gearOut);

  const spin = p < .80 ? 0 : (p - .80) * 40000;
  mainWheel.setAttribute("transform", `translate(16 -24) rotate(${spin})`);
  noseWheel.setAttribute("transform", `translate(304 -30) rotate(${p > .87 ? spin : 0})`);
  spinArc.setAttribute("opacity", p > .80 && p < .88 ? .9 : 0);

  const puff = seg(p, .865, .88) * (1 - seg(p, .88, .92));
  smoke.setAttribute("opacity", puff * .35);
  smoke.setAttribute("transform", `translate(${px - 10} 720) scale(${lerp(.4, 1.3, puff)})`);

  compare.setAttribute("opacity", seg(p, .88, .92));
  badge.setAttribute("opacity", seg(p, .92, .95));
  badge.setAttribute("transform", `translate(800 ${lerp(380, 330, seg(p, .92, .95))})`);

  const conf = seg(p, .92, 1);
  confetti.setAttribute("opacity", conf > 0 ? 1 - seg(p, .98, 1) * .5 : 0);
  confettiBits.forEach(b => {
    b.r.setAttribute("transform", `translate(${b.x} ${-40 + conf * 900 * b.s + b.d * 100}) rotate(${b.rot + conf * 720})`);
  });

  capBox.classList.toggle("top", p >= .70);

  if (p < .06) caption("Meet the device", "SpinTouch", "A compact electric kit that fits inside an airliner's main wheel. Keep scrolling to take it apart.");
  else if (p < .14) caption("Exploded view", "Seven parts, one job", "Spin the wheel up before touchdown, so it meets the runway already rolling.");
  else if (p < .56) { const pt = PARTS[clamp(partIndex, 0, PARTS.length - 1)]; caption(`Component ${partIndex + 1} of ${PARTS.length}`, pt.name, pt.text); }
  else if (p < .63) caption("Reassembly", "Back into one unit", "Every part locks together on the axle, on the outboard side, away from the hot brake.");
  else if (p < .70) caption("Fitting", "Into the main wheel", "Fitted during a routine wheel change. The brake stays exactly as it is.");
  else if (p < .78) caption("Take off", "Ready to fly", "SpinTouch sleeps through take-off and cruise. It uses no power until the gear comes down.");
  else if (p < .865) caption("Approach", "Gear down, wheels spinning", "The controller reads groundspeed and spins each main wheel to 50 to 80% of it.");
  else if (p < .92) caption("Touchdown", "No skid, no smoke", "The runway only has to close a small speed gap. The clutch lets go, and the weight-on-wheels signal switches the motor off.");
  else caption("Result", "A smoother landing", "Less heat, less wear, less rubber on the runway. Every landing, every day.");
}

const story = document.querySelector(".story");
let ticking = false;
function onScroll() {
  if (ticking) return;
  ticking = true;
  requestAnimationFrame(() => {
    const r = story.getBoundingClientRect();
    render(clamp(-r.top / (story.offsetHeight - window.innerHeight)));
    ticking = false;
  });
}
window.addEventListener("scroll", onScroll, { passive: true });
window.addEventListener("resize", onScroll);
render(0);

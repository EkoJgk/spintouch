/* SpinTouch realistic 3D device (Three.js). Scroll through #device: the kit explodes, each part is
   explained, it reassembles, goes into a real-looking tyre with engraved sidewall lettering, and the wheel spins up. */
import * as THREE from "three";
import { RoomEnvironment } from "three/addons/environments/RoomEnvironment.js";

// wait for the brand font so the engraved lettering uses it
try { await Promise.race([document.fonts.load("800 100px Outfit"), new Promise(r => setTimeout(r, 2500))]); } catch (e) {}

const canvas = document.getElementById("deviceCanvas");
const section = document.getElementById("device");
const cap = { box: document.getElementById("dCap"), step: document.getElementById("dStep"), title: document.getElementById("dTitle"), text: document.getElementById("dText") };
const rpmBox = document.getElementById("rpm");
const rpmNum = document.getElementById("rpmNum");

const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.05;
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;

const scene = new THREE.Scene();
const pmrem = new THREE.PMREMGenerator(renderer);
scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;

const camera = new THREE.PerspectiveCamera(32, 1, 0.1, 200);

const key = new THREE.DirectionalLight(0xffffff, 2.2);
key.position.set(6, 10, 8);
key.castShadow = true;
key.shadow.mapSize.set(2048, 2048);
key.shadow.camera.left = -12; key.shadow.camera.right = 12;
key.shadow.camera.top = 12; key.shadow.camera.bottom = -12;
key.shadow.radius = 6;
scene.add(key);
const rim = new THREE.DirectionalLight(0xfaab36, 1.4);
rim.position.set(-8, 4, -6);
scene.add(rim);
const fill = new THREE.DirectionalLight(0x249ea0, 0.8);
fill.position.set(-4, -2, 8);
scene.add(fill);

const floor = new THREE.Mesh(new THREE.PlaneGeometry(80, 80), new THREE.ShadowMaterial({ opacity: 0.28 }));
floor.rotation.x = -Math.PI / 2;
floor.position.y = -3.6;
floor.receiveShadow = true;
scene.add(floor);

const M = {
  alu: () => new THREE.MeshPhysicalMaterial({ color: 0xc8cfd2, metalness: 1, roughness: 0.32 }),
  steel: () => new THREE.MeshPhysicalMaterial({ color: 0x8c979b, metalness: 1, roughness: 0.22 }),
  darkSteel: () => new THREE.MeshPhysicalMaterial({ color: 0x4a5357, metalness: 1, roughness: 0.35 }),
  copper: () => new THREE.MeshPhysicalMaterial({ color: 0xc07338, metalness: 1, roughness: 0.28 }),
  teal: () => new THREE.MeshPhysicalMaterial({ color: 0x008083, metalness: 0.55, roughness: 0.28, clearcoat: 1, clearcoatRoughness: 0.15 }),
  orange: () => new THREE.MeshPhysicalMaterial({ color: 0xfd5901, metalness: 0.2, roughness: 0.35, clearcoat: 1, clearcoatRoughness: 0.1 }),
  magnet: () => new THREE.MeshPhysicalMaterial({ color: 0x2b2f33, metalness: 0.9, roughness: 0.4 }),
  rubber: () => new THREE.MeshPhysicalMaterial({ color: 0x1c1e20, metalness: 0, roughness: 0.88 }),
  blackPlastic: () => new THREE.MeshPhysicalMaterial({ color: 0x15191a, metalness: 0.1, roughness: 0.5 })
};

function cylX(rTop, rBot, h, mat, seg = 96, open = false) {
  const g = new THREE.CylinderGeometry(rTop, rBot, h, seg, 1, open);
  g.rotateZ(Math.PI / 2);
  const m = new THREE.Mesh(g, mat);
  m.castShadow = m.receiveShadow = true;
  return m;
}
function ringX(rOut, rIn, h, mat, seg = 128) {
  const shape = new THREE.Shape();
  shape.absarc(0, 0, rOut, 0, Math.PI * 2, false);
  const hole = new THREE.Path();
  hole.absarc(0, 0, rIn, 0, Math.PI * 2, true);
  shape.holes.push(hole);
  const g = new THREE.ExtrudeGeometry(shape, { depth: h, bevelEnabled: true, bevelThickness: 0.02, bevelSize: 0.02, bevelSegments: 3, curveSegments: seg });
  g.translate(0, 0, -h / 2);
  g.rotateY(Math.PI / 2);
  const m = new THREE.Mesh(g, mat);
  m.castShadow = m.receiveShadow = true;
  return m;
}
function around(group, n, radius, make) {
  for (let i = 0; i < n; i++) {
    const a = (i / n) * Math.PI * 2;
    const o = make(i);
    o.position.y = Math.cos(a) * radius;
    o.position.z = Math.sin(a) * radius;
    o.rotation.x = -a;
    o.castShadow = true;
    group.add(o);
  }
}

function engravedDisc(size, base, lines, ring, textFill) {
  const c = document.createElement("canvas");
  c.width = c.height = size;
  const g = c.getContext("2d");
  g.fillStyle = base; g.fillRect(0, 0, size, size);
  const bump = document.createElement("canvas");
  bump.width = bump.height = size;
  const b = bump.getContext("2d");
  b.fillStyle = "#808080"; b.fillRect(0, 0, size, size);
  const draw = (ctx, color, dx, dy) => {
    ctx.save();
    ctx.translate(size / 2 + dx, size / 2 + dy);
    ctx.fillStyle = color;
    ctx.textAlign = "center"; ctx.textBaseline = "middle";
    lines.forEach(l => { ctx.font = l.font; ctx.fillText(l.text, 0, l.y); });
    if (ring) {
      ctx.font = ring.font;
      const chars = ring.text.split("");
      const step = (Math.PI * 2) / chars.length;
      chars.forEach((ch, i) => {
        ctx.save(); ctx.rotate(i * step); ctx.translate(0, -ring.r); ctx.fillText(ch, 0, 0); ctx.restore();
      });
    }
    ctx.restore();
  };
  draw(g, "rgba(0,0,0,.28)", 2, 2);
  draw(g, "rgba(255,255,255,.10)", -1, -1);
  if (textFill) draw(g, textFill, 0, 0);
  draw(b, "#000", 0, 0);
  const map = new THREE.CanvasTexture(c); map.colorSpace = THREE.SRGBColorSpace; map.anisotropy = 8;
  const bmap = new THREE.CanvasTexture(bump);
  return { map, bmap };
}

const kit = new THREE.Group();
scene.add(kit);

const axle = cylX(0.32, 0.32, 6.6, M.steel());
axle.position.x = -2.9;
kit.add(axle);

const parts = [];
function addPart(key, name, text, build, asmX, expX, y = 0) {
  const g = new THREE.Group();
  build(g);
  g.userData = { asmX, expX, y };
  kit.add(g);
  const mats = [];
  g.traverse(o => { if (o.isMesh) { o.material = o.material.clone(); o.material.transparent = true; mats.push(o.material); } });
  parts.push({ key, name, text, g, mats });
}

addPart("plate", "Carrier plate",
  "A fixed aluminium plate bolted to the end of the axle. It never spins. It gives the motor something solid to push against and holds the whole kit together.",
  g => {
    g.add(cylX(1.55, 1.55, 0.14, M.alu()));
    g.add(cylX(0.55, 0.55, 0.3, M.alu()));
    around(g, 8, 1.2, () => { const bolt = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, 0.22, 6), M.darkSteel()); bolt.rotation.z = Math.PI / 2; return bolt; });
  }, -0.55, -5.2);

addPart("stator", "Stator and copper coils",
  "The still half of the motor. Electricity switched through the copper coils turns them into electromagnets, making a magnetic field that spins round.",
  g => {
    for (let i = 0; i < 12; i++) { const l = cylX(1.05, 1.05, 0.035, i % 2 ? M.steel() : M.darkSteel()); l.position.x = -0.21 + i * 0.038; g.add(l); }
    around(g, 18, 1.12, () => new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.2, 0.14, 1, 1, 1), M.copper()));
    g.add(cylX(0.5, 0.5, 0.5, M.darkSteel()));
  }, -0.25, -3.1);

addPart("rotor", "Rotor and magnets",
  "A teal ring of permanent magnets that spins around the outside of the stator. The spinning field drags the magnets round. A wide ring gives more torque, so no gearbox is needed.",
  g => {
    g.add(ringX(1.62, 1.4, 0.6, M.teal()));
    around(g, 24, 1.36, () => new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.07, 0.3), M.magnet()));
  }, -0.25, -1.0);

addPart("clutch", "One-way sprag clutch",
  "The safety part. Like a bike freewheel, it lets the motor speed the wheel up but never slow it down. At touchdown it simply lets go.",
  g => {
    g.add(ringX(0.95, 0.8, 0.32, M.steel()));
    g.add(ringX(0.6, 0.45, 0.32, M.steel()));
    around(g, 20, 0.7, () => { const s = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.17, 0.06), M.darkSteel()); s.rotation.y = 0.5; return s; });
  }, 0.15, 1.1);

addPart("tone", "Tone ring and speed sensor",
  "A toothed steel ring on the wheel. A small sensor counts the teeth flying past, so the controller always knows the real wheel speed.",
  g => {
    g.add(ringX(1.75, 1.6, 0.08, M.steel()));
    around(g, 60, 1.8, () => new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.12, 0.08), M.steel()));
    const sensor = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.4, 0.3), M.orange());
    sensor.position.set(0, 2.15, 0); sensor.castShadow = true; g.add(sensor);
    const lead = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, 0.6, 12), M.blackPlastic());
    lead.position.set(0, 2.6, 0); g.add(lead);
  }, 0.35, 3.0);

const coverTex = engravedDisc(1024, "#fd5901",
  [{ text: "SPINTOUCH", font: "800 118px Outfit, Arial, sans-serif", y: 0 }, { text: "TEAM SKYLUME", font: "700 40px Outfit, Arial, sans-serif", y: 96 }],
  { text: " RETROFIT KIT · A320 / 737 · MAIN GEAR · ONE-WAY CLUTCH · ", font: "700 30px Outfit, Arial, sans-serif", r: 430 });
addPart("cover", "Sealed hub cover",
  "The orange cover seals the kit against water, ice, de-icing fluid and runway grit. Our name is engraved into it, and the bright colour makes it easy to spot during inspections.",
  g => {
    g.add(cylX(1.78, 1.85, 0.42, M.orange()));
    const face = new THREE.Mesh(new THREE.CircleGeometry(1.78, 128),
      new THREE.MeshPhysicalMaterial({ map: coverTex.map, bumpMap: coverTex.bmap, bumpScale: 3, metalness: 0.2, roughness: 0.38, clearcoat: 1, clearcoatRoughness: 0.12 }));
    face.rotation.y = Math.PI / 2; face.position.x = 0.212;
    g.add(face);
    around(g, 10, 1.55, () => { const s = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.07, 0.06, 6), M.steel()); s.rotation.z = Math.PI / 2; s.position.x = 0.23; return s; });
  }, 0.62, 5.2);

addPart("controller", "Controller box",
  "The brain, strapped to the landing gear leg. A control board runs our software and a power board drives the motor. It reads groundspeed and the weight-on-wheels signal.",
  g => {
    const box = new THREE.Mesh(new THREE.BoxGeometry(1.4, 1.0, 0.9), M.teal()); box.castShadow = true; g.add(box);
    const lid = new THREE.Mesh(new THREE.BoxGeometry(1.3, 0.08, 0.8), M.alu()); lid.position.y = 0.54; g.add(lid);
    const conn = cylX(0.14, 0.14, 0.3, M.alu()); conn.rotation.set(0, 0, 0); conn.position.set(0, -0.6, 0); g.add(conn);
    const led = new THREE.Mesh(new THREE.SphereGeometry(0.06, 16, 16), new THREE.MeshStandardMaterial({ color: 0xfaab36, emissive: 0xfaab36, emissiveIntensity: 2 }));
    led.position.set(0.5, 0.25, 0.46); g.add(led);
    const curve = new THREE.CatmullRomCurve3([new THREE.Vector3(0, -0.7, 0), new THREE.Vector3(0, -1.4, 0.2), new THREE.Vector3(-0.3, -2.0, 0), new THREE.Vector3(-0.3, -2.4, 0)]);
    const cable = new THREE.Mesh(new THREE.TubeGeometry(curve, 40, 0.06, 12), M.blackPlastic()); cable.castShadow = true; g.add(cable);
  }, 0, 0, 2.7);

const wheel = new THREE.Group();
scene.add(wheel);

const W = 1.9, R_OUT = 3.7, R_IN = 2.25;
const prof = [];
prof.push(new THREE.Vector2(R_IN, -W / 2 + 0.05));
prof.push(new THREE.Vector2(R_IN + 0.15, -W / 2));
prof.push(new THREE.Vector2(R_OUT - 0.35, -W / 2));
for (let i = 0; i <= 12; i++) { const a = -Math.PI / 2 + (i / 12) * (Math.PI / 2); prof.push(new THREE.Vector2(R_OUT - 0.35 + Math.cos(a) * 0.35, -W / 2 + 0.35 + Math.sin(a) * 0.35)); }
for (let i = 0; i <= 12; i++) { const a = (i / 12) * (Math.PI / 2); prof.push(new THREE.Vector2(R_OUT - 0.35 + Math.cos(a) * 0.35, W / 2 - 0.35 + Math.sin(a) * 0.35)); }
prof.push(new THREE.Vector2(R_IN + 0.15, W / 2));
prof.push(new THREE.Vector2(R_IN, W / 2 - 0.05));

const tread = document.createElement("canvas");
tread.width = 64; tread.height = 512;
{ const t = tread.getContext("2d"); t.fillStyle = "#fff"; t.fillRect(0, 0, 64, 512);
  t.fillStyle = "#000"; [0.40, 0.46, 0.52, 0.58].forEach(v => t.fillRect(0, v * 512, 64, 7)); }
const treadTex = new THREE.CanvasTexture(tread);
treadTex.wrapS = THREE.RepeatWrapping;

const tyreGeo = new THREE.LatheGeometry(prof, 160);
tyreGeo.rotateZ(-Math.PI / 2);
const tyre = new THREE.Mesh(tyreGeo, new THREE.MeshPhysicalMaterial({ color: 0x1c1e20, roughness: 0.86, metalness: 0, bumpMap: treadTex, bumpScale: 4 }));
tyre.castShadow = tyre.receiveShadow = true;
wheel.add(tyre);

const side = engravedDisc(2048, "#1c1e20",
  [],
  { text: "SPINTOUCH ✦ 46x17.0R20 ✦ 30 PLY ✦ TUBELESS ✦ TEAM SKYLUME ✦ PRE-SPUN FOR A SMOOTHER LANDING ✦ ", font: "700 64px Outfit, Arial, sans-serif", r: 760 }, "#4a5054");
const sideRing = new THREE.Mesh(new THREE.RingGeometry(R_IN + 0.2, R_OUT - 0.4, 160, 1),
  new THREE.MeshPhysicalMaterial({ map: side.map, bumpMap: side.bmap, bumpScale: 6, roughness: 0.8, transparent: false }));
{
  const pos = sideRing.geometry.attributes.position, uv = sideRing.geometry.attributes.uv;
  const k = (760 / 2048) / ((R_IN + 0.2 + R_OUT - 0.4) / 2);
  for (let i = 0; i < pos.count; i++) { uv.setXY(i, 0.5 + pos.getX(i) * k, 0.5 + pos.getY(i) * k); }
  uv.needsUpdate = true;
}
sideRing.rotation.y = Math.PI / 2;
sideRing.position.x = W / 2 + 0.002;
wheel.add(sideRing);

const rimProf = [new THREE.Vector2(0.4, -0.7), new THREE.Vector2(2.0, -0.75), new THREE.Vector2(2.3, -0.95), new THREE.Vector2(2.3, 0.95), new THREE.Vector2(2.0, 0.75), new THREE.Vector2(1.9, 0.6), new THREE.Vector2(0.4, 0.55)];
const rimGeo = new THREE.LatheGeometry(rimProf, 128);
rimGeo.rotateZ(-Math.PI / 2);
const rimMesh = new THREE.Mesh(rimGeo, new THREE.MeshPhysicalMaterial({ color: 0xbfc7ca, metalness: 1, roughness: 0.28, side: THREE.DoubleSide }));
rimMesh.castShadow = true;
wheel.add(rimMesh);
const rimBolts = new THREE.Group();
around(rimBolts, 16, 1.7, () => { const b = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 0.2, 6), new THREE.MeshPhysicalMaterial({ color: 0x8c979b, metalness: 1, roughness: 0.3 })); b.rotation.z = Math.PI / 2; b.position.x = 0.6; return b; });
wheel.add(rimBolts);
wheel.traverse(o => { if (o.isMesh) { o.material.transparent = true; } });
const wheelMats = []; wheel.traverse(o => { if (o.isMesh) wheelMats.push(o.material); });

/* TIMELINE: 0-.08 assembled | .08-.16 explode | .16-.72 parts one by one | .72-.80 reassemble | .80-.88 tyre appears | .88-1 spin-up */
const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const lerp = (a, b, t) => a + (b - a) * t;
const ease = t => t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
const seg = (p, a, b) => ease(clamp((p - a) / (b - a)));

let lastTitle = "";
function caption(step, title, text) {
  if (title === lastTitle) return;
  lastTitle = title;
  cap.box.classList.add("hide");
  setTimeout(() => { cap.step.textContent = step; cap.title.textContent = title; cap.text.textContent = text; cap.box.classList.remove("hide"); }, 160);
}

let p = 0, spinAngle = 0, idle = 0, lastT = performance.now();
const camPos = new THREE.Vector3(), camLook = new THREE.Vector3();

function frame(now) {
  const dt = Math.min(0.05, (now - lastT) / 1000); lastT = now;
  idle += dt;

  const explode = seg(p, .08, .16) * (1 - seg(p, .72, .80));
  const idx = Math.floor((p - .16) / .08);
  const focusing = p >= .16 && p < .72;

  parts.forEach((pt, i) => {
    const u = pt.g.userData;
    const active = focusing && i === idx;
    pt.g.position.x = lerp(u.asmX, u.expX, explode);
    if (pt.key === "controller") pt.g.position.x = -1.5;
    pt.g.position.y = (active ? 0.35 : 0);
    if (pt.key === "controller") pt.g.position.y = lerp(3.4, 2.7, explode) + (active ? 0.3 : 0);
    const targetOp = focusing ? (active ? 1 : 0.18) : 1;
    pt.mats.forEach(m => { m.opacity += (targetOp - m.opacity) * 0.15; m.depthWrite = m.opacity > 0.6; });
  });

  const wheelIn = seg(p, .80, .88);
  wheelMats.forEach(m => { m.opacity = wheelIn; m.depthWrite = wheelIn > 0.6; });
  wheel.visible = wheelIn > 0.01;
  const spinRate = seg(p, .9, 1) * 9;
  spinAngle += spinRate * dt;
  wheel.rotation.x = spinAngle;
  parts.forEach(pt => { if (pt.key !== "controller" && pt.key !== "plate" && pt.key !== "stator") pt.g.rotation.x = spinAngle; });
  parts.find(x => x.key === "controller").g.visible = wheelIn < 0.5;

  const side = seg(p, .82, .92);

  let tx = 0;
  if (focusing) tx = parts[clamp(idx, 0, parts.length - 1)].g.position.x;
  const dist = lerp(16, 21, explode) - (focusing ? 6 : 0);
  const orbit = 0.7 + Math.sin(idle * 0.25) * 0.05;
  camPos.set(tx + Math.sin(orbit) * dist * 0.75, 2.4 + (focusing ? 0.6 : 0), Math.cos(orbit) * dist);
  camLook.set(tx, focusing ? 0.4 : 0.3, 0);
  camPos.lerp(new THREE.Vector3(21, 2.2, 6.5), side);
  camLook.lerp(new THREE.Vector3(0, 0, 0), side);
  camera.position.lerp(camPos, 0.12);
  camera.lookAt(camLook);

  rpmBox.classList.toggle("show", p > .9);
  rpmNum.textContent = Math.round(seg(p, .9, 1) * 570);
  if (p < .08) caption("Meet the device", "SpinTouch", "A compact electric kit that fits inside an airliner's main wheel. Keep scrolling to take it apart.");
  else if (p < .16) caption("Exploded view", "Seven parts, one job", "Spin the wheel up before touchdown, so it meets the runway already rolling.");
  else if (focusing) { const pt = parts[clamp(idx, 0, parts.length - 1)]; caption("Component " + (idx + 1) + " of " + parts.length, pt.name, pt.text); }
  else if (p < .80) caption("Reassembly", "Back into one unit", "Every part locks together on the outboard side of the hub, away from the hot brake.");
  else if (p < .90) caption("Fitting", "Into the main wheel", "Fitted during a routine wheel change. The brake stays exactly as it is.");
  else caption("Spin-up", "Already rolling", "With the gear down, the motor spins the wheel to about half its landing speed, around 570 rpm for an A320 main wheel.");

  renderer.render(scene, camera);
}

function resize() {
  const w = canvas.clientWidth, h = canvas.clientHeight;
  renderer.setSize(w, h, false);
  camera.aspect = w / h;
  camera.updateProjectionMatrix();
}
window.addEventListener("resize", resize);
resize();

function readScroll() {
  const r = section.getBoundingClientRect();
  p = clamp(-r.top / (section.offsetHeight - window.innerHeight));
  return r.bottom > 0 && r.top < window.innerHeight;
}
function loop(now) {
  if (readScroll()) frame(now);
  requestAnimationFrame(loop);
}
requestAnimationFrame(loop);

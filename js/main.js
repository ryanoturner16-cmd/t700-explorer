import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';

const canvas = document.getElementById('c');
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: false });
renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
renderer.setSize(innerWidth, innerHeight);
renderer.shadowMap.enabled = true;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.15;

const scene = new THREE.Scene();
scene.background = new THREE.Color(0x0d1016);
scene.fog = new THREE.Fog(0x0d1016, 22, 55);

const camera = new THREE.PerspectiveCamera(38, innerWidth / innerHeight, 0.1, 120);
camera.position.set(8.2, 3.4, 9.5);

const controls = new OrbitControls(camera, canvas);
controls.enableDamping = true;
controls.target.set(0.4, 0.15, 0);
controls.minDistance = 3.2;
controls.maxDistance = 28;

// Lighting
scene.add(new THREE.HemisphereLight(0x99aabb, 0x1a1e26, 0.45));
const key = new THREE.DirectionalLight(0xffffff, 1.6);
key.position.set(6, 10, 8);
key.castShadow = true;
key.shadow.mapSize.set(2048, 2048);
scene.add(key);
const fill = new THREE.DirectionalLight(0x6688bb, 0.45);
fill.position.set(-8, 3, -5);
scene.add(fill);
const rim = new THREE.DirectionalLight(0xffaa77, 0.25);
rim.position.set(2, -1, -10);
scene.add(rim);

// Materials
const matTitanium = new THREE.MeshStandardMaterial({ color: 0xc0c8d0, metalness: 0.92, roughness: 0.28 });
const matSteel = new THREE.MeshStandardMaterial({ color: 0x8a939c, metalness: 0.88, roughness: 0.32 });
const matDark = new THREE.MeshStandardMaterial({ color: 0x3e4852, metalness: 0.75, roughness: 0.42 });
const matHot = new THREE.MeshStandardMaterial({ color: 0xb85a3e, metalness: 0.65, roughness: 0.38 });
const matHotDark = new THREE.MeshStandardMaterial({ color: 0x8a4030, metalness: 0.6, roughness: 0.4 });
const matOil = new THREE.MeshStandardMaterial({ color: 0xffa01c, metalness: 0.35, roughness: 0.48, emissive: 0x221800 });
const matGlass = new THREE.MeshStandardMaterial({ color: 0x99bbdd, transparent: true, opacity: 0.22, metalness: 0.15, roughness: 0.08, side: THREE.DoubleSide });
const matMount = new THREE.MeshStandardMaterial({ color: 0x5a6570, metalness: 0.7, roughness: 0.5 });

const engine = new THREE.Group();
scene.add(engine);

const parts = [];

function addPart(mesh, name, desc, group = 'full', offsetZ = 0) {
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  mesh.userData = { name, desc, group, offsetZ };
  engine.add(mesh);
  parts.push(mesh);
  return mesh;
}

// ===== Inlet Particle Separator / Swirl Frame =====
const ips = new THREE.Group();
const swirlFrame = new THREE.Mesh(new THREE.CylinderGeometry(1.28, 1.22, 0.72, 40), matDark);
swirlFrame.rotation.x = Math.PI / 2;
ips.add(swirlFrame);

const splitterNose = new THREE.Mesh(new THREE.ConeGeometry(0.32, 0.85, 20), matTitanium);
splitterNose.rotation.x = -Math.PI / 2;
splitterNose.position.z = 0.42;
ips.add(splitterNose);

for (let i = 0; i < 16; i++) {
  const vane = new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.52, 0.14), matSteel);
  const a = (i / 16) * Math.PI * 2;
  vane.position.set(Math.cos(a) * 0.82, Math.sin(a) * 0.82, 0);
  vane.rotation.z = a + 0.55;
  ips.add(vane);
}

const scroll = new THREE.Mesh(new THREE.TorusGeometry(1.05, 0.18, 12, 28, Math.PI * 1.6), matDark);
scroll.rotation.x = Math.PI / 2;
scroll.position.z = -0.1;
ips.add(scroll);

ips.position.z = -4.15;
addPart(ips, 'Inlet Particle Separator (IPS) / Swirl Frame',
  'Front-mounted centrifugal inlet particle separator. Fixed swirl vanes impart ~35° swirl. Heavier sand, dust and FOD are thrown outward into the scroll case and scavenged by the AGB-driven blower. Clean air passes under the splitter nose into the deswirl cascade and compressor. Integrated oil tank, front mounts and anti-ice passages. Critical for UH-1Y/AH-1Z operations in dusty environments.',
  'cold', -4.15);

// ===== Compressor =====
const comp = new THREE.Group();
const stageRadii = [1.05, 0.98, 0.92, 0.86, 0.80];
stageRadii.forEach((r, i) => {
  const disk = new THREE.Mesh(new THREE.CylinderGeometry(r * 0.38, r * 0.36, 0.22, 28), matTitanium);
  disk.rotation.x = Math.PI / 2;
  disk.position.z = i * 0.42;
  comp.add(disk);

  const bladeCount = 22 - i * 2;
  for (let b = 0; b < bladeCount; b++) {
    const bl = new THREE.Mesh(new THREE.BoxGeometry(0.045, r * 0.62, 0.035), matSteel);
    const a = (b / bladeCount) * Math.PI * 2;
    bl.position.set(Math.cos(a) * r * 0.72, Math.sin(a) * r * 0.72, i * 0.42);
    bl.rotation.z = a + 0.35;
    bl.rotation.y = 0.15;
    comp.add(bl);
  }
});

const impeller = new THREE.Mesh(new THREE.CylinderGeometry(0.48, 0.92, 0.55, 32), matTitanium);
impeller.rotation.x = Math.PI / 2;
impeller.position.z = 2.15;
comp.add(impeller);

const diffuser = new THREE.Mesh(new THREE.CylinderGeometry(1.15, 1.08, 0.35, 36), matDark);
diffuser.rotation.x = Math.PI / 2;
diffuser.position.z = 2.45;
comp.add(diffuser);

comp.position.z = -3.1;
addPart(comp, 'Compressor Section (5-stage Axial + Centrifugal)',
  'Five axial stages (one-piece blisks, corrosion-resistant alloy) + single-stage centrifugal impeller. Variable inlet guide vanes (VIGV) and variable stage 1 & 2 stators. Overall pressure ratio ≈ 17:1. Provides high-pressure air to the combustor and bleed air for cooling, anti-icing and IPS scavenge. Cold Section Module.',
  'cold', -3.1);

// ===== Combustor =====
const combustor = new THREE.Group();
const outerLiner = new THREE.Mesh(new THREE.TorusGeometry(0.82, 0.28, 20, 40), matHot);
outerLiner.rotation.x = Math.PI / 2;
combustor.add(outerLiner);
const innerLiner = new THREE.Mesh(new THREE.TorusGeometry(0.48, 0.12, 16, 32), matHotDark);
innerLiner.rotation.x = Math.PI / 2;
combustor.add(innerLiner);

for (let i = 0; i < 12; i++) {
  const inj = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 0.18, 8), matSteel);
  const a = (i / 12) * Math.PI * 2;
  inj.position.set(Math.cos(a) * 0.65, Math.sin(a) * 0.65, 0);
  inj.rotation.z = a;
  combustor.add(inj);
}
combustor.position.z = -0.55;
addPart(combustor, 'Annular Combustor',
  'Through-flow annular combustor with 12 vaporizing fuel injectors + 2 atomizing start nozzles. Central fuel injection for low smoke and good pattern factor. Hastelloy X liner. Releases heat so compressed air expands and accelerates into a stable gas stream for the turbines. Hot Section Module.',
  'hot', -0.55);

// ===== Gas Generator Turbine =====
const ggt = new THREE.Group();
for (let i = 0; i < 2; i++) {
  const disk = new THREE.Mesh(new THREE.CylinderGeometry(0.72 - i * 0.04, 0.68 - i * 0.04, 0.28, 24), matHot);
  disk.rotation.x = Math.PI / 2;
  disk.position.z = i * 0.48;
  ggt.add(disk);
  for (let b = 0; b < 36; b++) {
    const bl = new THREE.Mesh(new THREE.BoxGeometry(0.035, 0.42, 0.05), matHotDark);
    const a = (b / 36) * Math.PI * 2;
    bl.position.set(Math.cos(a) * 0.78, Math.sin(a) * 0.78, i * 0.48);
    bl.rotation.z = a;
    ggt.add(bl);
  }
}
ggt.position.z = 0.35;
addPart(ggt, 'Gas Generator Turbine (2-stage)',
  'Two-stage axial turbine that drives the compressor (Ng). Cooled blades and nozzles. Extracts energy from combustor exit gas to power the gas generator spool. Hot Section Module.',
  'hot', 0.35);

// ===== Power Turbine =====
const pt = new THREE.Group();
for (let i = 0; i < 2; i++) {
  const disk = new THREE.Mesh(new THREE.CylinderGeometry(0.82 - i * 0.03, 0.78 - i * 0.03, 0.32, 24), matSteel);
  disk.rotation.x = Math.PI / 2;
  disk.position.z = i * 0.52;
  pt.add(disk);
  for (let b = 0; b < 42; b++) {
    const bl = new THREE.Mesh(new THREE.BoxGeometry(0.032, 0.48, 0.045), matTitanium);
    const a = (b / 42) * Math.PI * 2;
    bl.position.set(Math.cos(a) * 0.88, Math.sin(a) * 0.88, i * 0.52);
    bl.rotation.z = a;
    pt.add(bl);
  }
}
pt.position.z = 1.55;
addPart(pt, 'Power Turbine (2-stage Free Turbine)',
  'Two-stage free power turbine (Np) with tip-shrouded blades. Independent of the gas generator. Extracts remaining energy and drives the output shaft forward through the engine to the aircraft transmission. Power Turbine Module. Front-driven design.',
  'pt', 1.55);

// ===== Exhaust =====
const exhaust = new THREE.Mesh(new THREE.CylinderGeometry(1.05, 0.88, 1.25, 36), matDark);
exhaust.rotation.x = Math.PI / 2;
exhaust.position.z = 2.85;
addPart(exhaust, 'Exhaust Frame',
  'Exhaust duct and frame. Directs spent gas overboard. Structural member supporting the power turbine.',
  'pt', 2.85);

// ===== Output Shaft =====
const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.11, 6.8, 16), matTitanium);
shaft.rotation.x = Math.PI / 2;
shaft.position.z = -0.6;
addPart(shaft, 'Output Shaft / Power Take-Off',
  'Coaxial output shaft driven by the free power turbine. Runs forward through the center of the engine to the front-mounted output pad that connects to the helicopter transmission. A-sump bearings and carbon seals isolate the driveshaft.',
  'pt', -0.6);

// ===== Accessory Gearbox =====
const agb = new THREE.Group();
const agbCase = new THREE.Mesh(new THREE.BoxGeometry(1.65, 0.85, 1.85), matDark);
agbCase.position.y = 0.15;
agb.add(agbCase);
const agbLid = new THREE.Mesh(new THREE.BoxGeometry(1.5, 0.18, 1.7), matSteel);
agbLid.position.y = 0.55;
agb.add(agbLid);
agb.position.set(0.15, 1.35, -1.6);
addPart(agb, 'Accessory Gearbox (AGB)',
  'Top-mounted accessory gearbox driven by radial drive shaft from the compressor rotor. Powers oil & scavenge pump, fuel pump/HMU, alternator, starter, IPS blower and other accessories. Contains internal oil passages. Accessory Section Module.',
  'full', -1.6);

// ===== Oil System =====
const oilTank = new THREE.Mesh(new THREE.CylinderGeometry(0.48, 0.48, 0.42, 20), matOil);
oilTank.position.set(1.05, 0.55, -3.55);
addPart(oilTank, 'Integrated Oil Tank',
  'Oil tank built into the inlet particle separator main frame (~7 qt). Supplies the self-contained dry-sump oil system.',
  'oil', -3.55);

const fcoc = new THREE.Mesh(new THREE.CylinderGeometry(0.26, 0.26, 0.72, 16), matOil);
fcoc.rotation.z = Math.PI / 2;
fcoc.position.set(1.35, 0.35, -0.6);
addPart(fcoc, 'Fuel-Cooled Oil Cooler (FCOC)',
  'Tube-and-shell fuel-oil heat exchanger. Cools scavenge oil while heating fuel (also acts as fuel de-icer). Self-contained oil cooler.',
  'oil', -0.6);

const oilLine = new THREE.Mesh(new THREE.TubeGeometry(
  new THREE.CatmullRomCurve3([
    new THREE.Vector3(1.05, 0.55, -3.3),
    new THREE.Vector3(1.25, 0.25, -2.2),
    new THREE.Vector3(1.35, 0.35, -1.0)
  ]), 24, 0.045, 8
), matOil);
addPart(oilLine, 'Oil Pressure / Scavenge Lines',
  'Pressurized oil supply and scavenge return lines. All scavenge lines have magnetic chip detectors. Emergency mist lubrication system in A-sump and B-sump provides residual oil + air fogger jets for ≥6 minutes after primary oil loss.',
  'oil', -2.0);

const frontMount = new THREE.Mesh(new THREE.BoxGeometry(0.35, 0.18, 0.55), matMount);
frontMount.position.set(-0.9, -0.95, -3.8);
addPart(frontMount, 'Front Engine Mount', 'Forward structural mount attaching the engine to the airframe.', 'full', -3.8);

const rearMount = new THREE.Mesh(new THREE.BoxGeometry(0.4, 0.2, 0.6), matMount);
rearMount.position.set(0.85, -1.05, 1.8);
addPart(rearMount, 'Rear Engine Mount', 'Aft structural mount.', 'full', 1.8);

// ===== Airflow particles =====
const airParticles = new THREE.Group();
const airGeo = new THREE.BufferGeometry();
const airCount = 220;
const positions = new Float32Array(airCount * 3);
for (let i = 0; i < airCount; i++) {
  positions[i * 3] = (Math.random() - 0.5) * 1.8;
  positions[i * 3 + 1] = (Math.random() - 0.5) * 1.8;
  positions[i * 3 + 2] = -5.2 + Math.random() * 8.5;
}
airGeo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
const airMat = new THREE.PointsMaterial({ color: 0x3dd5f3, size: 0.038, transparent: true, opacity: 0.55 });
const airPoints = new THREE.Points(airGeo, airMat);
airParticles.add(airPoints);
airParticles.visible = false;
engine.add(airParticles);

// Ground
const ground = new THREE.Mesh(new THREE.PlaneGeometry(40, 40), new THREE.MeshStandardMaterial({ color: 0x12161c, roughness: 0.92 }));
ground.rotation.x = -Math.PI / 2;
ground.position.y = -2.2;
ground.receiveShadow = true;
scene.add(ground);

// Interaction
const raycaster = new THREE.Raycaster();
const mouse = new THREE.Vector2();
const card = document.getElementById('card');
const cTitle = document.getElementById('cTitle');
const cDesc = document.getElementById('cDesc');
const closeBtn = document.getElementById('closeCard');

function onPointer(e) {
  const rect = canvas.getBoundingClientRect();
  mouse.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
  mouse.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
  raycaster.setFromCamera(mouse, camera);
  const hits = raycaster.intersectObjects(parts, true);
  if (hits.length) {
    let obj = hits[0].object;
    while (obj && !obj.userData.name) obj = obj.parent;
    if (obj && obj.userData.name) {
      cTitle.textContent = obj.userData.name;
      cDesc.textContent = obj.userData.desc;
      card.style.display = 'block';
    }
  }
}
canvas.addEventListener('pointerdown', onPointer);
closeBtn.addEventListener('click', () => { card.style.display = 'none'; });

// UI controls
let explode = 0;
let skinMode = 0;
let showOil = false;
let showAir = false;

document.getElementById('explode').addEventListener('input', e => {
  explode = e.target.value / 100;
  document.getElementById('exVal').textContent = e.target.value + '%';
});

document.getElementById('bSkin').onclick = () => {
  skinMode = (skinMode + 1) % 3;
  const labels = ['Solid', 'Cutaway', 'X-ray'];
  document.querySelector('#bSkin b').textContent = labels[skinMode];
  updateMaterials();
};

document.getElementById('bOil').onclick = () => {
  showOil = !showOil;
  document.getElementById('bOil').classList.toggle('on', showOil);
  oilLine.visible = showOil;
};

document.getElementById('bAir').onclick = () => {
  showAir = !showAir;
  document.getElementById('bAir').classList.toggle('on', showAir);
  airParticles.visible = showAir;
};

document.querySelectorAll('#seg button').forEach(btn => {
  btn.onclick = () => {
    document.querySelectorAll('#seg button').forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
    const view = btn.dataset.view;
    parts.forEach(p => {
      if (view === 'full') p.visible = true;
      else if (view === 'oil') p.visible = p.userData.group === 'oil' || p.userData.name.includes('Oil') || p === agb;
      else if (view === 'air') p.visible = true;
      else p.visible = p.userData.group === view || p.userData.group === 'full';
    });
    if (view === 'oil') { showOil = true; document.getElementById('bOil').classList.add('on'); oilLine.visible = true; }
  };
});

function updateMaterials() {
  parts.forEach(p => {
    p.traverse(child => {
      if (child.isMesh && child.material) {
        if (skinMode === 2) {
          child.material = matGlass;
        } else if (skinMode === 1) {
          child.material = child.material.clone();
          child.material.transparent = true;
          child.material.opacity = 0.42;
          child.material.side = THREE.DoubleSide;
        } else {
          if (child.userData.origMat) child.material = child.userData.origMat;
        }
      }
    });
  });
}

parts.forEach(p => {
  p.traverse(child => {
    if (child.isMesh) child.userData.origMat = child.material;
  });
});

const clock = new THREE.Clock();
function animate() {
  requestAnimationFrame(animate);
  const t = clock.getElapsedTime();

  parts.forEach(p => {
    const base = p.userData.offsetZ || 0;
    p.position.z = base + explode * (base * 0.38 + 1.1);
  });

  if (showAir) {
    const pos = airGeo.attributes.position.array;
    for (let i = 0; i < airCount; i++) {
      pos[i * 3 + 2] += 0.028;
      if (pos[i * 3 + 2] > 3.8) pos[i * 3 + 2] = -5.2;
    }
    airGeo.attributes.position.needsUpdate = true;
  }

  if (showOil) {
    matOil.emissiveIntensity = 0.35 + Math.sin(t * 2.5) * 0.18;
  }

  controls.update();
  renderer.render(scene, camera);
}
animate();

window.addEventListener('resize', () => {
  camera.aspect = innerWidth / innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(innerWidth, innerHeight);
});

cTitle.textContent = 'T700-GE-401C/D Turboshaft';
cDesc.textContent = 'Front-driven free-turbine turboshaft powering the UH-1Y Venom and AH-1Z Viper. Modular design: Cold Section, Hot Section, Power Turbine, Accessory Gearbox. Tap any component for nomenclature and theory of operation. Approximate geometry based on publicly available information.';
card.style.display = 'block';

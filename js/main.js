import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';

const canvas = document.getElementById('c');
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: false });
renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
renderer.setSize(innerWidth, innerHeight);
renderer.shadowMap.enabled = true;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.1;

const scene = new THREE.Scene();
scene.background = new THREE.Color(0x0a0c10);
scene.fog = new THREE.Fog(0x0a0c10, 18, 45);

const camera = new THREE.PerspectiveCamera(40, innerWidth / innerHeight, 0.1, 100);
camera.position.set(6.5, 2.8, 7.2);

const controls = new OrbitControls(camera, canvas);
controls.enableDamping = true;
controls.target.set(0, 0.2, 0);
controls.minDistance = 2.5;
controls.maxDistance = 22;

// Lighting
scene.add(new THREE.HemisphereLight(0x8899bb, 0x222233, 0.55));
const dir = new THREE.DirectionalLight(0xffffff, 1.35);
dir.position.set(5, 8, 6);
dir.castShadow = true;
scene.add(dir);
const fill = new THREE.DirectionalLight(0x6688cc, 0.35);
fill.position.set(-6, 2, -4);
scene.add(fill);

// Materials
const matMetal = new THREE.MeshStandardMaterial({ color: 0x9aa3ad, metalness: 0.85, roughness: 0.35 });
const matDark = new THREE.MeshStandardMaterial({ color: 0x4a5560, metalness: 0.7, roughness: 0.45 });
const matHot = new THREE.MeshStandardMaterial({ color: 0xc45a3a, metalness: 0.6, roughness: 0.4 });
const matOil = new THREE.MeshStandardMaterial({ color: 0xff9f1a, metalness: 0.3, roughness: 0.5, emissive: 0x331800 });
const matAir = new THREE.MeshStandardMaterial({ color: 0x3dd5f3, transparent: true, opacity: 0.35, emissive: 0x003344 });
const matGlass = new THREE.MeshStandardMaterial({ color: 0x88aacc, transparent: true, opacity: 0.18, metalness: 0.1, roughness: 0.1, side: THREE.DoubleSide });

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

// ===== Inlet Particle Separator / Swirl Frame (front) =====
const ips = new THREE.Group();
const swirl = new THREE.Mesh(new THREE.CylinderGeometry(1.15, 1.15, 0.55, 32), matDark);
swirl.rotation.x = Math.PI / 2;
ips.add(swirl);
const nose = new THREE.Mesh(new THREE.ConeGeometry(0.28, 0.7, 16), matMetal);
nose.rotation.x = -Math.PI / 2;
nose.position.z = 0.35;
ips.add(nose);
for (let i = 0; i < 12; i++) {
  const v = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.45, 0.12), matMetal);
  const a = (i / 12) * Math.PI * 2;
  v.position.set(Math.cos(a) * 0.75, Math.sin(a) * 0.75, 0);
  v.rotation.z = a;
  ips.add(v);
}
ips.position.z = -3.4;
addPart(ips, 'Inlet Particle Separator (IPS) / Swirl Frame', 
  'Front-mounted centrifugal inlet particle separator. Fixed swirl vanes impart ~35° swirl. Heavier sand, dust and FOD are thrown outward into the scroll case and scavenged by the AGB-driven blower. Clean air passes under the splitter nose into the deswirl cascade and compressor. Integrated oil tank, front mounts and anti-ice passages. Critical for UH-1Y/AH-1Z operations in dusty environments.',
  'cold', -3.4);

// ===== Compressor =====
const comp = new THREE.Group();
const stages = [0.95, 0.88, 0.82, 0.76, 0.70];
stages.forEach((r, i) => {
  const disk = new THREE.Mesh(new THREE.CylinderGeometry(r, r * 0.96, 0.28, 24), matMetal);
  disk.rotation.x = Math.PI / 2;
  disk.position.z = i * 0.38;
  comp.add(disk);
  for (let b = 0; b < 18; b++) {
    const bl = new THREE.Mesh(new THREE.BoxGeometry(0.06, r * 0.55, 0.04), matDark);
    const a = (b / 18) * Math.PI * 2;
    bl.position.set(Math.cos(a) * r * 0.7, Math.sin(a) * r * 0.7, i * 0.38);
    bl.rotation.z = a + 0.3;
    comp.add(bl);
  }
});
const imp = new THREE.Mesh(new THREE.CylinderGeometry(0.55, 0.85, 0.45, 24), matMetal);
imp.rotation.x = Math.PI / 2;
imp.position.z = 1.95;
comp.add(imp);
comp.position.z = -2.6;
addPart(comp, 'Compressor Section (5-stage Axial + Centrifugal)', 
  'Five axial stages (one-piece blisks, corrosion-resistant alloy) + single-stage centrifugal impeller. Variable inlet guide vanes (VIGV) and variable stage 1 & 2 stators. Overall pressure ratio ≈ 17:1. Provides high-pressure air to the combustor and bleed air for cooling, anti-icing and IPS scavenge. Cold Section Module.',
  'cold', -2.6);

// ===== Combustor =====
const comb = new THREE.Mesh(new THREE.TorusGeometry(0.72, 0.22, 16, 32), matHot);
comb.rotation.x = Math.PI / 2;
comb.position.z = -0.35;
addPart(comb, 'Annular Combustor', 
  'Through-flow annular combustor with 12 vaporizing fuel injectors + 2 atomizing start nozzles. Central fuel injection for low smoke and good pattern factor. Hastelloy X liner. Releases heat so compressed air expands and accelerates into a stable gas stream for the turbines. Hot Section Module.',
  'hot', -0.35);

// ===== Gas Generator Turbine =====
const ggt = new THREE.Group();
for (let i = 0; i < 2; i++) {
  const t = new THREE.Mesh(new THREE.CylinderGeometry(0.68 - i * 0.04, 0.62 - i * 0.04, 0.32, 20), matHot);
  t.rotation.x = Math.PI / 2;
  t.position.z = i * 0.42;
  ggt.add(t);
}
ggt.position.z = 0.25;
addPart(ggt, 'Gas Generator Turbine (2-stage)', 
  'Two-stage axial turbine that drives the compressor (Ng). Cooled blades and nozzles. Extracts energy from combustor exit gas to power the gas generator spool. Hot Section Module.',
  'hot', 0.25);

// ===== Power Turbine =====
const pt = new THREE.Group();
for (let i = 0; i < 2; i++) {
  const t = new THREE.Mesh(new THREE.CylinderGeometry(0.75 - i * 0.03, 0.70 - i * 0.03, 0.35, 20), matMetal);
  t.rotation.x = Math.PI / 2;
  t.position.z = i * 0.45;
  pt.add(t);
}
pt.position.z = 1.25;
addPart(pt, 'Power Turbine (2-stage Free Turbine)', 
  'Two-stage free power turbine (Np) with tip-shrouded blades. Independent of the gas generator. Extracts remaining energy and drives the output shaft forward through the engine to the aircraft transmission. Power Turbine Module. Front-driven design.',
  'pt', 1.25);

// ===== Exhaust =====
const exh = new THREE.Mesh(new THREE.CylinderGeometry(0.95, 0.78, 1.1, 24), matDark);
exh.rotation.x = Math.PI / 2;
exh.position.z = 2.35;
addPart(exh, 'Exhaust Frame', 
  'Exhaust duct and frame. Directs spent gas overboard. Structural member supporting the power turbine.',
  'pt', 2.35);

// ===== Output Shaft =====
const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.12, 5.8, 12), matMetal);
shaft.rotation.x = Math.PI / 2;
shaft.position.z = -0.5;
addPart(shaft, 'Output Shaft / Power Take-Off', 
  'Coaxial output shaft driven by the free power turbine. Runs forward through the center of the engine to the front-mounted output pad that connects to the helicopter transmission. A-sump bearings and carbon seals isolate the driveshaft.',
  'pt', -0.5);

// ===== Accessory Gearbox =====
const agb = new THREE.Mesh(new THREE.BoxGeometry(1.4, 0.7, 1.6), matDark);
agb.position.set(0, 1.15, -1.8);
addPart(agb, 'Accessory Gearbox (AGB)', 
  'Top-mounted accessory gearbox driven by radial drive shaft from the compressor rotor. Powers oil & scavenge pump, fuel pump/HMU, alternator, starter, IPS blower and other accessories. Contains internal oil passages. Accessory Section Module.',
  'full', -1.8);

// ===== Oil System =====
const oilTank = new THREE.Mesh(new THREE.CylinderGeometry(0.55, 0.55, 0.4, 16), matOil);
oilTank.position.set(0.8, 0.6, -3.0);
addPart(oilTank, 'Integrated Oil Tank', 
  'Oil tank built into the inlet particle separator main frame (~7 qt). Supplies the self-contained dry-sump oil system.',
  'oil', -3.0);

const foc = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.22, 0.6, 12), matOil);
foc.rotation.z = Math.PI / 2;
foc.position.set(1.1, 0.4, -0.8);
addPart(foc, 'Fuel-Cooled Oil Cooler (FCOC)', 
  'Tube-and-shell fuel-oil heat exchanger. Cools scavenge oil while heating fuel (also acts as fuel de-icer). Self-contained oil cooler.',
  'oil', -0.8);

const oilLine1 = new THREE.Mesh(new THREE.TubeGeometry(
  new THREE.CatmullRomCurve3([
    new THREE.Vector3(0.8, 0.6, -2.7),
    new THREE.Vector3(1.0, 0.3, -1.8),
    new THREE.Vector3(1.1, 0.4, -1.0)
  ]), 20, 0.04, 8
), matOil);
addPart(oilLine1, 'Oil Pressure / Scavenge Lines', 
  'Pressurized oil supply and scavenge return lines. All scavenge lines have magnetic chip detectors. Emergency mist lubrication system in A-sump and B-sump provides residual oil + air fogger jets for ≥6 minutes after primary oil loss.',
  'oil', -1.5);

// ===== Airflow particles =====
const airParticles = new THREE.Group();
const airGeo = new THREE.BufferGeometry();
const airCount = 180;
const positions = new Float32Array(airCount * 3);
for (let i = 0; i < airCount; i++) {
  positions[i * 3] = (Math.random() - 0.5) * 1.6;
  positions[i * 3 + 1] = (Math.random() - 0.5) * 1.6;
  positions[i * 3 + 2] = -4.2 + Math.random() * 7;
}
airGeo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
const airMat = new THREE.PointsMaterial({ color: 0x3dd5f3, size: 0.045, transparent: true, opacity: 0.6 });
const airPoints = new THREE.Points(airGeo, airMat);
airParticles.add(airPoints);
airParticles.visible = false;
engine.add(airParticles);

// Ground
const ground = new THREE.Mesh(new THREE.PlaneGeometry(30, 30), new THREE.MeshStandardMaterial({ color: 0x111418, roughness: 0.9 }));
ground.rotation.x = -Math.PI / 2;
ground.position.y = -1.8;
ground.receiveShadow = true;
scene.add(ground);

// Interaction
const raycaster = new THREE.Raycaster();
const mouse = new THREE.Vector2();
const card = document.getElementById('card');
const cTitle = document.getElementById('cTitle');
const cDesc = document.getElementById('cDesc');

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

// UI controls
let explode = 0;
let skinMode = 0;
let showOil = false;
let showAir = false;
let showLabels = true;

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
  oilTank.visible = showOil || true;
  foc.visible = showOil || true;
  oilLine1.visible = showOil;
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
    if (view === 'oil') { showOil = true; document.getElementById('bOil').classList.add('on'); oilLine1.visible = true; }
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
          child.material.opacity = 0.45;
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
    p.position.z = base + explode * (base * 0.45 + 0.8);
  });

  if (showAir) {
    const pos = airGeo.attributes.position.array;
    for (let i = 0; i < airCount; i++) {
      pos[i * 3 + 2] += 0.025;
      if (pos[i * 3 + 2] > 3.2) pos[i * 3 + 2] = -4.2;
    }
    airGeo.attributes.position.needsUpdate = true;
  }

  if (showOil) {
    matOil.emissiveIntensity = 0.4 + Math.sin(t * 3) * 0.2;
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
cDesc.textContent = 'Front-driven free-turbine turboshaft powering the UH-1Y Venom and AH-1Z Viper. Modular design: Cold Section, Hot Section, Power Turbine, Accessory Gearbox. Click any component for detailed nomenclature and theory of operation. Approximate geometry based on publicly available information.';
card.style.display = 'block';

 import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';

// setting up scence,camera,renderer and orbit controls
const scene = new THREE.Scene();
scene.background = new THREE.Color(0x87ceeb);

const sizes = { width: window.innerWidth, height: window.innerHeight };
const camera = new THREE.PerspectiveCamera(70, sizes.width / sizes.height, 0.1, 200);
camera.position.set(15, 12, 20);
scene.add(camera);

const renderer = new THREE.WebGLRenderer({ antialias: true });
renderer.setSize(sizes.width, sizes.height);
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.shadowMap.enabled = true;
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
document.body.appendChild(renderer.domElement);

const controls = new OrbitControls(camera, renderer.domElement);
controls.enableDamping = true;

// texture loading
const tl = new THREE.TextureLoader();
function rep(tex, x, z) {
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(x, z);
  return tex;
}

// textures
const grassTex = rep(tl.load('/textures/grass.jpg'), 6, 8);
const roadTex = rep(tl.load('/textures/asphalt.png'), 2, 8);
const sidewalkTex = rep(tl.load('/textures/concrete.png'), 2, 2);
const brickTex = tl.load('/textures/brick.jpg');
const concTex = rep(tl.load('/textures/concrete.png'), 2, 2); 
const glassTex = tl.load('/textures/glass.jpg');

// materials
const grassMat = new THREE.MeshLambertMaterial({ map: grassTex, color: 0x33aa33 });
const roadMat = new THREE.MeshStandardMaterial({ map: roadTex, roughness: 0.9 });
const sidewalkMat = new THREE.MeshStandardMaterial({ map: sidewalkTex, roughness: 0.9 });
const brickMat = new THREE.MeshStandardMaterial({ map: brickTex, roughness: 0.4, metalness: 0.2 });
const concMat = new THREE.MeshStandardMaterial({ map: concTex, roughness: 0.3, metalness: 0.1 });

// Transparent glass using texture
const glassMat = new THREE.MeshPhysicalMaterial({
  map: glassTex,
  color: 0xffffff,
  transparent: true,
  opacity: 0.6,
  roughness: 0.05,
  metalness: 0,
  transmission: 0.8,
  thickness: 0.15,
  envMapIntensity: 1,
  depthWrite: false,
  side: THREE.DoubleSide
});

// main grass ground
const grass = new THREE.Mesh(new THREE.PlaneGeometry(25, 45), grassMat);
grass.rotation.x = -Math.PI / 2;
scene.add(grass);

function plane(w, h, x, z, mat) {
  const p = new THREE.Mesh(new THREE.PlaneGeometry(w, h), mat);
  p.rotation.x = -Math.PI / 2;
  p.position.set(x, 0.01, z);
  scene.add(p);
}

// Roads & sidewalks
plane(4, 33, 0, 6, roadMat);
plane(2, 33, -3, 6, sidewalkMat);
plane(2, 33, 3, 6, sidewalkMat);
plane(25, 3.8, 0, -12, roadMat);
plane(25, 0.75, 0, -10.125, sidewalkMat);
plane(25, 2, 0, -15, sidewalkMat);
[2, 8, 16].forEach(z => plane(9, 1, 8, z, sidewalkMat));

const roundabout = new THREE.Mesh(
  new THREE.CylinderGeometry(2, 2, 0.2, 30),
  grassMat
);
roundabout.position.set(0, 0.05, -12);
scene.add(roundabout);


const rectorate = new THREE.Mesh(new THREE.BoxGeometry(17, 6, 6), brickMat);
rectorate.position.set(-4, 3, -18);
scene.add(rectorate);

const lectureHall = new THREE.Mesh(new THREE.BoxGeometry(8, 4, 4), concMat);
lectureHall.position.set(8, 2, -18);
scene.add(lectureHall);

// Interactive buildings with concrete texture
const lightGreenBuilding = new THREE.Mesh(
  new THREE.BoxGeometry(7.5, 2, 3),
  concMat.clone()
);
lightGreenBuilding.position.set(8.5, 1, 0);
scene.add(lightGreenBuilding);

const pinkBuilding = new THREE.Mesh(
  new THREE.BoxGeometry(2, 3, 5),
  concMat.clone()
);
pinkBuilding.position.set(11.5, 1.5, 8);
scene.add(pinkBuilding);

// transparent glass to the side of building
const pinkGlass = new THREE.Mesh(
  new THREE.PlaneGeometry(1.8, 2.5),
  glassMat
);
pinkGlass.position.set(11.5, 1.5, 10.51);
pinkGlass.renderOrder = 10;
scene.add(pinkGlass);

//adding a car in the middle of the road
const car = new THREE.Group();
const carPaint = new THREE.MeshPhysicalMaterial({
  color: 0xff0000, metalness: 0.6, roughness: 0.1, clearcoat: 1, clearcoatRoughness: 0.05
});
const carBody = new THREE.Mesh(new THREE.BoxGeometry(1.8, 0.5, 3.5), carPaint);
carBody.position.set(0, 0.35, 6);
car.add(carBody);
const carTop = new THREE.Mesh(new THREE.BoxGeometry(1.4, 0.5, 2), carPaint);
carTop.position.set(0, 0.85, 5.9);
car.add(carTop);
const carWindowMat = new THREE.MeshPhysicalMaterial({
  transparent: true, opacity: 0.6, transmission: 1, roughness: 0.05, thickness: 0.5, depthWrite: false
});
const carWindow = new THREE.Mesh(new THREE.BoxGeometry(1.3, 0.4, 1.8), carWindowMat);
carWindow.position.set(0, 0.85, 6);
car.add(carWindow);

const wheelMat = new THREE.MeshStandardMaterial({ color: 0x111111 });
[-0.7, 0.7].forEach(x => [-1.2, 1.2].forEach(z => {
  const wheel = new THREE.Mesh(new THREE.CylinderGeometry(0.3, 0.3, 0.2, 16), wheelMat);
  wheel.rotation.z = Math.PI / 2;
  wheel.position.set(x, 0.15, 6 + z);
  car.add(wheel);
}));
scene.add(car);

//general lighting
scene.add(new THREE.HemisphereLight(0xbfd9ff, 0x444444, 1));
scene.add(new THREE.AmbientLight(0xffffff, 0.6));
const sun = new THREE.DirectionalLight(0xffffff, 1.2);
sun.position.set(-10, 15, 10);
sun.castShadow = true;
scene.add(sun);

// light poles
const poleMat = new THREE.MeshStandardMaterial({ color: 0x555555 });
const capMat = new THREE.MeshStandardMaterial({ emissive: 0xffd27f, emissiveIntensity: 1.5 });
const streetLights = [];
function createStreetLight(x, z) {
  const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.1, 4, 8), poleMat);
  pole.position.set(x, 2, z);
  scene.add(pole);
  const cap = new THREE.Mesh(new THREE.SphereGeometry(0.2, 16, 16), capMat);
  cap.position.set(x, 4, z);
  scene.add(cap);
  const spot = new THREE.SpotLight(0xffd27f, 30, 25, Math.PI / 4, 0.3, 2);
  spot.position.set(x, 4, z);
  spot.target.position.set(x - 1.5, 0, z);
  scene.add(spot, spot.target);
  streetLights.push(spot);
}
const streetZPositions = [-10, -3, 4, 11, 17];
streetZPositions.forEach(z => createStreetLight(3, z));

// adding gtlf model
const treeLoader = new GLTFLoader();
treeLoader.load('/models/tree/tree.gltf', (gltf) => {
  const treeModel = gltf.scene;
  const treePositions = [-7, 6, 17];
  treePositions.forEach(z => {
    const tree = treeModel.clone();
    tree.scale.set(0.5, 0.5, 0.5);
    tree.position.set(-3, 0, z);
    scene.add(tree);
  });
});

// changing color of builings on click
const raycaster = new THREE.Raycaster();
const mouse = new THREE.Vector2();
const interactiveBuildings = [lightGreenBuilding, pinkBuilding];
let currentHovered = null;

window.addEventListener('mousemove', (event) => {
  mouse.x = (event.clientX / window.innerWidth) * 2 - 1;
  mouse.y = -(event.clientY / window.innerHeight) * 2 + 1;
  raycaster.setFromCamera(mouse, camera);
  const intersects = raycaster.intersectObjects(interactiveBuildings);
  if (intersects.length > 0) {
    if (currentHovered !== intersects[0].object) {
      if (currentHovered) currentHovered.material.emissive?.setHex(0x000000);
      currentHovered = intersects[0].object;
      if (currentHovered.material.emissive) currentHovered.material.emissive.setHex(0x333333);
    }
  } else if (currentHovered) {
    currentHovered.material.emissive?.setHex(0x000000);
    currentHovered = null;
  }
});

window.addEventListener('click', (event) => {
  mouse.x = (event.clientX / window.innerWidth) * 2 - 1;
  mouse.y = -(event.clientY / window.innerHeight) * 2 + 1;
  raycaster.setFromCamera(mouse, camera);
  const intersects = raycaster.intersectObjects(interactiveBuildings);
  intersects.forEach(hit => hit.object.material.color.set(Math.random() * 0xffffff));
});

// animationg lights and moving car
const clock = new THREE.Clock();
function animate() {
  const t = clock.getElapsedTime();
  streetLights.forEach((l, i) => l.intensity = 25 + 10 * Math.sin(t * 5 + i));
  car.rotation.y = 0.02 * Math.sin(t);
  controls.update();
  renderer.render(scene, camera);
  requestAnimationFrame(animate);
}
animate();


window.addEventListener('resize', () => {
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(window.innerWidth, window.innerHeight);
});

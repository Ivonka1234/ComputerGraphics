import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls';

const scene = new THREE.Scene();
scene.background = new THREE.Color(0xF8CEEC);
const infoPanel = document.getElementById("infoPanel");


const renderer = new THREE.WebGLRenderer({ antialias: true });
renderer.setSize(window.innerWidth, window.innerHeight);
document.getElementById("scene").appendChild(renderer.domElement);

const camera = new THREE.PerspectiveCamera(
    75,
    window.innerWidth / window.innerHeight,
    0.1,
    100
);
camera.position.set(2, 2, 7);
scene.add(camera);

const controls = new OrbitControls(camera, renderer.domElement);
controls.enableDamping = true;

// Raycaster
const raycaster = new THREE.Raycaster();
const mouse = new THREE.Vector2();

const cubes = [];
let lastSelectedCube = null;
let lastSelectedCubeColor = null;

// Create random cubes
for (let i = 0; i < 30; i++) {
    const size = randBetween(0.4, 1.2);
    const geometry = new THREE.BoxGeometry(size, size, size);
    const material = new THREE.MeshStandardMaterial({
        color: getRandomColor()
    });

    const cube = new THREE.Mesh(geometry, material);

    cube.userData.size = size;

    cube.position.set(
        randBetween(-5, 5),
        randBetween(-3, 3),
        randBetween(-5, 1)
    );

    scene.add(cube);
    cubes.push(cube);
}


const light = new THREE.DirectionalLight(0xffffff, 1.2);
light.position.set(3, 5, 5);
scene.add(light);

scene.add(new THREE.AmbientLight(0xffffff, 0.5));

window.addEventListener("click", (event) => {

    const rect = renderer.domElement.getBoundingClientRect();

    mouse.x = ((event.clientX - rect.left) / rect.width) * 2 - 1;
    mouse.y = -((event.clientY - rect.top) / rect.height) * 2 + 1;

    raycaster.setFromCamera(mouse, camera);
    const intersects = raycaster.intersectObjects(cubes);

    if (intersects.length > 0) {
        const selectedCube = intersects[0].object;

        if (lastSelectedCube && lastSelectedCube !== selectedCube) {
            lastSelectedCube.material.color.set(lastSelectedCubeColor);
            scaleBack(lastSelectedCube);
        }

        lastSelectedCube = selectedCube;
        lastSelectedCubeColor = selectedCube.material.color.getHex();

        selectedCube.material.color.set(getRandomColor());
        scaleUp(selectedCube);
        
        updatePanel(selectedCube);
    } else {
        if (lastSelectedCube) {
            lastSelectedCube.material.color.set(lastSelectedCubeColor);
            scaleBack(lastSelectedCube);
        }
        lastSelectedCube = null;
        infoPanel.textContent = "No object selected.";
    }
});


function scaleUp(cube) {
    cube.userData.targetScale = 1.3;
}
function scaleBack(cube) {
    cube.userData.targetScale = 1.0;
}


function updatePanel(cube) {
    infoPanel.innerHTML = `
        <b style="font-size:16px;">Cube Information</b><br><br>
        <b>Position:</b> (${cube.position.x.toFixed(2)}, 
                          ${cube.position.y.toFixed(2)}, 
                          ${cube.position.z.toFixed(2)})<br>
        <b>Size:</b> ${cube.userData.size.toFixed(2)}<br>
        <b>Color:</b> #${cube.material.color.getHexString()}
    `;
}

function animate(time) {
    controls.update();

    cubes.forEach((cube, index) => {

        if (cube.userData.targetScale) {
            cube.scale.lerp(
                new THREE.Vector3(
                    cube.userData.targetScale,
                    cube.userData.targetScale,
                    cube.userData.targetScale
                ),
                0.1
            );
        }
        
        
        cube.rotation.x += 0.003;
        cube.rotation.y += 0.004;
        cube.rotation.z = Math.sin(time * 0.001 + index) * 0.1;
    });

    renderer.render(scene, camera);
    requestAnimationFrame(animate);
}
animate();


window.addEventListener("resize", () => {
    renderer.setSize(window.innerWidth, window.innerHeight);
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
});

function randBetween(min, max) {
    return Math.random() * (max - min) + min;
}
function getRandomColor() {
    return Math.random() * 0xffffff;
}

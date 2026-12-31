import * as THREE from 'https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.js';

// ==========================================
// 1. SETUP
// ==========================================

const container = document.getElementById("garden3d");

if (!container) {
    throw new Error("Garden container not found.");
}

const scene = new THREE.Scene();

scene.background = new THREE.Color(0x101526);
scene.fog = new THREE.FogExp2(0x172235, 0.018);

const camera = new THREE.PerspectiveCamera(
    55,
    1,
    0.1,
    150
);

camera.position.set(0, 5, 13);

const renderer = new THREE.WebGLRenderer({
    antialias: true,
    alpha: false,
    powerPreference: "high-performance"
});

renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.5));
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.25;

container.appendChild(renderer.domElement);


// ==========================================
// 2. RESPONSIVE RENDERING
// ==========================================

function resizeGarden() {
    const width = container.clientWidth;
    const height = container.clientHeight;

    if (!width || !height) return;

    camera.aspect = width / height;
    camera.updateProjectionMatrix();

    renderer.setSize(width, height, false);
}

const resizeObserver = new ResizeObserver(resizeGarden);
resizeObserver.observe(container);

window.addEventListener("resize", resizeGarden);


// ==========================================
// 3. LIGHTING
// ==========================================

const ambientLight = new THREE.HemisphereLight(
    0xc9d9ff,
    0x26321f,
    1.5
);

scene.add(ambientLight);

const moonLight = new THREE.DirectionalLight(
    0xc7d5ff,
    2.2
);

moonLight.position.set(-8, 14, -5);
moonLight.castShadow = true;

moonLight.shadow.mapSize.set(1024, 1024);

moonLight.shadow.camera.left = -20;
moonLight.shadow.camera.right = 20;
moonLight.shadow.camera.top = 20;
moonLight.shadow.camera.bottom = -20;

scene.add(moonLight);

const warmLight = new THREE.PointLight(
    0xffb9d7,
    45,
    30,
    2
);

warmLight.position.set(0, 5, 2);
scene.add(warmLight);


// ==========================================
// 4. MOON
// ==========================================

const moonGeometry = new THREE.SphereGeometry(1.5, 48, 48);

const moonMaterial = new THREE.MeshBasicMaterial({
    color: 0xfff1dc
});

const moon = new THREE.Mesh(moonGeometry, moonMaterial);

moon.position.set(-9, 12, -22);

scene.add(moon);

const moonGlow = new THREE.PointLight(
    0xffdfc2,
    100,
    45
);

moonGlow.position.copy(moon.position);

scene.add(moonGlow);


// ==========================================
// 5. GROUND / NATURAL TERRAIN
// ==========================================

const groundGeometry = new THREE.PlaneGeometry(
    100,
    100,
    80,
    80
);

groundGeometry.rotateX(-Math.PI / 2);

const positions = groundGeometry.attributes.position;

for (let i = 0; i < positions.count; i++) {

    const x = positions.getX(i);
    const z = positions.getZ(i);

    const hill =
        Math.sin(x * 0.16) * 0.35 +
        Math.cos(z * 0.13) * 0.3 +
        Math.sin((x + z) * 0.09) * 0.2;

    positions.setY(i, hill);
}

groundGeometry.computeVertexNormals();

const groundMaterial = new THREE.MeshStandardMaterial({
    color: 0x304d39,
    roughness: 1,
    metalness: 0
});

const ground = new THREE.Mesh(
    groundGeometry,
    groundMaterial
);

ground.receiveShadow = true;

scene.add(ground);


// ==========================================
// 6. CURVED STONE PATHWAY
// ==========================================

const pathPoints = [
    new THREE.Vector3(0, 0.1, 13),
    new THREE.Vector3(0.4, 0.1, 9),
    new THREE.Vector3(-1.2, 0.1, 5),
    new THREE.Vector3(-0.8, 0.1, 1),
    new THREE.Vector3(1.5, 0.1, -4),
    new THREE.Vector3(0.8, 0.1, -10),
    new THREE.Vector3(0, 0.1, -16)
];

const pathCurve = new THREE.CatmullRomCurve3(pathPoints);

const pathGeometry = new THREE.TubeGeometry(
    pathCurve,
    100,
    1.05,
    8,
    false
);

const pathMaterial = new THREE.MeshStandardMaterial({
    color: 0x817c79,
    roughness: 0.95
});

const pathway = new THREE.Mesh(pathGeometry, pathMaterial);

pathway.receiveShadow = true;

scene.add(pathway);


// ==========================================
// 7. STONE DETAILS
// ==========================================

const stoneMaterial = new THREE.MeshStandardMaterial({
    color: 0xb2a7a0,
    roughness: 1
});

for (let i = 0; i < 75; i++) {

    const t = i / 75;

    const point = pathCurve.getPoint(t);

    const stone = new THREE.Mesh(
        new THREE.BoxGeometry(
            0.35 + Math.random() * 0.3,
            0.07,
            0.35 + Math.random() * 0.25
        ),
        stoneMaterial
    );

    stone.position.set(
        point.x + (Math.random() - 0.5) * 1.5,
        point.y + 0.08,
        point.z + (Math.random() - 0.5) * 1.5
    );

    stone.rotation.y = Math.random() * Math.PI;

    scene.add(stone);
}


// ==========================================
// 8. REALISTIC FANTASY BLOSSOM TREES
// ==========================================

const treeGroups = [];

const trunkMaterial = new THREE.MeshStandardMaterial({
    color: 0x493025,
    roughness: 0.95
});

const branchMaterial = new THREE.MeshStandardMaterial({
    color: 0x60402f,
    roughness: 0.95
});

const blossomPalette = [
    0xffc1d8,
    0xffd6e5,
    0xffedf3,
    0xeaaac9,
    0xf5c5df
];

function createBranch(parent, start, end, radius) {

    const direction = new THREE.Vector3().subVectors(end, start);

    const length = direction.length();

    const geometry = new THREE.CylinderGeometry(
        radius * 0.65,
        radius,
        length,
        7
    );

    const branch = new THREE.Mesh(
        geometry,
        branchMaterial
    );

    branch.position.copy(start).add(end).multiplyScalar(0.5);

    branch.quaternion.setFromUnitVectors(
        new THREE.Vector3(0, 1, 0),
        direction.normalize()
    );

    branch.castShadow = true;

    parent.add(branch);

    return branch;
}


// Individual detailed flower

function createBlossom(parent, position, size) {

    const flower = new THREE.Group();

    flower.position.copy(position);

    const color = blossomPalette[
        Math.floor(Math.random() * blossomPalette.length)
    ];

    const petalMaterial = new THREE.MeshStandardMaterial({
        color: color,
        roughness: 0.8
    });

    const centerMaterial = new THREE.MeshStandardMaterial({
        color: 0xffe7a7,
        emissive: 0x4a2910,
        roughness: 0.7
    });

    for (let i = 0; i < 5; i++) {

        const angle = (i / 5) * Math.PI * 2;

        const petal = new THREE.Mesh(
            new THREE.SphereGeometry(
                size * 0.35,
                7,
                7
            ),
            petalMaterial
        );

        petal.position.set(
            Math.cos(angle) * size * 0.32,
            Math.sin(angle) * size * 0.32,
            0
        );

        petal.scale.set(1, 0.7, 0.55);

        flower.add(petal);
    }

    const center = new THREE.Mesh(
        new THREE.SphereGeometry(size * 0.16, 7, 7),
        centerMaterial
    );

    flower.add(center);

    parent.add(flower);

    return flower;
}


// Blossom canopy cluster

function createCanopyCluster(parent, position, radius) {

    const cluster = new THREE.Group();

    cluster.position.copy(position);

    const clusterMaterial = new THREE.MeshStandardMaterial({
        color: blossomPalette[
            Math.floor(Math.random() * blossomPalette.length)
        ],
        roughness: 0.9
    });

    // Smaller foliage-like blossom masses

    for (let i = 0; i < 5; i++) {

        const angle = Math.random() * Math.PI * 2;

        const distance = Math.random() * radius * 0.55;

        const size = radius * (
            0.35 + Math.random() * 0.25
        );

        const mass = new THREE.Mesh(
            new THREE.IcosahedronGeometry(size, 1),
            clusterMaterial
        );

        mass.position.set(
            Math.cos(angle) * distance,
            (Math.random() - 0.5) * radius,
            Math.sin(angle) * distance
        );

        mass.scale.y = 0.8 + Math.random() * 0.4;

        cluster.add(mass);
    }

    // Detailed flowers distributed around cluster

    for (let i = 0; i < 9; i++) {

        const angle = Math.random() * Math.PI * 2;

        const distance = Math.random() * radius * 0.8;

        const flowerPosition = new THREE.Vector3(
            Math.cos(angle) * distance,
            (Math.random() - 0.5) * radius * 1.4,
            Math.sin(angle) * distance
        );

        createBlossom(
            cluster,
            flowerPosition,
            0.16 + Math.random() * 0.09
        );
    }

    parent.add(cluster);

    return cluster;
}


// Complete tree

function createTree(x, z, scale = 1) {

    const tree = new THREE.Group();

    tree.position.set(x, 0, z);

    tree.scale.setScalar(scale);

    // Main curved trunk

    const trunkPoints = [
        new THREE.Vector3(0, 0, 0),
        new THREE.Vector3(0.12, 1.1, 0),
        new THREE.Vector3(-0.08, 2.2, 0.05),
        new THREE.Vector3(0.1, 3.3, 0)
    ];

    const trunkCurve = new THREE.CatmullRomCurve3(
        trunkPoints
    );

    const trunkGeometry = new THREE.TubeGeometry(
        trunkCurve,
        18,
        0.23,
        8,
        false
    );

    const trunk = new THREE.Mesh(
        trunkGeometry,
        trunkMaterial
    );

    trunk.castShadow = true;

    tree.add(trunk);


    // Main branches

    const branchTips = [];

    for (let i = 0; i < 9; i++) {

        const angle = (i / 9) * Math.PI * 2;

        const height = 2.1 + Math.random() * 1.3;

        const start = new THREE.Vector3(
            0,
            height,
            0
        );

        const end = new THREE.Vector3(
            Math.cos(angle) * (1.1 + Math.random() * 0.6),
            height + 0.9 + Math.random() * 0.7,
            Math.sin(angle) * (1.1 + Math.random() * 0.6)
        );

        createBranch(
            tree,
            start,
            end,
            0.11
        );

        branchTips.push(end);
    }


    // Secondary branches

    branchTips.forEach((tip) => {

        for (let j = 0; j < 2; j++) {

            const angle = Math.random() * Math.PI * 2;

            const end = tip.clone().add(
                new THREE.Vector3(
                    Math.cos(angle) * 0.75,
                    0.5 + Math.random() * 0.5,
                    Math.sin(angle) * 0.75
                )
            );

            createBranch(
                tree,
                tip,
                end,
                0.055
            );

        }

    });


    // Layered blossom canopy

    const canopyPositions = [
        [0, 4.6, 0],
        [-1.1, 4.3, 0.2],
        [1.1, 4.4, -0.1],
        [0.2, 5.1, 0.9],
        [-0.4, 5.2, -0.9],
        [0.8, 4.9, -1.0],
        [-0.9, 4.8, 0.9],
        [0, 5.7, 0]
    ];

    canopyPositions.forEach((position) => {

        const canopy = createCanopyCluster(
            tree,
            new THREE.Vector3(
                position[0],
                position[1],
                position[2]
            ),
            0.85 + Math.random() * 0.25
        );

        canopy.rotation.y = Math.random() * Math.PI * 2;

    });


    scene.add(tree);

    treeGroups.push(tree);

    return tree;
}


// Garden tree arrangement

createTree(-5, -3, 1.15);
createTree(5, -5, 1.1);

createTree(-7, -11, 1.35);
createTree(7, -12, 1.3);

createTree(-5, 5, 0.9);
createTree(5, 6, 0.95);

createTree(-9, -19, 1.5);
createTree(9, -20, 1.45);



// ==========================================
// 9. FLOWERS
// ==========================================

const flowerColors = [
    0xffd4e5,
    0xffffff,
    0xe9b8ff,
    0xffb9ca
];

const flowerGroups = [];

function createFlower(x, z) {

    const flower = new THREE.Group();

    flower.position.set(x, 0.2, z);

    const color = flowerColors[
        Math.floor(Math.random() * flowerColors.length)
    ];

    const petalMaterial = new THREE.MeshStandardMaterial({
        color,
        roughness: 0.7
    });

    const centerMaterial = new THREE.MeshStandardMaterial({
        color: 0xffe4a0
    });

    for (let i = 0; i < 5; i++) {

        const angle = (i / 5) * Math.PI * 2;

        const petal = new THREE.Mesh(
            new THREE.SphereGeometry(0.11, 8, 8),
            petalMaterial
        );

        petal.position.set(
            Math.cos(angle) * 0.12,
            0.12,
            Math.sin(angle) * 0.12
        );

        petal.scale.set(1, 0.5, 1);

        flower.add(petal);
    }

    const center = new THREE.Mesh(
        new THREE.SphereGeometry(0.07, 8, 8),
        centerMaterial
    );

    center.position.y = 0.13;

    flower.add(center);

    const stem = new THREE.Mesh(
        new THREE.CylinderGeometry(0.025, 0.035, 0.35, 5),
        new THREE.MeshStandardMaterial({
            color: 0x315a35
        })
    );

    stem.position.y = -0.05;

    flower.add(stem);

    scene.add(flower);

    flowerGroups.push(flower);
}


// Distribute flowers around the pathway

for (let i = 0; i < 130; i++) {

    const x = (Math.random() - 0.5) * 18;
    const z = Math.random() * -30 + 10;

    if (Math.abs(x) > 2.2) {
        createFlower(x, z);
    }
}


// ==========================================
// 10. FIREFLIES
// ==========================================

const fireflies = [];

const fireflyGeometry = new THREE.SphereGeometry(0.055, 8, 8);

for (let i = 0; i < 65; i++) {

    const material = new THREE.MeshBasicMaterial({
        color: 0xffe6a0
    });

    const firefly = new THREE.Mesh(
        fireflyGeometry,
        material
    );

    firefly.position.set(
        (Math.random() - 0.5) * 22,
        0.5 + Math.random() * 5,
        (Math.random() - 0.5) * 35
    );

    scene.add(firefly);

    fireflies.push({
        mesh: firefly,
        baseY: firefly.position.y,
        speed: 0.5 + Math.random(),
        offset: Math.random() * 10
    });
}


// ==========================================
// 11. FLOATING PARTICLES
// ==========================================

const dustParticles = [];

const dustGeometry = new THREE.SphereGeometry(0.025, 6, 6);

for (let i = 0; i < 100; i++) {

    const particle = new THREE.Mesh(
        dustGeometry,
        new THREE.MeshBasicMaterial({
            color: 0xffd6e6,
            transparent: true,
            opacity: 0.7
        })
    );

    particle.position.set(
        (Math.random() - 0.5) * 20,
        Math.random() * 7,
        (Math.random() - 0.5) * 30
    );

    scene.add(particle);

    dustParticles.push({
        mesh: particle,
        speed: 0.15 + Math.random() * 0.3,
        offset: Math.random() * 10
    });
}


// ==========================================
// 12. CAMERA INTERACTION
// ==========================================

let pointerDown = false;
let previousX = 0;
let previousY = 0;

let targetRotation = 0;
let targetHeight = 0;

let cameraRotation = 0;

renderer.domElement.addEventListener("pointerdown", (event) => {

    pointerDown = true;

    previousX = event.clientX;
    previousY = event.clientY;

    renderer.domElement.setPointerCapture(event.pointerId);
});

renderer.domElement.addEventListener("pointermove", (event) => {

    if (!pointerDown) return;

    const deltaX = event.clientX - previousX;
    const deltaY = event.clientY - previousY;

    targetRotation += deltaX * 0.003;
    targetHeight += deltaY * 0.012;

    targetHeight = THREE.MathUtils.clamp(
        targetHeight,
        -1.5,
        2
    );

    previousX = event.clientX;
    previousY = event.clientY;
});

function stopDragging() {
    pointerDown = false;
}

renderer.domElement.addEventListener("pointerup", stopDragging);
renderer.domElement.addEventListener("pointercancel", stopDragging);
renderer.domElement.addEventListener("lostpointercapture", stopDragging);


// ==========================================
// 13. ANIMATION
// ==========================================

const clock = new THREE.Clock();

function animate() {

    requestAnimationFrame(animate);

    const time = clock.getElapsedTime();

    // Fireflies

    fireflies.forEach((firefly) => {

        const mesh = firefly.mesh;

        mesh.position.y =
            firefly.baseY +
            Math.sin(time * firefly.speed + firefly.offset) * 0.6;

        const glow =
            0.4 +
            Math.sin(time * 2 + firefly.offset) * 0.4;

        mesh.material.opacity = glow;
    });

    // Floating magical particles

    dustParticles.forEach((particle) => {

        particle.mesh.position.y += particle.speed * 0.008;

        particle.mesh.position.x +=
            Math.sin(time + particle.offset) * 0.002;

        if (particle.mesh.position.y > 8) {
            particle.mesh.position.y = 0.3;
        }
    });

    // Cinematic camera movement

    cameraRotation +=
        (targetRotation - cameraRotation) * 0.04;

    camera.position.x =
        Math.sin(cameraRotation) * 3 +
        Math.sin(time * 0.15) * 0.3;

    camera.position.y =
        5 + targetHeight +
        Math.sin(time * 0.25) * 0.15;

    camera.position.z =
        13 - time * 0.025;

    camera.lookAt(
        Math.sin(cameraRotation) * 2,
        2.5 + targetHeight * 0.3,
        -8
    );

    renderer.render(scene, camera);
}


// ==========================================
// 14. START
// ==========================================

resizeGarden();
animate();

console.log("✨ Shreyu's magical garden is ready!");
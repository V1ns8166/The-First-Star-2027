// ============================================
// SHREYU 2027 — MAIN SCRIPT
// ============================================


// ============================================
// 1. SCENE ELEMENTS
// ============================================

const intro = document.getElementById("intro");
const invitation = document.getElementById("invitation");
const letterScene = document.getElementById("letterScene");
const yearScene = document.getElementById("yearScene");
const finalScene = document.getElementById("finalScene");

const openButton = document.getElementById("openButton");
const letterButton = document.getElementById("letterButton");
const continueButton = document.getElementById("continueButton");
const celebrateButton = document.getElementById("celebrateButton");

const envelope = document.getElementById("envelope");


// ============================================
// 2. SCENE TRANSITIONS
// ============================================

let transitionRunning = false;

function changeScene(from, to) {

    if (!from || !to || transitionRunning) return;

    transitionRunning = true;

    from.classList.remove("visible");

    from.classList.add("hidden");

    setTimeout(() => {

        to.classList.remove("hidden");

        to.classList.add("visible");

        transitionRunning = false;

    }, 700);
}


// ============================================
// 3. OPENING SCENE
// ============================================

if (openButton) {

    openButton.addEventListener("click", () => {

        changeScene(intro, invitation);

    });

}


// ============================================
// 4. ENVELOPE SCENE
// ============================================

if (letterButton) {

    letterButton.addEventListener("click", () => {

        changeScene(invitation, letterScene);

    });

}

if (envelope) {

    envelope.addEventListener("click", () => {

        if (letterButton) {
            letterButton.click();
        }

    });

}


// ============================================
// 5. LETTER SCENE
// ============================================

if (continueButton) {

    continueButton.addEventListener("click", () => {

        changeScene(letterScene, yearScene);

    });

}


// ============================================
// 6. BACKGROUND MUSIC
// ============================================

const music = document.getElementById("backgroundMusic");

const musicButton = document.getElementById("musicButton");

let musicStarted = false;

if (music && musicButton) {

    music.volume = 0.7;

    async function startMusic() {

        if (musicStarted) return;

        try {

            await music.play();

            musicStarted = true;

            musicButton.textContent = "♫ Pause Music";

        } catch (error) {

            console.log("Waiting for user interaction to start music.");

        }

    }

    window.addEventListener("load", startMusic);

    document.addEventListener("pointerdown", startMusic, {
        once: true
    });

    musicButton.addEventListener("click", async (event) => {

        event.stopPropagation();

        if (music.paused) {

            try {

                await music.play();

                musicStarted = true;

                musicButton.textContent = "♫ Pause Music";

            } catch (error) {

                console.error("Music playback failed:", error);

            }

        } else {

            music.pause();

            musicButton.textContent = "♫ Play Music";

        }

    });

}


// ============================================
// 7. BACKGROUND STARS
// ============================================

const starsCanvas = document.getElementById("stars");

const starsContext = starsCanvas
    ? starsCanvas.getContext("2d")
    : null;

let stars = [];

function resizeStars() {

    if (!starsCanvas) return;

    starsCanvas.width = window.innerWidth;

    starsCanvas.height = window.innerHeight;

    stars = [];

    for (let i = 0; i < 110; i++) {

        stars.push({

            x: Math.random() * starsCanvas.width,

            y: Math.random() * starsCanvas.height,

            radius: Math.random() * 1.5 + 0.3,

            opacity: Math.random(),

            speed: Math.random() * 0.015 + 0.005

        });

    }

}

function animateStars() {

    if (!starsContext || !starsCanvas) return;

    starsContext.clearRect(
        0,
        0,
        starsCanvas.width,
        starsCanvas.height
    );

    stars.forEach(star => {

        star.opacity += star.speed;

        if (star.opacity >= 1 || star.opacity <= 0.2) {

            star.speed *= -1;

        }

        starsContext.beginPath();

        starsContext.arc(
            star.x,
            star.y,
            star.radius,
            0,
            Math.PI * 2
        );

        starsContext.fillStyle =
            `rgba(255,255,255,${star.opacity})`;

        starsContext.fill();

    });

    requestAnimationFrame(animateStars);

}

resizeStars();

animateStars();

window.addEventListener("resize", resizeStars);


// ============================================
// 8. FIREWORKS SYSTEM
// ============================================

const fireworksCanvas = document.getElementById("fireworks");

const fctx = fireworksCanvas
    ? fireworksCanvas.getContext("2d")
    : null;

let rockets = [];

let particles = [];

let petals = [];

let celebrationStarted = false;

let fireworksAnimationRunning = false;

let celebrationTimer = null;


function resizeFireworks() {

    if (!fireworksCanvas) return;

    fireworksCanvas.width =
        window.innerWidth * Math.min(window.devicePixelRatio, 1.5);

    fireworksCanvas.height =
        window.innerHeight * Math.min(window.devicePixelRatio, 1.5);

    fctx.setTransform(
        Math.min(window.devicePixelRatio, 1.5),
        0,
        0,
        Math.min(window.devicePixelRatio, 1.5),
        0,
        0
    );

}

resizeFireworks();

window.addEventListener("resize", resizeFireworks);


// ============================================
// 9. FIREWORK PARTICLES
// ============================================

class FireworkParticle {

    constructor(x, y, color) {

        this.x = x;

        this.y = y;

        const angle = Math.random() * Math.PI * 2;

        const speed = Math.random() * 5 + 1;

        this.vx = Math.cos(angle) * speed;

        this.vy = Math.sin(angle) * speed;

        this.alpha = 1;

        this.decay = Math.random() * 0.015 + 0.012;

        this.color = color;

        this.radius = Math.random() * 2.5 + 1;

    }

    update() {

        this.x += this.vx;

        this.y += this.vy;

        this.vy += 0.035;

        this.vx *= 0.99;

        this.alpha -= this.decay;

    }

    draw() {

        fctx.save();

        fctx.globalAlpha = Math.max(0, this.alpha);

        fctx.fillStyle = this.color;

        fctx.shadowBlur = 12;

        fctx.shadowColor = this.color;

        fctx.beginPath();

        fctx.arc(
            this.x,
            this.y,
            this.radius,
            0,
            Math.PI * 2
        );

        fctx.fill();

        fctx.restore();

    }

}


// ============================================
// 10. FIREWORK ROCKETS
// ============================================

class FireworkRocket {

    constructor() {

        this.x = Math.random() * window.innerWidth;

        this.y = window.innerHeight;

        this.targetY =
            Math.random() * window.innerHeight * 0.4 + 50;

        this.speed = Math.random() * 3 + 5;

        this.color = [
            "#ffd1e8",
            "#ffe6a7",
            "#ffffff",
            "#e7b5ff",
            "#ff9ebf"
        ][Math.floor(Math.random() * 5)];

    }

    update() {

        this.y -= this.speed;

        if (this.y <= this.targetY) {

            this.explode();

            return true;

        }

        return false;

    }

    explode() {

        const count = 65 + Math.floor(Math.random() * 35);

        for (let i = 0; i < count; i++) {

            particles.push(
                new FireworkParticle(
                    this.x,
                    this.y,
                    this.color
                )
            );

        }

    }

    draw() {

        fctx.save();

        fctx.fillStyle = this.color;

        fctx.shadowBlur = 15;

        fctx.shadowColor = this.color;

        fctx.beginPath();

        fctx.arc(
            this.x,
            this.y,
            3,
            0,
            Math.PI * 2
        );

        fctx.fill();

        fctx.restore();

    }

}


// ============================================
// 11. FLOATING ROSE PETALS
// ============================================

class RosePetal {

    constructor() {

        this.x = Math.random() * window.innerWidth;

        this.y = Math.random() * window.innerHeight;

        this.size = Math.random() * 7 + 4;

        this.speed = Math.random() * 1.2 + 0.5;

        this.drift = Math.random() * 2 - 1;

        this.rotation = Math.random() * Math.PI;

        this.rotationSpeed =
            (Math.random() - 0.5) * 0.04;

        this.color = [
            "#ffc1d6",
            "#ffe0eb",
            "#ffffff",
            "#e9b5d0"
        ][Math.floor(Math.random() * 4)];

    }

    update() {

        this.y += this.speed;

        this.x += Math.sin(this.y * 0.01) + this.drift * 0.3;

        this.rotation += this.rotationSpeed;

        if (this.y > window.innerHeight + 20) {

            this.y = -20;

            this.x = Math.random() * window.innerWidth;

        }

    }

    draw() {

        fctx.save();

        fctx.translate(this.x, this.y);

        fctx.rotate(this.rotation);

        fctx.fillStyle = this.color;

        fctx.globalAlpha = 0.8;

        fctx.beginPath();

        fctx.ellipse(
            0,
            0,
            this.size,
            this.size * 0.55,
            0,
            0,
            Math.PI * 2
        );

        fctx.fill();

        fctx.restore();

    }

}


// ============================================
// 12. FIREWORK ANIMATION
// ============================================

function animateFireworks() {

    if (!fireworksAnimationRunning) return;

    fctx.clearRect(
        0,
        0,
        window.innerWidth,
        window.innerHeight
    );

    rockets = rockets.filter(rocket => {

        const exploded = rocket.update();

        if (!exploded) rocket.draw();

        return !exploded;

    });

    particles = particles.filter(particle => {

        particle.update();

        particle.draw();

        return particle.alpha > 0;

    });

    petals.forEach(petal => {

        petal.update();

        petal.draw();

    });

    requestAnimationFrame(animateFireworks);

}


// ============================================
// 13. START CELEBRATION
// ============================================

function startCelebration() {

    // Prevent multiple starts

    if (celebrationStarted) return;

    celebrationStarted = true;

    fireworksAnimationRunning = true;

    console.log("✨ Celebration manually started!");

    // Reset fireworks canvas

    if (fireworksCanvas) {

        fireworksCanvas.style.opacity = "1";

        fireworksCanvas.style.transition = "none";

    }

    // Initial fireworks

    for (let i = 0; i < 5; i++) {

        rockets.push(new FireworkRocket());

    }

    // Floating petals

    for (let i = 0; i < 35; i++) {

        petals.push(new RosePetal());

    }

    // Reveal celebration note

    const celebrationNote =
        document.getElementById("celebrationNote");

    if (celebrationNote) {

        setTimeout(() => {

            celebrationNote.classList.add("visible");

        }, 2500);

    }

    // Start animation

    animateFireworks();

    // Launch additional fireworks

    const rocketInterval = setInterval(() => {

        rockets.push(new FireworkRocket());

    }, 700);

    // ========================================
    // 10-SECOND CELEBRATION TIMER
    // ========================================

    celebrationTimer = setTimeout(() => {

        clearInterval(rocketInterval);

        console.log("Fireworks ending...");

        // Fade fireworks

        if (fireworksCanvas) {

            fireworksCanvas.style.transition =
                "opacity 2s ease";

            fireworksCanvas.style.opacity = "0";

        }

        // Stop animation and enter garden

        setTimeout(() => {

            fireworksAnimationRunning = false;

            changeScene(yearScene, finalScene);

            console.log("🌙 Entering the magical garden!");

        }, 2000);

    }, 10000);

}


// ============================================
// 14. MANUAL CELEBRATION BUTTON
// ============================================

if (celebrateButton) {

    celebrateButton.disabled = false;

    celebrateButton.addEventListener("click", (event) => {

        event.preventDefault();

        // Ignore repeated taps

        if (celebrationStarted) return;

        celebrateButton.disabled = true;

        celebrateButton.textContent =
            "✨ Celebrating 2027...";

        startCelebration();

    });

}


// ============================================
// 15. INITIAL STATE
// ============================================

// Make sure the opening scene is visible.

if (intro) {

    intro.classList.remove("hidden");

    intro.classList.add("visible");

}

// Make sure the celebration has NOT started.

celebrationStarted = false;

fireworksAnimationRunning = false;

console.log("🎀 Shreyu 2027 website initialized.");

console.log("Waiting for manual celebration button click.");
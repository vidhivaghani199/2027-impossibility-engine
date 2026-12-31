
const canvas = document.getElementById("universe");
const ctx = canvas.getContext("2d");

let particles = [];
let selectedWord = "";
let signature = "";
let animationId;
let intensity = 1;

function resize() {
  const dpr = Math.min(window.devicePixelRatio || 1, 2);

  canvas.width = innerWidth * dpr;
  canvas.height = innerHeight * dpr;

  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
}

window.addEventListener("resize", resize);
resize();

// Create the particle universe
function createParticles() {
  particles = [];

  const amount = Math.min(
    450,
    Math.floor(innerWidth * innerHeight / 2500)
  );

  for (let i = 0; i < amount; i++) {
    particles.push({
      x: Math.random() * innerWidth,
      y: Math.random() * innerHeight,
      size: Math.random() * 2 + 0.5,
      speed: Math.random() * 0.5 + 0.15,
      phase: Math.random() * Math.PI * 2,
      opacity: Math.random() * 0.7 + 0.2
    });
  }
}

createParticles();

function animate() {
  ctx.clearRect(0, 0, innerWidth, innerHeight);

  const time = performance.now() * 0.001;

  for (const p of particles) {
    p.phase += 0.01;

    p.x += Math.cos(p.phase) * p.speed * intensity;
    p.y += Math.sin(p.phase) * p.speed * intensity;

    if (p.x < 0) p.x = innerWidth;
    if (p.x > innerWidth) p.x = 0;
    if (p.y < 0) p.y = innerHeight;
    if (p.y > innerHeight) p.y = 0;

    const glow = p.opacity * (0.7 + Math.sin(time + p.phase) * 0.3);

    ctx.beginPath();
    ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
    ctx.fillStyle = `rgba(184, 137, 255, ${glow})`;
    ctx.shadowBlur = 12;
    ctx.shadowColor = "#a879ff";
    ctx.fill();
  }

  ctx.shadowBlur = 0;

  animationId = requestAnimationFrame(animate);
}

animate();

// Screen navigation
function showScreen(id) {
  document.querySelectorAll(".screen").forEach(screen => {
    screen.classList.remove("active");
  });

  document.getElementById(id).classList.add("active");
}

// Start the experience
document.getElementById("startBtn").addEventListener("click", () => {
  document.getElementById("systemStatus").textContent =
    "SYSTEM ONLINE // ACCESS GRANTED";

  intensity = 2;

  showScreen("choice");
});

// Visitor chooses their variable
document.querySelectorAll(".choice").forEach(button => {
  button.addEventListener("click", () => {
    selectedWord = button.dataset.value;

    generateSignature();

    document.getElementById("fractureTitle").textContent =
      "VARIABLE ACCEPTED.";

    document.getElementById("fractureText").textContent =
      "Your selected variable: " + selectedWord +
      ". Generating your temporal signature...";

    document.getElementById("systemStatus").textContent =
      "TEMPORAL VARIABLE LOCKED";

    intensity = 4;

    showScreen("fracture");
  });
});

// Generate a repeatable unique signature
function generateSignature() {
  const input = selectedWord + "-2027-IMPOSSIBILITY";

  let hash = 2166136261;

  for (let i = 0; i < input.length; i++) {
    hash ^= input.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }

  signature = (hash >>> 0)
    .toString(16)
    .toUpperCase()
    .padStart(8, "0");

  document.getElementById("signature").textContent =
    signature;

  document.getElementById("finalWord").textContent =
    selectedWord;
}

// Reveal
document.getElementById("revealBtn").addEventListener("click", () => {

  intensity = 8;

  document.getElementById("systemStatus").textContent =
    "UNIVERSE GENERATED // 2027";

  const artifact = {
    word: selectedWord,
    signature: signature,
    year: 2027
  };

  localStorage.setItem(
    "2027_artifact",
    JSON.stringify(artifact)
  );

  showScreen("final");

});

// Share the result
document.getElementById("shareBtn").addEventListener("click", async () => {

  const shareText =
    "My 2027 digital signature is " +
    signature + ". My word for 2027 is " +
    selectedWord + ". What is yours?";

  if (navigator.share) {
    try {
      await navigator.share({
        title: "THE 2027 IMPOSSIBILITY ENGINE",
        text: shareText
      });
    } catch (error) {
      if (error.name !== "AbortError") {
        console.error(error);
      }
    }
  } else {
    try {
      await navigator.clipboard.writeText(shareText);
      document.getElementById("shareBtn").textContent =
        "COPIED TO CLIPBOARD ✓";
    } catch {
      document.getElementById("shareBtn").textContent =
        "SHARE UNAVAILABLE";
    }
  }
});

// Restart
document.getElementById("restartBtn").addEventListener("click", () => {
  intensity = 1;
  showScreen("intro");
  document.getElementById("systemStatus").textContent =
    "SYSTEM STANDBY";
});

// Refresh particles when screen changes
window.addEventListener("resize", createParticles);

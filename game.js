const canvas = document.getElementById("canvas");
const canvasContext = canvas.getContext("2d");
const pacmanFrames = document.getElementById("animation");
const ghostFrames = document.getElementById("ghosts");

// ---------- Helpers ----------
let createRect = (x, y, width, height, color) => {
    canvasContext.fillStyle = color;
    canvasContext.fillRect(x, y, width, height);
};

// ---------- Directions ----------
const DIRECTION_RIGHT = 4;
const DIRECTION_UP = 3;
const DIRECTION_LEFT = 2;
const DIRECTION_BOTTOM = 1;

// ---------- Game State ----------
let fps = 30;
let oneBlockSize = 20;

let lives = 3;
let score = 0;

let pacman;
let ghosts = [];

let isGameOver = false;
let isQuit = false;
let isGameStarted = false;   // ⭐ START SCREEN FLAG

// Walls style
let wallSpaceWidth = oneBlockSize / 1.6;
let wallOffset = (oneBlockSize - wallSpaceWidth) / 2;
let wallInnerColor = "black";

// Ghost settings
let ghostCount = 4;
let ghostImageLocations = [
    { x: 0, y: 0 },
    { x: 176, y: 0 },
    { x: 0, y: 121 },
    { x: 176, y: 121 },
];

// ---------- Map (TEMPLATE) ----------
const ORIGINAL_MAP = [
    [1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1],
    [1, 2, 2, 2, 2, 2, 2, 2, 2, 2, 1, 2, 2, 2, 2, 2, 2, 2, 2, 2, 1],
    [1, 2, 1, 1, 1, 2, 1, 1, 1, 2, 1, 2, 1, 1, 1, 2, 1, 1, 1, 2, 1],
    [1, 2, 1, 1, 1, 2, 1, 1, 1, 2, 1, 2, 1, 1, 1, 2, 1, 1, 1, 2, 1],
    [1, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 1],
    [1, 2, 1, 1, 1, 2, 1, 2, 1, 1, 1, 1, 1, 2, 1, 2, 1, 1, 1, 2, 1],
    [1, 2, 2, 2, 2, 2, 1, 2, 2, 2, 1, 2, 2, 2, 1, 2, 2, 2, 2, 2, 1],
    [1, 1, 1, 1, 1, 2, 1, 1, 1, 2, 1, 2, 1, 1, 1, 2, 1, 1, 1, 1, 1],
    [0, 0, 0, 0, 1, 2, 1, 2, 2, 2, 2, 2, 2, 2, 1, 2, 1, 0, 0, 0, 0],
    [1, 1, 1, 1, 1, 2, 1, 2, 1, 1, 2, 1, 1, 2, 1, 2, 1, 1, 1, 1, 1],
    [2, 2, 2, 2, 2, 2, 2, 2, 1, 2, 2, 2, 1, 2, 2, 2, 2, 2, 2, 2, 2],
    [1, 1, 1, 1, 1, 2, 1, 2, 1, 2, 2, 2, 1, 2, 1, 2, 1, 1, 1, 1, 1],
    [0, 0, 0, 0, 1, 2, 1, 2, 1, 1, 1, 1, 1, 2, 1, 2, 1, 0, 0, 0, 0],
    [0, 0, 0, 0, 1, 2, 1, 2, 2, 2, 2, 2, 2, 2, 1, 2, 1, 0, 0, 0, 0],
    [1, 1, 1, 1, 1, 2, 2, 2, 1, 1, 1, 1, 1, 2, 2, 2, 1, 1, 1, 1, 1],
    [1, 2, 2, 2, 2, 2, 2, 2, 2, 2, 1, 2, 2, 2, 2, 2, 2, 2, 2, 2, 1],
    [1, 2, 1, 1, 1, 2, 1, 1, 1, 2, 1, 2, 1, 1, 1, 2, 1, 1, 1, 2, 1],
    [1, 2, 2, 2, 1, 2, 2, 2, 2, 2, 1, 2, 2, 2, 2, 2, 1, 2, 2, 2, 1],
    [1, 1, 2, 2, 1, 2, 1, 2, 1, 1, 1, 1, 1, 2, 1, 2, 1, 2, 2, 1, 1],
    [1, 2, 2, 2, 2, 2, 1, 2, 2, 2, 1, 2, 2, 2, 1, 2, 2, 2, 2, 2, 1],
    [1, 2, 1, 1, 1, 1, 1, 1, 1, 2, 1, 2, 1, 1, 1, 1, 1, 1, 1, 2, 1],
    [1, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 1],
    [1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1],
];

// Working copy
let map = ORIGINAL_MAP.map((row) => row.slice());

// Random targets for ghosts
let randomTargetsForGhosts = [
    { x: 1 * oneBlockSize, y: 1 * oneBlockSize },
    { x: 1 * oneBlockSize, y: (map.length - 2) * oneBlockSize },
    { x: (map[0].length - 2) * oneBlockSize, y: oneBlockSize },
    { x: (map[0].length - 2) * oneBlockSize, y: (map.length - 2) * oneBlockSize },
];

// ---------- Create Entities ----------
let createNewPacman = () => {
    pacman = new Pacman(
        oneBlockSize,
        oneBlockSize,
        oneBlockSize,
        oneBlockSize,
        oneBlockSize / 5
    );
};

let createGhosts = () => {
    ghosts = [];
    for (let i = 0; i < ghostCount * 2; i++) {
        let newGhost = new Ghost(
            9 * oneBlockSize + (i % 2 === 0 ? 0 : 1) * oneBlockSize,
            10 * oneBlockSize + (i % 2 === 0 ? 0 : 1) * oneBlockSize,
            oneBlockSize,
            oneBlockSize,
            pacman.speed / 2,
            ghostImageLocations[i % 4].x,
            ghostImageLocations[i % 4].y,
            124,
            116,
            6 + i
        );
        ghosts.push(newGhost);
    }
};

// ---------- Game Flow ----------
let restartPacmanAndGhosts = () => {
    createNewPacman();
    createGhosts();
};

let restartGameFromScratch = () => {
    lives = 3;
    score = 0;
    isGameOver = false;
    isQuit = false;
    isGameStarted = false;
    map = ORIGINAL_MAP.map((row) => row.slice());
    restartPacmanAndGhosts();
};

let quitGame = () => {
    isQuit = true;
};

// ---------- Collision ----------
let onGhostCollision = () => {
    lives--;

    if (lives <= 0) {
        lives = 0;
        isGameOver = true;
        return;
    }

    restartPacmanAndGhosts();
};

// ---------- Update / Draw ----------
let updateGhosts = () => {
    for (let i = 0; i < ghosts.length; i++) {
        ghosts[i].moveProcess();
    }
};

let drawGhosts = () => {
    for (let i = 0; i < ghosts.length; i++) {
        ghosts[i].draw();
    }
};

let update = () => {
    if (!isGameStarted) return;
    if (isGameOver || isQuit) return;

    pacman.moveProcess();
    pacman.eat();
    updateGhosts();

    if (pacman.checkGhostCollision(ghosts)) {
        onGhostCollision();
    }
};

// ---------- UI DRAWING ----------
let drawStartScreen = () => {
    canvasContext.fillStyle = "rgba(0,0,0,0.92)";
    canvasContext.fillRect(0, 0, canvas.width, canvas.height);

    canvasContext.textAlign = "center";

    // Title
    canvasContext.fillStyle = "#FFD700";
    canvasContext.font = "64px Arial Black";
    canvasContext.fillText("PACMAN", canvas.width / 2, canvas.height / 2 - 100);

    // Subtitle
    canvasContext.fillStyle = "#ffffff";
    canvasContext.font = "22px Arial";
    canvasContext.fillText("The Classic Arcade Reimagined", canvas.width / 2, canvas.height / 2 - 55);

    // CTA
    canvasContext.fillStyle = "#00FFD5";
    canvasContext.font = "24px Arial";
    canvasContext.fillText("Press SPACE to Start", canvas.width / 2, canvas.height / 2 + 5);

    // Branding
    canvasContext.fillStyle = "#aaa";
    canvasContext.font = "15px Arial";
    canvasContext.fillText("NIIT | Learn by Building", canvas.width / 2, canvas.height / 2 + 55);
};

let drawFoods = () => {
    for (let i = 0; i < map.length; i++) {
        for (let j = 0; j < map[0].length; j++) {
            if (map[i][j] === 2) {
                createRect(
                    j * oneBlockSize + oneBlockSize / 3,
                    i * oneBlockSize + oneBlockSize / 3,
                    oneBlockSize / 3,
                    oneBlockSize / 3,
                    "#FFD700"
                );
            }
        }
    }
};

let drawWalls = () => {
    for (let i = 0; i < map.length; i++) {
        for (let j = 0; j < map[0].length; j++) {
            if (map[i][j] === 1) {
                createRect(j * oneBlockSize, i * oneBlockSize, oneBlockSize, oneBlockSize, "#1E90FF");
            }
        }
    }
};

let drawHud = () => {
    const hudY = oneBlockSize * map.length;

    canvasContext.fillStyle = "#111";
    canvasContext.fillRect(0, hudY, canvas.width, canvas.height - hudY);

    canvasContext.font = "18px Arial";
    canvasContext.fillStyle = "white";
    canvasContext.textAlign = "left";
    canvasContext.fillText("Score: " + score, 10, hudY + 25);

    canvasContext.textAlign = "right";
    canvasContext.fillText("Lives: " + lives, canvas.width - 10, hudY + 25);
};

let drawGameOverOverlay = () => {
    canvasContext.fillStyle = "rgba(0,0,0,0.9)";
    canvasContext.fillRect(0, 0, canvas.width, canvas.height);

    canvasContext.textAlign = "center";
    canvasContext.fillStyle = "#FFD700";
    canvasContext.font = "48px Arial Black";
    canvasContext.fillText("GAME OVER", canvas.width / 2, canvas.height / 2 - 40);

    canvasContext.fillStyle = "white";
    canvasContext.font = "20px Arial";
    canvasContext.fillText("Press R to Restart", canvas.width / 2, canvas.height / 2 + 20);
    canvasContext.fillText("Press Q to Quit", canvas.width / 2, canvas.height / 2 + 55);
};

let drawQuitOverlay = () => {
    canvasContext.fillStyle = "rgba(0,0,0,0.95)";
    canvasContext.fillRect(0, 0, canvas.width, canvas.height);

    canvasContext.textAlign = "center";
    canvasContext.fillStyle = "#FFD700";
    canvasContext.font = "42px Arial Black";
    canvasContext.fillText("Thanks for Playing!", canvas.width / 2, canvas.height / 2 - 20);

    canvasContext.fillStyle = "white";
    canvasContext.font = "18px Arial";
    canvasContext.fillText("Press R to Play Again", canvas.width / 2, canvas.height / 2 + 30);
};

// ---------- Render ----------
let draw = () => {
    canvasContext.clearRect(0, 0, canvas.width, canvas.height);
    createRect(0, 0, canvas.width, canvas.height, "black");

    if (!isGameStarted) {
        drawStartScreen();
        return;
    }

    drawWalls();
    drawFoods();
    drawGhosts();
    pacman.draw();
    drawHud();

    if (isGameOver) drawGameOverOverlay();
    if (isQuit) drawQuitOverlay();
};

// ---------- Game Loop ----------
let gameLoop = () => {
    update();
    draw();
};

setInterval(gameLoop, 1000 / fps);

// ---------- Start ----------
createNewPacman();
createGhosts();
gameLoop();

// ---------- Controls ----------
window.addEventListener("keydown", (event) => {
    const k = event.keyCode;

    // Start game
    if (!isGameStarted && k === 32) {
        isGameStarted = true;
        return;
    }

    // Game Over / Quit
    if (isGameOver || isQuit) {
        if (k === 82) restartGameFromScratch(); // R
        if (k === 81) quitGame(); // Q
        return;
    }

    // Movement
    setTimeout(() => {
        if (k === 37 || k === 65) pacman.nextDirection = DIRECTION_LEFT;
        else if (k === 38 || k === 87) pacman.nextDirection = DIRECTION_UP;
        else if (k === 39 || k === 68) pacman.nextDirection = DIRECTION_RIGHT;
        else if (k === 40 || k === 83) pacman.nextDirection = DIRECTION_BOTTOM;
    }, 1);
});

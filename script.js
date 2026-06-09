const canvas = document.getElementById('gameCanvas');
const ctx = canvas.getContext('2d');
const scoreDisplay = document.getElementById('score');
const speedDisplay = document.getElementById('speed');
const startButton = document.getElementById('startButton');
const pauseButton = document.getElementById('pauseButton');
const resetButton = document.getElementById('resetButton');

const cellSize = 20;
const gridSize = 20;
const canvasSize = cellSize * gridSize;

let snake = [{ x: 10, y: 10 }];
let direction = { x: 0, y: 0 };
let nextDirection = { x: 0, y: 0 };
let food = { x: 15, y: 15 };
let score = 0;
let speed = 6;
let gameInterval = null;
let isRunning = false;

function drawBackground() {
  ctx.fillStyle = '#071118';
  ctx.fillRect(0, 0, canvasSize, canvasSize);
}

function drawSnake() {
  ctx.fillStyle = '#22c55e';
  snake.forEach((segment, index) => {
    ctx.fillRect(segment.x * cellSize, segment.y * cellSize, cellSize - 2, cellSize - 2);
    if (index === 0) {
      ctx.strokeStyle = '#ecfccb';
      ctx.strokeRect(segment.x * cellSize + 1, segment.y * cellSize + 1, cellSize - 4, cellSize - 4);
    }
  });
}

function drawFood() {
  ctx.fillStyle = '#f97316';
  ctx.fillRect(food.x * cellSize, food.y * cellSize, cellSize - 2, cellSize - 2);
}

function updateScore() {
  scoreDisplay.textContent = score;
  speedDisplay.textContent = speed;
}

function spawnFood() {
  let newPosition;
  do {
    newPosition = {
      x: Math.floor(Math.random() * gridSize),
      y: Math.floor(Math.random() * gridSize),
    };
  } while (snake.some(segment => segment.x === newPosition.x && segment.y === newPosition.y));
  food = newPosition;
}

function isCollision(position) {
  return (
    position.x < 0 ||
    position.x >= gridSize ||
    position.y < 0 ||
    position.y >= gridSize ||
    snake.slice(1).some(segment => segment.x === position.x && segment.y === position.y)
  );
}

function resetGame() {
  snake = [{ x: 10, y: 10 }];
  direction = { x: 0, y: 0 };
  nextDirection = { x: 0, y: 0 };
  score = 0;
  speed = 6;
  spawnFood();
  updateScore();
  drawFrame();
  stopGame();
}

function startGame() {
  if (isRunning) return;
  if (direction.x === 0 && direction.y === 0) {
    direction = { x: 1, y: 0 };
  }
  isRunning = true;
  gameInterval = setInterval(gameLoop, 1000 / speed);
}

function stopGame() {
  isRunning = false;
  clearInterval(gameInterval);
}

function gameOver() {
  stopGame();
  ctx.fillStyle = 'rgba(0, 0, 0, 0.6)';
  ctx.fillRect(0, 0, canvasSize, canvasSize);
  ctx.fillStyle = '#f8fafc';
  ctx.font = '24px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('Game Over!', canvasSize / 2, canvasSize / 2 - 10);
  ctx.font = '16px sans-serif';
  ctx.fillText(`Final Score: ${score}`, canvasSize / 2, canvasSize / 2 + 22);
}

function gameLoop() {
  if (nextDirection.x !== 0 || nextDirection.y !== 0) {
    direction = nextDirection;
  }

  const head = { x: snake[0].x + direction.x, y: snake[0].y + direction.y };
  if (isCollision(head)) {
    gameOver();
    return;
  }

  snake.unshift(head);
  if (head.x === food.x && head.y === food.y) {
    score += 10;
    speed = Math.min(14, speed + 0.5);
    updateScore();
    clearInterval(gameInterval);
    gameInterval = setInterval(gameLoop, 1000 / speed);
    spawnFood();
  } else {
    snake.pop();
  }

  drawFrame();
}

function drawFrame() {
  drawBackground();
  drawFood();
  drawSnake();
}

function handleInput(event) {
  const keyMap = {
    ArrowUp: { x: 0, y: -1 },
    ArrowDown: { x: 0, y: 1 },
    ArrowLeft: { x: -1, y: 0 },
    ArrowRight: { x: 1, y: 0 },
    w: { x: 0, y: -1 },
    s: { x: 0, y: 1 },
    a: { x: -1, y: 0 },
    d: { x: 1, y: 0 },
  };

  const newDir = keyMap[event.key];
  if (!newDir) return;

  if (newDir.x === -direction.x && newDir.y === -direction.y) return;
  nextDirection = newDir;
}

startButton.addEventListener('click', startGame);
pauseButton.addEventListener('click', () => {
  if (isRunning) stopGame();
});
resetButton.addEventListener('click', resetGame);
window.addEventListener('keydown', handleInput);

canvas.width = canvasSize;
canvas.height = canvasSize;
resetGame();

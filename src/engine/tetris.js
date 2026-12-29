// Playable Neon Arcade Tetris Engine — Fun World Grand City Mall

const COLS = 10;
const ROWS = 20;

const SHAPES = [
  { name: 'I', color: '#38bdf8', cells: [[1, 1, 1, 1]] },
  { name: 'O', color: '#facc15', cells: [[1, 1], [1, 1]] },
  { name: 'T', color: '#a855f7', cells: [[0, 1, 0], [1, 1, 1]] },
  { name: 'S', color: '#22c55e', cells: [[0, 1, 1], [1, 1, 0]] },
  { name: 'Z', color: '#ef4444', cells: [[1, 1, 0], [0, 1, 1]] },
  { name: 'J', color: '#3b82f6', cells: [[1, 0, 0], [1, 1, 1]] },
  { name: 'L', color: '#f97316', cells: [[0, 0, 1], [1, 1, 1]] },
];

export class TetrisGame {
  constructor(canvas, nextCanvas, sound, onStatsChange, onGameOver) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
    this.nextCanvas = nextCanvas;
    this.nextCtx = nextCanvas ? nextCanvas.getContext('2d') : null;
    this.sound = sound;
    this.onStatsChange = onStatsChange;
    this.onGameOver = onGameOver;

    this.active = false;
    this.rafId = null;
    this.lastTime = 0;
    this.dropTimer = 0;

    this.grid = [];
    this.current = null;
    this.next = null;
    this.score = 0;
    this.lines = 0;
    this.level = 1;
    this.highScore = Number(localStorage.getItem('stk_tetris_hi') || 0);
    this.gameOver = false;
  }

  start() {
    this.active = true;
    this.gameOver = false;
    this.grid = Array.from({ length: ROWS }, () => Array(COLS).fill(null));
    this.score = 0;
    this.lines = 0;
    this.level = 1;
    this.dropTimer = 0;
    this.next = this.randomPiece();
    this.spawnPiece();
    this.emitStats();

    if (this.rafId) cancelAnimationFrame(this.rafId);
    this.lastTime = performance.now();
    const tick = (now) => {
      if (!this.active) return;
      const dt = Math.min(0.05, (now - this.lastTime) / 1000);
      this.lastTime = now;
      this.update(dt);
      this.draw();
      this.rafId = requestAnimationFrame(tick);
    };
    this.rafId = requestAnimationFrame(tick);
  }

  stop() {
    this.active = false;
    if (this.rafId) {
      cancelAnimationFrame(this.rafId);
      this.rafId = null;
    }
  }

  randomPiece() {
    const def = SHAPES[Math.floor(Math.random() * SHAPES.length)];
    return {
      color: def.color,
      shape: def.cells.map((row) => [...row]),
      x: Math.floor((COLS - def.cells[0].length) / 2),
      y: 0,
    };
  }

  spawnPiece() {
    this.current = this.next || this.randomPiece();
    this.next = this.randomPiece();
    this.drawNext();
    if (this.collides(this.current.shape, this.current.x, this.current.y)) {
      this.gameOver = true;
      if (this.score > this.highScore) {
        this.highScore = this.score;
        localStorage.setItem('stk_tetris_hi', String(this.highScore));
      }
      if (this.sound) this.sound.playKentongan();
      this.emitStats();
      if (this.onGameOver) this.onGameOver(this.score, this.lines);
    }
  }

  collides(shape, ox, oy) {
    for (let r = 0; r < shape.length; r++) {
      for (let c = 0; c < shape[r].length; c++) {
        if (!shape[r][c]) continue;
        const nx = ox + c;
        const ny = oy + r;
        if (nx < 0 || nx >= COLS || ny >= ROWS) return true;
        if (ny >= 0 && this.grid[ny][nx]) return true;
      }
    }
    return false;
  }

  rotateShape(shape) {
    const rows = shape.length;
    const cols = shape[0].length;
    const out = Array.from({ length: cols }, () => Array(rows).fill(0));
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        out[c][rows - 1 - r] = shape[r][c];
      }
    }
    return out;
  }

  move(dx) {
    if (!this.active || this.gameOver || !this.current) return;
    if (!this.collides(this.current.shape, this.current.x + dx, this.current.y)) {
      this.current.x += dx;
      if (this.sound) this.sound.playClick();
    }
  }

  rotate() {
    if (!this.active || this.gameOver || !this.current) return;
    const rot = this.rotateShape(this.current.shape);
    for (const kick of [0, -1, 1, -2, 2]) {
      if (!this.collides(rot, this.current.x + kick, this.current.y)) {
        this.current.shape = rot;
        this.current.x += kick;
        if (this.sound) this.sound.playChessClick();
        return;
      }
    }
  }

  softDrop() {
    if (!this.active || this.gameOver || !this.current) return;
    if (!this.collides(this.current.shape, this.current.x, this.current.y + 1)) {
      this.current.y += 1;
      this.score += 1;
      this.dropTimer = 0;
      this.emitStats();
    } else {
      this.lockPiece();
    }
  }

  hardDrop() {
    if (!this.active || this.gameOver || !this.current) return;
    while (!this.collides(this.current.shape, this.current.x, this.current.y + 1)) {
      this.current.y += 1;
      this.score += 2;
    }
    if (this.sound) this.sound.playPsBlip();
    this.lockPiece();
  }

  lockPiece() {
    const p = this.current;
    for (let r = 0; r < p.shape.length; r++) {
      for (let c = 0; c < p.shape[r].length; c++) {
        if (!p.shape[r][c]) continue;
        const gy = p.y + r;
        const gx = p.x + c;
        if (gy >= 0 && gy < ROWS && gx >= 0 && gx < COLS) {
          this.grid[gy][gx] = p.color;
        }
      }
    }
    this.clearLines();
    this.spawnPiece();
  }

  clearLines() {
    let cleared = 0;
    for (let r = ROWS - 1; r >= 0; r--) {
      if (this.grid[r].every((cell) => cell !== null)) {
        this.grid.splice(r, 1);
        this.grid.unshift(Array(COLS).fill(null));
        cleared += 1;
        r += 1;
      }
    }
    if (cleared > 0) {
      const pts = [0, 100, 300, 500, 800][cleared] || cleared * 250;
      this.score += pts * this.level;
      this.lines += cleared;
      this.level = 1 + Math.floor(this.lines / 5);
      if (this.sound) this.sound.playCoin();
    }
    this.emitStats();
  }

  emitStats() {
    if (this.onStatsChange) {
      this.onStatsChange({
        score: this.score,
        lines: this.lines,
        level: this.level,
        highScore: Math.max(this.highScore, this.score),
        gameOver: this.gameOver,
      });
    }
  }

  handleKeyDown(e) {
    if (!this.active) return;
    const k = e.key.toLowerCase();
    if (['arrowleft', 'arrowright', 'arrowdown', 'arrowup', ' ', 'a', 'd', 's', 'w', 'j', 'k'].includes(k)) {
      e.preventDefault();
    }
    if (k === 'arrowleft' || k === 'a') this.move(-1);
    else if (k === 'arrowright' || k === 'd') this.move(1);
    else if (k === 'arrowdown' || k === 's') this.softDrop();
    else if (k === 'arrowup' || k === 'w' || k === 'k') this.rotate();
    else if (k === ' ' || k === 'j') this.hardDrop();
  }

  update(dt) {
    if (this.gameOver) return;
    const interval = Math.max(0.11, 0.72 - (this.level - 1) * 0.08);
    this.dropTimer += dt;
    if (this.dropTimer >= interval) {
      this.dropTimer = 0;
      if (!this.collides(this.current.shape, this.current.x, this.current.y + 1)) {
        this.current.y += 1;
      } else {
        this.lockPiece();
      }
    }
  }

  drawNext() {
    if (!this.nextCtx || !this.next) return;
    const ctx = this.nextCtx;
    const w = this.nextCanvas.width;
    const h = this.nextCanvas.height;
    ctx.fillStyle = '#090912';
    ctx.fillRect(0, 0, w, h);

    const cell = 18;
    const s = this.next.shape;
    const ox = (w - s[0].length * cell) / 2;
    const oy = (h - s.length * cell) / 2;
    for (let r = 0; r < s.length; r++) {
      for (let c = 0; c < s[r].length; c++) {
        if (!s[r][c]) continue;
        ctx.fillStyle = this.next.color;
        ctx.fillRect(ox + c * cell + 1, oy + r * cell + 1, cell - 2, cell - 2);
      }
    }
  }

  draw() {
    const ctx = this.ctx;
    const w = this.canvas.width;
    const h = this.canvas.height;
    const cellW = w / COLS;
    const cellH = h / ROWS;

    ctx.fillStyle = '#090912';
    ctx.fillRect(0, 0, w, h);

    // Subtle grid lines
    ctx.strokeStyle = 'rgba(255,255,255,0.06)';
    ctx.lineWidth = 1;
    for (let c = 1; c < COLS; c++) {
      ctx.beginPath();
      ctx.moveTo(c * cellW, 0);
      ctx.lineTo(c * cellW, h);
      ctx.stroke();
    }
    for (let r = 1; r < ROWS; r++) {
      ctx.beginPath();
      ctx.moveTo(0, r * cellH);
      ctx.lineTo(w, r * cellH);
      ctx.stroke();
    }

    // Locked blocks
    for (let r = 0; r < ROWS; r++) {
      for (let c = 0; c < COLS; c++) {
        const col = this.grid[r][c];
        if (!col) continue;
        this.drawCell(ctx, c, r, cellW, cellH, col, 1);
      }
    }

    // Ghost piece preview
    if (this.current && !this.gameOver) {
      let gy = this.current.y;
      while (!this.collides(this.current.shape, this.current.x, gy + 1)) gy += 1;
      for (let r = 0; r < this.current.shape.length; r++) {
        for (let c = 0; c < this.current.shape[r].length; c++) {
          if (!this.current.shape[r][c]) continue;
          this.drawCell(ctx, this.current.x + c, gy + r, cellW, cellH, this.current.color, 0.22);
        }
      }

      // Active falling piece
      for (let r = 0; r < this.current.shape.length; r++) {
        for (let c = 0; c < this.current.shape[r].length; c++) {
          if (!this.current.shape[r][c]) continue;
          this.drawCell(ctx, this.current.x + c, this.current.y + r, cellW, cellH, this.current.color, 1);
        }
      }
    }

    // Game over veil
    if (this.gameOver) {
      ctx.fillStyle = 'rgba(0,0,0,0.68)';
      ctx.fillRect(0, 0, w, h);
      ctx.fillStyle = '#facc15';
      ctx.font = '800 22px "Plus Jakarta Sans", sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('GAME OVER', w / 2, h / 2 - 8);
      ctx.fillStyle = '#e2e8f0';
      ctx.font = '600 12px "Plus Jakarta Sans", sans-serif';
      ctx.fillText(`Skor: ${this.score}`, w / 2, h / 2 + 16);
    }
  }

  drawCell(ctx, c, r, cellW, cellH, color, alpha) {
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.fillStyle = color;
    ctx.fillRect(c * cellW + 1, r * cellH + 1, cellW - 2, cellH - 2);
    ctx.fillStyle = 'rgba(255,255,255,0.28)';
    ctx.fillRect(c * cellW + 2, r * cellH + 2, cellW - 4, 3);
    ctx.restore();
  }
}

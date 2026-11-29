(function (root) {
  "use strict";
  const Tempo = root.Sturzstein?.Tempo ?? require("./tempo.js");
  const names = ["empty", "earth", "steel", "wall", "rock", "gem", "exit", "openExit", "playerIdle", "playerWalk", "playerDig",
    "beetle", "butterfly", "beetleStep", "butterflyStep", "explosion3", "explosion2", "explosion1", "explosion0",
    "amoeba", "amoebaPulse", "magicWall", "magicWallActive", "magicWallFlow", "magicWallSpent", "blockedOutlet",
    "titleMark", "titleEye", "gemSpark", "openExitGlow"];
  const sprites = Object.fromEntries(names.map((name, index) => [name, index]));
  const directions = { up: 0, right: 1, down: 2, left: 3 };
  const clamp = (n, min, max) => Math.max(min, Math.min(n, max));
  class Renderer {
    constructor(canvas, image, tempo = Tempo.DEFAULT) {
      this.tempo = Tempo.get(tempo);
      this.canvas = canvas;
      this.ctx = canvas.getContext("2d");
      if (!this.ctx) throw new Error("Canvas-2D wird von diesem Browser nicht unterstützt.");
      this.image = image;
      this.camera = null;
      this.target = null;
      this.lastMoveTick = 0;
      this.hasRendered = false;
      this.animationTime = 0;
      this.renderTime = 0;
      this.explosionStarted = new Map();
      this.visibleExplosions = new Set();
      this.playerSprite = "playerIdle";
      this.previousPlayerIndex = null;
      this.lastDrawTick = null;
    }
    setTempo(tempo) {
      this.tempo = Tempo.get(tempo);
    }
    reset(state = null) {
      this.camera = null;
      this.target = null;
      this.hasRendered = false;
      this.animationTime = 0;
      this.renderTime = 0;
      this.explosionStarted.clear();
      this.playerSprite = "playerIdle";
      this.lastMoveTick = state?.tick ?? 0;
      this.previousPlayerIndex = state?.playerIndex ?? null;
      this.lastDrawTick = null;
    }
    prepareSprites(scale) {
      const tile = 16 * scale;
      const atlas = this.canvas.ownerDocument.createElement("canvas");
      atlas.width = names.length * tile;
      atlas.height = 4 * tile;
      const ctx = atlas.getContext("2d");
      ctx.imageSmoothingEnabled = false;
      ctx.drawImage(this.image, 0, 0, names.length * tile, tile);
      for (let direction = 1; direction < 4; direction++) for (const name of ["beetle", "butterfly", "beetleStep", "butterflyStep"]) {
        const index = sprites[name];
        ctx.save();
        ctx.translate((index + 0.5) * tile, (direction + 0.5) * tile);
        ctx.rotate(direction * Math.PI / 2);
        ctx.drawImage(this.image, index * 16, 0, 16, 16, -tile / 2, -tile / 2, tile, tile);
        ctx.restore();
      }
      const empty = this.canvas.ownerDocument.createElement("canvas");
      empty.width = empty.height = tile;
      empty.getContext("2d").drawImage(atlas, 0, 0, tile, tile, 0, 0, tile, tile);
      this.background = this.ctx.createPattern(empty, "repeat");
      this.atlas = atlas;
    }
    draw(state, previous, alpha, delta = 16) {
      const canvas = this.canvas;
      const ratio = root.devicePixelRatio || 1;
      const width = Math.max(1, Math.floor(canvas.clientWidth * ratio));
      const height = Math.max(1, Math.floor(canvas.clientHeight * ratio));
      const resized = canvas.width !== width || canvas.height !== height;
      if (resized) {
        canvas.width = width;
        canvas.height = height;
      }
      if (this.lastDrawTick !== null && (state.tick < this.lastDrawTick
        || state.packId !== this.packId || state.levelId !== this.levelId
        || state.width !== this.worldColumns || state.height !== this.worldRows)) this.reset(state);
      this.lastDrawTick = state.tick;
      this.packId = state.packId;
      this.levelId = state.levelId;
      this.worldColumns = state.width;
      this.worldRows = state.height;
      const ctx = this.ctx;
      ctx.imageSmoothingEnabled = false;
      ctx.fillStyle = "#0c1520";
      ctx.fillRect(0, 0, width, height);
      const scale = Math.max(1, Math.floor(Math.min(width / (Math.min(20, state.width) * 16), height / (Math.min(12, state.height) * 16))));
      const tile = 16 * scale;
      const worldWidth = state.width * tile;
      const worldHeight = state.height * tile;
      const playerX = state.playerIndex % state.width;
      const playerY = Math.floor(state.playerIndex / state.width);
      const targetX = clamp((playerX + 0.5) * tile - width / 2, 0, Math.max(0, worldWidth - width));
      const targetY = clamp((playerY + 0.5) * tile - height / 2, 0, Math.max(0, worldHeight - height));
      if (!this.camera || this.scale !== scale || resized) this.camera = { x: targetX, y: targetY };
      if (this.scale !== scale) this.prepareSprites(scale);
      this.scale = scale;
      this.target ??= { x: targetX, y: targetY };
      this.target.x = targetX;
      this.target.y = targetY;
      const elapsed = this.hasRendered ? Math.min(this.tempo.tickMs, Math.max(0, delta)) : 0;
      this.hasRendered = true;
      this.renderTime += elapsed;
      const playerAlive = state.board[state.playerIndex]?.type === "player";
      if (state.tick < this.lastMoveTick || previous.tick > state.tick) {
        this.lastMoveTick = state.tick;
        this.playerSprite = "playerIdle";
        this.animationTime = 0;
        this.previousPlayerIndex = state.playerIndex;
      } else if (state.tick > this.lastMoveTick) {
        if (playerAlive && this.previousPlayerIndex !== null && this.previousPlayerIndex !== state.playerIndex) {
          const walkedIntoEarth = previous.board[state.playerIndex]?.type === "earth"
            && previous.board[this.previousPlayerIndex]?.type === "player";
          this.playerSprite = walkedIntoEarth ? "playerDig" : "playerWalk";
          this.animationTime = 0;
        }
        this.lastMoveTick = state.tick;
        this.previousPlayerIndex = state.playerIndex;
      }
      if (this.playerSprite !== "playerIdle") {
        this.animationTime += elapsed;
        if (this.animationTime >= this.tempo.poseMs) this.playerSprite = "playerIdle";
      }
      const easing = 1 - Math.exp(-elapsed / this.tempo.cameraMs);
      this.camera.x = clamp(this.camera.x + (targetX - this.camera.x) * easing, 0, Math.max(0, worldWidth - width));
      this.camera.y = clamp(this.camera.y + (targetY - this.camera.y) * easing, 0, Math.max(0, worldHeight - height));
      const ox = Math.round(Math.max(0, (width - worldWidth) / 2) - this.camera.x);
      const oy = Math.round(Math.max(0, (height - worldHeight) / 2) - this.camera.y);
      const sprite = (type, x, y, direction) => {
        const index = sprites[type];
        if (index === undefined) throw new Error(`Grafik für ${type} fehlt.`);
        const px = Math.round(ox + x * tile);
        const py = Math.round(oy + y * tile);
        ctx.drawImage(this.atlas, index * tile, (directions[direction] || 0) * tile, tile, tile, px, py, tile, tile);
      };
      const left = Math.max(0, Math.floor(-ox / tile) - 1);
      const top = Math.max(0, Math.floor(-oy / tile) - 1);
      const right = Math.min(state.width, Math.ceil((width - ox) / tile) + 1);
      const bottom = Math.min(state.height, Math.ceil((height - oy) / tile) + 1);
      const visibleExplosions = this.visibleExplosions;
      visibleExplosions.clear();
      ctx.save();
      ctx.translate(ox, oy);
      ctx.fillStyle = this.background;
      ctx.fillRect(Math.max(0, -ox), Math.max(0, -oy), Math.min(width, worldWidth), Math.min(height, worldHeight));
      ctx.restore();

      for (let y = top; y < bottom; y++) for (let x = left; x < right; x++) {
        const cell = state.board[y * state.width + x];
        if (cell.type === "empty" || cell.type === "exit") continue;
        let px = x;
        let py = y;
        const enemy = root.Sturzstein.Simulation.isEnemy(cell);
        const canInterpolate = previous.tick + 1 === state.tick
          && (cell.type === "rock" || cell.type === "gem" || enemy
            || cell.type === "player" && previous.board[state.playerIndex]?.type !== "player");
        if (canInterpolate) {
          // Alle beweglichen Objekte legen pro Tick höchstens ein Nachbarfeld zurück.
          const old = this.previousIndex(previous, cell.id, x, y);
          if (old >= 0) {
            const oldX = old % state.width;
            const oldY = Math.floor(old / state.width);
            if (this.safePixel(state, oldX, oldY, x, y)) {
              px = oldX + (x - oldX) * alpha;
              py = oldY + (y - oldY) * alpha;
            }
          }
        }
        let type = cell.type;
        if (type === "explosion") {
          visibleExplosions.add(cell.id);
          if (!this.explosionStarted.has(cell.id)) this.explosionStarted.set(cell.id, this.renderTime);
          const age = this.renderTime - this.explosionStarted.get(cell.id);
          type = `explosion${Math.max(0, 3 - Math.floor(age / this.tempo.explosionMs))}`;
        }
        else if (enemy && Math.floor(state.tick / 5) % 2) type += "Step";
        else if (type === "player") type = this.playerSprite;
        else if (type === "gem" && Math.floor((state.tick + cell.id) / 20) % 4 === 0) type = "gemSpark";
        else if (type === "amoeba" && Math.floor((state.tick + cell.id) / 10) % 2) type = "amoebaPulse";
        else if (type === "magicWall") {
          const phase = root.Sturzstein.Simulation.magicWallPhase(state);
          if (phase === "spent") type = "magicWallSpent";
          if (phase === "active") type = Math.floor(state.tick / 5) % 2 ? "magicWallActive" : "magicWallFlow";
        }
        sprite(type, px, py, enemy ? cell.direction : null);
        if (cell.type === "magicWall" && cell.blockedAt !== null) {
          const age = state.tick - cell.blockedAt;
          if (age < 10) sprite("blockedOutlet", px, py);
        }
      }
      for (const id of this.explosionStarted.keys()) if (!visibleExplosions.has(id)) this.explosionStarted.delete(id);
      const exitType = state.collected >= state.quota
        ? Math.floor(state.tick / 20) % 2 ? "openExitGlow" : "openExit" : "exit";
      const exitX = state.exitIndex % state.width;
      const exitY = Math.floor(state.exitIndex / state.width);
      if (exitX >= left && exitX < right && exitY >= top && exitY < bottom) sprite(exitType, exitX, exitY);
    }
    previousIndex(previous, id, x, y) {
      const index = y * previous.width + x;
      if (previous.board[index]?.id === id) return index;
      for (let oldY = Math.max(0, y - 1); oldY <= Math.min(previous.height - 1, y + 1); oldY++) {
        for (let oldX = Math.max(0, x - 1); oldX <= Math.min(previous.width - 1, x + 1); oldX++) {
          const old = oldY * previous.width + oldX;
          if (previous.board[old].id === id) return old;
        }
      }
      return -1;
    }
    safePixel(state, fromX, fromY, toX, toY) {
      if (fromX === toX && fromY === toY) return true;
      const steps = Math.max(Math.abs(toX - fromX), Math.abs(toY - fromY)) * 4;
      for (let step = 1; step < steps; step++) {
        const x = Math.round(fromX + (toX - fromX) * step / steps);
        const y = Math.round(fromY + (toY - fromY) * step / steps);
        const cell = state.board[y * state.width + x];
        if ((x !== toX || y !== toY) && cell.type !== "empty") return false;
      }
      return true;
    }
  }
  (root.Sturzstein ??= {}).Renderer = Renderer;
})(globalThis);

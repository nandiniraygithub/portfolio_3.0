/**
 * "Byte Run": jump the obstacles, beat your best score. Every third obstacle unlocks a tool from the
 * stack. This file is plain canvas and arithmetic, with no React.
 */
import { techGroups, type Tech } from "@/data/stack";

export const WIDTH = 208;
export const HEIGHT = 144;

const GROUND = 122;
const HERO_X = 26;
const HERO_W = 12;
const HERO_H = 16;
const GRAVITY = 560;
const JUMP = 190;
const START_SPEED = 75;
const TOP_SPEED = 150;
const JUMPS_PER_TOOL = 3;

export const glyphs = {
  cloud: "M7 19a5 5 0 0 1-.6-9.96A6 6 0 0 1 18 8.5 5.25 5.25 0 0 1 17.5 19H7z",
  api: "M8.7 6.3 3 12l5.7 5.7 1.6-1.6L6.2 12l4.1-4.1-1.6-1.6zm6.6 0-1.6 1.6 4.1 4.1-4.1 4.1 1.6 1.6L21 12l-5.7-5.7z",
};
/** Very pale brand colours are darkened so the logo stays visible on white. */
const readable: Record<string, string> = { F7DF1E: "#B89B00", FCC624: "#A97C00", "61DAFB": "#0B93B8" };
export const logoPath = (icon: Tech["icon"]) => (typeof icon === "string" ? glyphs[icon] : icon.path);
export const logoColor = (icon: Tech["icon"]) =>
  typeof icon === "string" ? "#8a5200" : (readable[icon.hex] ?? `#${icon.hex}`);

// ---- rules ---------------------------------------------------------------
export const allTools: Tech[] = techGroups.flatMap((g) => g.items);
export const TOTAL = allTools.length;

const KINDS = {
  bug: { w: 14, h: 10 },
  sign: { w: 16, h: 14 },
  error: { w: 14, h: 13 },
};
type Kind = keyof typeof KINDS;
type Obstacle = { kind: Kind; x: number; passed: boolean };
/** "demo" plays itself until the visitor presses jump. */
type Phase = "demo" | "running" | "over";

export function createGame(best = 0, random: () => number = Math.random) {
  return {
    random,
    phase: "demo" as Phase,
    hero: { y: GROUND - HERO_H, vy: 0 },
    obstacles: [{ kind: "bug", x: 150, passed: false }] as Obstacle[],
    nextIn: 90, // pixels of ground until the next obstacle appears
    distance: 0,
    speed: START_SPEED,
    buffer: 0, // a jump pressed just before landing still counts
    overFor: 0,
    best,
    newBest: false,
    // these two carry over from run to run
    unlocked: 0,
    towardTool: 0,
    pop: null as { tech: Tech; age: number } | null,
    time: 0,
  };
}

export type Game = ReturnType<typeof createGame>;

export const score = (game: Game) => (game.phase === "demo" ? 0 : Math.floor(game.distance / 10));

/** The visitor pressed jump. Returns true when this press started a new run. */
export function jump(game: Game): boolean {
  const start = game.phase === "demo" || (game.phase === "over" && game.overFor > 0.45);
  if (start) {
    Object.assign(game, {
      phase: "running",
      hero: { y: GROUND - HERO_H, vy: 0 },
      obstacles: [],
      nextIn: 30,
      distance: 0,
      speed: START_SPEED,
      newBest: false,
      pop: null,
    });
  }
  if (game.phase === "running") game.buffer = 0.12;
  return start;
}

/** True when a jump now would peak right above the next obstacle. */
export function shouldJump(game: Game): boolean {
  const next = game.obstacles.find((o) => o.x + KINDS[o.kind].w > HERO_X);
  if (!next) return false;
  return next.x + KINDS[next.kind].w / 2 - (HERO_X + HERO_W / 2) <= (JUMP / GRAVITY) * game.speed;
}

/** Advances the game. `hit` is true on a collision; `tool` is set when one has just been unlocked. */
export function step(game: Game, dt: number): { hit: boolean; tool?: Tech } {
  game.time += dt;
  if (game.pop && (game.pop.age += dt) > 1.6) game.pop = null;
  if (game.phase === "over") {
    game.overFor += dt;
    return { hit: false };
  }

  const running = game.phase === "running";
  game.speed = running ? Math.min(TOP_SPEED, START_SPEED + game.distance * 0.015) : START_SPEED;
  const moved = game.speed * dt;
  game.distance += moved;

  const h = game.hero;
  const grounded = h.y >= GROUND - HERO_H;
  if (grounded && (game.buffer > 0 || (!running && shouldJump(game)))) {
    h.vy = -JUMP;
    game.buffer = 0;
  }
  game.buffer = Math.max(0, game.buffer - dt);
  h.vy += GRAVITY * dt;
  h.y += h.vy * dt;
  if (h.y >= GROUND - HERO_H) {
    h.y = GROUND - HERO_H;
    h.vy = 0;
  }

  for (const o of game.obstacles) o.x -= moved;
  game.obstacles = game.obstacles.filter((o) => o.x > -20);
  game.nextIn -= moved;
  if (game.nextIn <= 0) {
    const kinds = Object.keys(KINDS) as Kind[];
    game.obstacles.push({ kind: kinds[Math.floor(game.random() * kinds.length)], x: WIDTH + 10, passed: false });
    // always leave time to land and take off again, however fast it gets
    game.nextIn = game.speed * (0.95 + game.random() * 0.7);
  }

  let tool: Tech | undefined;
  for (const [i, o] of game.obstacles.entries()) {
    const { w, h: height } = KINDS[o.kind];
    // boxes are a little smaller than the pictures, so near misses count as misses
    const touching =
      HERO_X + HERO_W - 2 > o.x + 1 && HERO_X + 2 < o.x + w - 1 && h.y + HERO_H > GROUND - height + 1;
    if (touching) {
      if (running) {
        game.phase = "over";
        game.overFor = 0;
        const points = score(game);
        game.newBest = points > game.best;
        game.best = Math.max(game.best, points);
      } else game.obstacles.splice(i, 1);
      return { hit: true };
    }
    if (!o.passed && o.x + w < HERO_X) {
      o.passed = true;
      if (running && game.unlocked < TOTAL && ++game.towardTool >= JUMPS_PER_TOOL) {
        game.towardTool = 0;
        tool = allTools[game.unlocked++];
        game.pop = { tech: tool, age: 0 };
      }
    }
  }
  return { hit: false, tool };
}

// ---- drawing ------------------------------------------------------------
const INK = "#24325a";
const PALETTE: Record<string, string> = { k: INK, w: "#f4f7ff", o: "#ff5c00", c: "#19b7b0" };

// Byte, the robot: antenna, screen face, hoodie-orange body
const BODY_ROWS = [
  ".....oo.....",
  ".....kk.....",
  "..kkkkkkkk..",
  ".kwwwwwwwwk.",
  ".kwcwwwwcwk.",
  ".kwcwwwwcwk.",
  ".kwwwwwwwwk.",
  "..kkkkkkkk..",
  "...oooooo...",
  ".wooowwooow.",
  ".w.oooooo.w.",
  "...oooooo...",
];
const LEGS = {
  stand: ["...kk..kk...", "...kk..kk...", "..kkk..kkk..", "..kkk..kkk.."],
  step: ["..kk....kk..", ".kk......kk.", "kkk......kkk", "............"],
  jump: ["..kkk..kkk..", ".kk......kk.", "............", "............"],
};

function sprite(ctx: CanvasRenderingContext2D, rows: string[], x: number, y: number) {
  rows.forEach((row, j) => {
    for (let i = 0; i < row.length; i++) {
      const colour = PALETTE[row[i]];
      if (!colour) continue;
      ctx.fillStyle = colour;
      ctx.fillRect(x + i, y + j, 1.05, 1.05);
    }
  });
}

function box(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number, fill: string) {
  ctx.fillStyle = fill;
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r);
  ctx.fill();
}

const paths = new Map<string, Path2D>();
function logo(ctx: CanvasRenderingContext2D, tech: Tech, x: number, y: number, size: number) {
  let path = paths.get(tech.name);
  if (!path) paths.set(tech.name, (path = new Path2D(logoPath(tech.icon))));
  ctx.save();
  ctx.translate(x - size / 2, y - size / 2);
  ctx.scale(size / 24, size / 24);
  ctx.fillStyle = logoColor(tech.icon);
  ctx.fill(path);
  ctx.restore();
}

const BUG = [
  "..k........k..",
  "...k......k...",
  "....kkkkkk....",
  "...krrrrrrk...",
  ".kkrrkrrkrrkk.",
  "..krrrrrrrrk..",
  "kkkrkrrrrkrkkk",
  "..krrrrrrrrk..",
  "...kkkkkkkk...",
  "..kk..kk..kk..",
];

export function draw(ctx: CanvasRenderingContext2D, game: Game, font: string, title: string) {
  const travelled = game.distance;
  const text = (s: string, x: number, y: number, size: number, colour: string, align: CanvasTextAlign = "center") => {
    ctx.font = `800 ${size}px ${font}`;
    ctx.textAlign = align;
    ctx.textBaseline = "middle";
    ctx.fillStyle = colour;
    ctx.fillText(s, x, y);
  };

  const sky = ctx.createLinearGradient(0, 0, 0, GROUND);
  sky.addColorStop(0, "#6ec6ff");
  sky.addColorStop(1, "#d9f4ff");
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, WIDTH, HEIGHT);

  // clouds and hills drift slower than the ground
  for (let i = 0; i < 4; i++) {
    const x = ((i * 74 - travelled * 0.2) % 296 + 296) % 296 - 40;
    const y = 34 + (i % 2) * 13;
    box(ctx, x, y, 30, 8, 4, "#ffffff");
    box(ctx, x + 7, y - 5, 15, 9, 5, "#ffffff");
  }
  for (let i = 0; i < 4; i++) {
    const x = ((i * 90 - travelled * 0.45) % 360 + 360) % 360 - 70;
    ctx.fillStyle = i % 2 ? "#8fd98a" : "#a6e39b";
    ctx.beginPath();
    ctx.ellipse(x, GROUND, 46, 22 + (i % 3) * 6, 0, Math.PI, 0);
    ctx.fill();
  }

  // ground
  ctx.fillStyle = "#c98a4b";
  ctx.fillRect(0, GROUND, WIDTH, HEIGHT - GROUND);
  ctx.fillStyle = "#b87a3f";
  for (let x = -(travelled % 16); x < WIDTH; x += 16) {
    ctx.fillRect(x, GROUND + 9, 7, 3);
    ctx.fillRect(x + 8, GROUND + 16, 7, 3);
  }
  ctx.fillStyle = "#4bbf4f";
  ctx.fillRect(0, GROUND, WIDTH, 5);

  for (const o of game.obstacles) {
    const { w, h } = KINDS[o.kind];
    const x = Math.round(o.x * 2) / 2;
    const top = GROUND - h;
    if (o.kind === "bug") sprite(ctx, BUG, x, top);
    else if (o.kind === "sign") {
      ctx.fillStyle = INK;
      ctx.fillRect(x + w / 2 - 1.5, top + 8, 3, h - 8);
      box(ctx, x, top, w, 10, 2, INK);
      box(ctx, x + 1, top + 1, w - 2, 8, 1.5, "#ffd23f");
      text("404", x + w / 2, top + 5.5, 6.5, INK);
    } else {
      box(ctx, x, top, w, h, 2, INK);
      box(ctx, x + 1, top + 4, w - 2, h - 5, 1, "#ff4d4d");
      text("!", x + w / 2, top + 8.8, 8, "#ffffff");
      ctx.fillStyle = "#ff8a8a";
      ctx.fillRect(x + 2, top + 1.5, 1.6, 1.6);
      ctx.fillRect(x + 5, top + 1.5, 1.6, 1.6);
    }
  }

  const h = game.hero;
  const airborne = h.y < GROUND - HERO_H - 0.5;
  const legs = airborne ? LEGS.jump : game.phase !== "over" && Math.floor(game.time * 9) % 2 ? LEGS.step : LEGS.stand;
  // crashed Byte gets crossed-out eyes
  const body = game.phase === "over" ? BODY_ROWS.map((r, i) => (i === 4 || i === 5 ? ".kwkwwwwkwk." : r)) : BODY_ROWS;
  sprite(ctx, [...body, ...legs], HERO_X, Math.round(h.y * 2) / 2);

  // the tool that was just unlocked, with its name
  if (game.pop) {
    const { tech, age } = game.pop;
    const x = WIDTH / 2;
    const y = 62 - Math.min(1, age * 4) * 10;
    ctx.globalAlpha = age > 1.3 ? Math.max(0, (1.6 - age) / 0.3) : 1;
    ctx.fillStyle = "#ffffff";
    ctx.beginPath();
    ctx.arc(x, y, 10, 0, Math.PI * 2);
    ctx.fill();
    logo(ctx, tech, x, y, 13);
    ctx.font = `800 8px ${font}`;
    const w = ctx.measureText(tech.name).width + 8;
    box(ctx, x - w / 2, y + 12, w, 11, 5, INK);
    text(tech.name, x, y + 18, 8, "#ffffff");
    ctx.globalAlpha = 1;
  }

  // heads-up display
  const points = score(game);
  const pad = (n: number) => String(n).padStart(5, "0");
  text(title, WIDTH / 2, 9, 7, INK);
  text("BYTE RUN", 8, 20, 7, "#3538a5", "left");
  text(pad(points), WIDTH - 8, 20, 8, "#c24400", "right");
  text(`BEST ${pad(Math.max(game.best, points))}`, WIDTH - 42, 20, 7, INK, "right");

  if (game.phase === "demo") {
    box(ctx, WIDTH / 2 - 55, 46, 110, 15, 7, "rgba(36,50,90,.9)");
    text("PRESS JUMP TO PLAY", WIDTH / 2, 54, 8, "#ffffff");
  } else if (game.phase === "over") {
    box(ctx, 34, 40, WIDTH - 68, 52, 8, "rgba(36,50,90,.94)");
    text("GAME OVER", WIDTH / 2, 53, 13, "#ff8a3d");
    text(game.newBest ? `NEW BEST: ${points}!` : `Score ${points}  ·  Best ${game.best}`, WIDTH / 2, 68, 8, game.newBest ? "#b5ff6b" : "#ffffff");
    text("Jump to try again", WIDTH / 2, 81, 7, "#c9d2ee");
  }
}

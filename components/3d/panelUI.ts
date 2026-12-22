import { CanvasTexture, SRGBColorSpace } from "three";
import { CUT_LARGE, CUT_SMALL, PANEL_HEIGHT, PANEL_WIDTH } from "@/components/3d/panelSpec";

/** Design grid. All coordinates below are in this 1152 x 576 space; the canvas is scaled to fit. */
export const GRID_W = 1152;
export const GRID_H = 576;
const PX = GRID_W / PANEL_WIDTH; // design px per world unit

export type PanelFonts = { sans: string; mono: string };

type Ctx = CanvasRenderingContext2D & { letterSpacing?: string };

/* ------------------------------ layout ------------------------------ */
const LEFT_X = 52;
const LEFT_W = 200;
const LEFT_H = 180;
const LEFT_CARDS = [
  { y: 64, title: "CORE ARCHITECTURE", icon: "code", lines: ["Full Stack Development", "Distributed Systems", "Database Design"] },
  { y: 274, title: "CYBERSECURITY & AI", icon: "shield", lines: ["Zero-Trust Defense", "Network Security", "Neural Agent Systems"] },
] as const;

const CENTER_X = 286;
const STATS = [
  { value: "01", a: "FULL STACK", b: "ENGINEERING" },
  { value: "02", a: "ZERO-TRUST", b: "SECURITY" },
  { value: "03", a: "NEURAL AI", b: "SYSTEMS" },
];
const STAT_Y = 416;
const STAT_W = 188;
const STAT_H = 86;
const STAT_GAP = 18;

const RIGHT_X = 926;
const RIGHT_W = 180;
const MINI = { y: 64, h: 214 };
const LIST = { y: 302, h: 200 };
/** Centre of the globe, inside the Spatial Core card. */
export const GLOBE_GRID = { x: RIGHT_X + RIGHT_W / 2 - 6, y: MINI.y + 136 };
/** The centre column: name, role, buttons and stats all share these two edges. */
const CENTER_W = STAT_W * 3 + STAT_GAP * 2;
const PROJECTS = ["Student Permission Portal", "Food Ordering Platform", "Rice Export System"];

const BTN_Y = 320;
const BTN_H = 40;
const BTN_PRIMARY = { x: CENTER_X, w: 160 };
const BTN_SECONDARY = { x: CENTER_X + 160 + 14, w: 130 };

/* ----------------------------- primitives ----------------------------- */

function spacing(ctx: Ctx, px: number) {
  if ("letterSpacing" in ctx) ctx.letterSpacing = `${px}px`;
}

/** Card with the top-right and bottom-left corners cut. */
function cutRect(ctx: Ctx, x: number, y: number, w: number, h: number, c: number) {
  ctx.beginPath();
  ctx.moveTo(x, y);
  ctx.lineTo(x + w - c, y);
  ctx.lineTo(x + w, y + c);
  ctx.lineTo(x + w, y + h);
  ctx.lineTo(x + c, y + h);
  ctx.lineTo(x, y + h - c);
  ctx.closePath();
}

function card(ctx: Ctx, x: number, y: number, w: number, h: number, c = 12) {
  // Dark transparent glass interior wash
  const fill = ctx.createLinearGradient(x, y, x, y + h);
  fill.addColorStop(0, "rgba(75, 45, 150, 0.05)");
  fill.addColorStop(1, "rgba(45, 25, 105, 0.015)");
  cutRect(ctx, x, y, w, h, c);
  ctx.fillStyle = fill;
  ctx.fill();
  ctx.lineWidth = 1.1;
  ctx.strokeStyle = "rgba(150, 110, 240, 0.26)";
  ctx.stroke();

  // Subtle corner index accents
  ctx.lineWidth = 1.6;
  ctx.strokeStyle = "rgba(236, 200, 140, 0.8)";
  ctx.beginPath();
  ctx.moveTo(x, y + 14);
  ctx.lineTo(x, y);
  ctx.lineTo(x + 14, y);
  ctx.moveTo(x + w - 14, y + h);
  ctx.lineTo(x + w, y + h);
  ctx.lineTo(x + w, y + h - 14);
  ctx.stroke();
}

function panelPath(ctx: Ctx, inset: number) {
  const k = 2 - Math.SQRT2;
  const a = CUT_LARGE * PX - inset * k;
  const b = CUT_SMALL * PX - inset * k;
  const l = inset;
  const r = GRID_W - inset;
  const t = inset;
  const bt = GRID_H - inset;
  ctx.beginPath();
  ctx.moveTo(l + b, bt);
  ctx.lineTo(r - a, bt);
  ctx.lineTo(r, bt - a);
  ctx.lineTo(r, t + b);
  ctx.lineTo(r - b, t);
  ctx.lineTo(l + a, t);
  ctx.lineTo(l, t + a);
  ctx.lineTo(l, bt - b);
  ctx.closePath();
}

type TextOptions = {
  font: string;
  fill: string | CanvasGradient;
  spacing?: number;
  align?: CanvasTextAlign;
  glow?: string;
  blur?: number;
};

function text(ctx: Ctx, value: string, x: number, y: number, o: TextOptions) {
  ctx.save();
  ctx.font = o.font;
  ctx.textAlign = o.align ?? "left";
  ctx.textBaseline = "alphabetic";
  spacing(ctx, o.spacing ?? 0);
  ctx.fillStyle = o.fill;
  if (o.glow) {
    ctx.shadowColor = o.glow;
    ctx.shadowBlur = o.blur ?? 8;
  }
  ctx.fillText(value, x, y);
  ctx.restore();
}

/** Font size at which `value` is exactly `width` wide. */
function fitText(ctx: Ctx, value: string, weight: number, family: string, width: number) {
  ctx.save();
  ctx.font = `${weight} 100px ${family}`;
  const size = (100 * width) / ctx.measureText(value).width;
  ctx.restore();
  return size;
}

function icon(ctx: Ctx, kind: string, cx: number, cy: number) {
  ctx.save();
  ctx.strokeStyle = "#efcf98";
  ctx.lineWidth = 1.8;
  ctx.lineCap = "round";
  ctx.lineJoin = "round";
  ctx.shadowColor = "rgba(215, 160, 80, 0.4)";
  ctx.shadowBlur = 6;
  ctx.beginPath();
  if (kind === "code") {
    ctx.moveTo(cx - 7, cy - 8);
    ctx.lineTo(cx - 15, cy);
    ctx.lineTo(cx - 7, cy + 8);
    ctx.moveTo(cx + 7, cy - 8);
    ctx.lineTo(cx + 15, cy);
    ctx.lineTo(cx + 7, cy + 8);
    ctx.moveTo(cx + 3, cy - 10);
    ctx.lineTo(cx - 3, cy + 10);
  } else if (kind === "shield") {
    ctx.moveTo(cx, cy - 13);
    ctx.lineTo(cx + 11, cy - 8);
    ctx.lineTo(cx + 11, cy + 2);
    ctx.quadraticCurveTo(cx + 10, cy + 9, cx, cy + 14);
    ctx.quadraticCurveTo(cx - 10, cy + 9, cx - 11, cy + 2);
    ctx.lineTo(cx - 11, cy - 8);
    ctx.closePath();
  } else {
    // document
    ctx.rect(cx - 9, cy - 11, 18, 22);
    ctx.moveTo(cx - 4, cy - 4);
    ctx.lineTo(cx + 4, cy - 4);
    ctx.moveTo(cx - 4, cy + 2);
    ctx.lineTo(cx + 4, cy + 2);
  }
  ctx.stroke();
  ctx.restore();
}

/* ------------------------------ layers ------------------------------ */

/** Cards, borders, buttons and decorative graphics. */
function drawSurface(ctx: Ctx) {
  // Soft, transparent background wash
  panelPath(ctx, 16);
  const wash = ctx.createLinearGradient(0, 0, 0, GRID_H);
  wash.addColorStop(0, "rgba(80, 45, 170, 0.0)");
  wash.addColorStop(1, "rgba(120, 50, 210, 0.05)");
  ctx.fillStyle = wash;
  ctx.fill();

  // A single hairline; the metal frame already does the framing.
  ctx.lineWidth = 0.9;
  ctx.strokeStyle = "rgba(226, 190, 130, 0.3)";
  panelPath(ctx, 24);
  ctx.stroke();

  // Left Section Cards
  for (const c of LEFT_CARDS) card(ctx, LEFT_X, c.y, LEFT_W, LEFT_H);

  // Center CTAs
  const primary = ctx.createLinearGradient(BTN_PRIMARY.x, 0, BTN_PRIMARY.x + BTN_PRIMARY.w, 0);
  primary.addColorStop(0, "rgba(105, 55, 225, 0.85)");
  primary.addColorStop(1, "rgba(140, 80, 235, 0.75)");
  cutRect(ctx, BTN_PRIMARY.x, BTN_Y, BTN_PRIMARY.w, BTN_H, 6);
  ctx.fillStyle = primary;
  ctx.fill();
  ctx.lineWidth = 1.1;
  ctx.strokeStyle = "rgba(215, 190, 255, 0.75)";
  ctx.stroke();

  cutRect(ctx, BTN_SECONDARY.x, BTN_Y, BTN_SECONDARY.w, BTN_H, 6);
  ctx.fillStyle = "rgba(70, 45, 150, 0.08)";
  ctx.fill();
  ctx.strokeStyle = "rgba(160, 125, 240, 0.4)";
  ctx.stroke();

  // Stats Cards
  STATS.forEach((_, i) => card(ctx, CENTER_X + i * (STAT_W + STAT_GAP), STAT_Y, STAT_W, STAT_H, 10));

  // Right column cards
  card(ctx, RIGHT_X, MINI.y, RIGHT_W, MINI.h);
  card(ctx, RIGHT_X, LIST.y, RIGHT_W, LIST.h);

  // Subtle coordinate ticks
  ctx.strokeStyle = "rgba(236, 200, 140, 0.55)";
  ctx.lineWidth = 1.1;
  ctx.beginPath();
  ctx.moveTo(CENTER_X, 66);
  ctx.lineTo(CENTER_X + 28, 66);
  ctx.moveTo(CENTER_X + CENTER_W - 40, GRID_H - 44);
  ctx.lineTo(CENTER_X + CENTER_W, GRID_H - 44);
  ctx.stroke();
}

/** Text and icons. */
function drawContent(ctx: Ctx, fonts: PanelFonts) {
  const { sans, mono } = fonts;

  // Left cards content
  for (const c of LEFT_CARDS) {
    icon(ctx, c.icon, LEFT_X + 34, c.y + 36);
    text(ctx, c.title, LEFT_X + 60, c.y + 40, { font: `600 10.5px ${sans}`, fill: "#e2d2ff", spacing: 0.5 });
    c.lines.forEach((line, i) => {
      text(ctx, line, LEFT_X + 20, c.y + 82 + i * 28, { font: `400 12.5px ${sans}`, fill: "rgba(208, 196, 238, 0.86)" });
    });
  }

  // Centre hero block — DHANESHWARAN as primary centerpiece
  text(ctx, "SYSTEM ARCHITECTURE // INITIALIZED", CENTER_X, 92, { font: `500 10px ${mono}`, fill: "rgba(195, 175, 240, 0.75)", spacing: 4 });

  // The name is set to the exact width of the column, so it leads and everything below hangs from it.
  const nameSize = fitText(ctx, "DHANESHWARAN", 700, sans, CENTER_W);
  const nameFill = ctx.createLinearGradient(CENTER_X, 0, CENTER_X + CENTER_W, 0);
  nameFill.addColorStop(0, "#ffffff");
  nameFill.addColorStop(0.5, "#f1eaff");
  nameFill.addColorStop(1, "#f0c47c");
  text(ctx, "DHANESHWARAN", CENTER_X - nameSize * 0.07, 170, { font: `700 ${nameSize}px ${sans}`, fill: nameFill, glow: "rgba(130, 75, 240, 0.28)", blur: 7 });

  const roleFill = ctx.createLinearGradient(CENTER_X, 195, CENTER_X + 320, 215);
  roleFill.addColorStop(0, "#b18cff");
  roleFill.addColorStop(1, "#c98bff");
  text(ctx, "FULL STACK DEVELOPER", CENTER_X, 212, { font: `500 21px ${sans}`, fill: roleFill, spacing: 4.2 });

  const tagline = { font: `400 14.5px ${sans}`, fill: "rgba(222, 212, 245, 0.86)" };
  text(ctx, "Building digital experiences at the intersection", CENTER_X, 252, tagline);
  text(ctx, "of code, security and AI.", CENTER_X, 273, tagline);

  text(ctx, "VIEW PROJECTS  \u2192", BTN_PRIMARY.x + BTN_PRIMARY.w / 2, BTN_Y + 25, { font: `600 11.5px ${sans}`, fill: "#ffffff", spacing: 1.5, align: "center" });
  text(ctx, "CONTACT ME", BTN_SECONDARY.x + BTN_SECONDARY.w / 2, BTN_Y + 25, { font: `600 11.5px ${sans}`, fill: "#d4c4f8", spacing: 1.5, align: "center" });

  // Center Stats
  STATS.forEach((s, i) => {
    const cx = CENTER_X + i * (STAT_W + STAT_GAP) + STAT_W / 2;
    text(ctx, s.value, cx, STAT_Y + 38, { font: `700 24px ${mono}`, fill: "#f3d6a4", align: "center", glow: "rgba(200, 145, 70, 0.35)", blur: 6 });
    text(ctx, s.a, cx, STAT_Y + 58, { font: `600 10px ${mono}`, fill: "rgba(205, 190, 238, 0.9)", spacing: 1.5, align: "center" });
    text(ctx, s.b, cx, STAT_Y + 71, { font: `500 9.5px ${mono}`, fill: "rgba(175, 158, 218, 0.75)", spacing: 1.2, align: "center" });
  });

  // Right Column
  ctx.save();
  ctx.fillStyle = "#f0c47c";
  ctx.shadowColor = "#d39a48";
  ctx.shadowBlur = 8;
  ctx.beginPath();
  ctx.arc(RIGHT_X + 10, 38, 3, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
  text(ctx, "SYSTEM ONLINE", RIGHT_X + 22, 42, { font: `500 9.5px ${mono}`, fill: "rgba(200, 180, 245, 0.85)", spacing: 2 });

  text(ctx, "SPATIAL CORE", RIGHT_X + 20, MINI.y + 32, { font: `600 11.5px ${sans}`, fill: "#e0d0ff", spacing: 1.5 });
  text(ctx, "INTERACTIVE GLOBE", RIGHT_X + 20, MINI.y + 50, { font: `500 9px ${mono}`, fill: "rgba(175, 155, 225, 0.7)", spacing: 1 });

  icon(ctx, "doc", RIGHT_X + 26, LIST.y + 34);
  text(ctx, "FEATURED WORK", RIGHT_X + 46, LIST.y + 38, { font: `600 11px ${sans}`, fill: "#e0d0ff", spacing: 1 });
  PROJECTS.forEach((name, i) => {
    text(ctx, name, RIGHT_X + 18, LIST.y + 80 + i * 38, { font: `400 11.5px ${sans}`, fill: "rgba(208, 196, 238, 0.9)" });
    ctx.save();
    ctx.strokeStyle = "rgba(140, 110, 220, 0.18)";
    ctx.lineWidth = 0.9;
    ctx.beginPath();
    ctx.moveTo(RIGHT_X + 18, LIST.y + 93 + i * 38);
    ctx.lineTo(RIGHT_X + RIGHT_W - 18, LIST.y + 93 + i * 38);
    ctx.stroke();
    ctx.restore();
  });
}

/* ----------------------------- public API ----------------------------- */

export type PanelTextures = { surface: CanvasTexture; content: CanvasTexture };

function paint(pixelWidth: number, draw: (ctx: Ctx) => void, anisotropy: number) {
  const canvas = document.createElement("canvas");
  canvas.width = pixelWidth;
  canvas.height = Math.round(pixelWidth * (GRID_H / GRID_W));
  const ctx = canvas.getContext("2d") as Ctx | null;
  if (!ctx) return null;
  ctx.scale(pixelWidth / GRID_W, pixelWidth / GRID_W);
  draw(ctx);
  const texture = new CanvasTexture(canvas);
  texture.colorSpace = SRGBColorSpace;
  texture.anisotropy = anisotropy;
  texture.needsUpdate = true;
  return texture;
}

export function createPanelTextures(fonts: PanelFonts, pixelWidth: number, anisotropy: number): PanelTextures | null {
  const surface = paint(pixelWidth, (ctx) => drawSurface(ctx), anisotropy);
  const content = paint(pixelWidth, (ctx) => drawContent(ctx, fonts), anisotropy);
  if (!surface || !content) {
    surface?.dispose();
    content?.dispose();
    return null;
  }
  return { surface, content };
}

/** World-space position of a design-grid point on the panel face, for anchoring true 3D elements to the artwork. */
export function gridToPanel(x: number, y: number): [number, number] {
  return [(x / GRID_W - 0.5) * PANEL_WIDTH, (0.5 - y / GRID_H) * PANEL_HEIGHT];
}

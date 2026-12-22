/**
 * High-density vector font matrices & multi-stroke coordinate generators for the hero typography.
 * The floating particles magnetically converge into these exact positions in 3D camera space,
 * forming bold, crystal-clear typography before seamless handoff to the DOM hero.
 */

export const FONT_5X7: Record<string, readonly string[]> = {
  A: ["01110", "10001", "10001", "11111", "10001", "10001", "10001"],
  B: ["11110", "10001", "10001", "11110", "10001", "10001", "11110"],
  C: ["01111", "10000", "10000", "10000", "10000", "10000", "01111"],
  D: ["11110", "10001", "10001", "10001", "10001", "10001", "11110"],
  E: ["11111", "10000", "10000", "11110", "10000", "10000", "11111"],
  F: ["11111", "10000", "10000", "11110", "10000", "10000", "10000"],
  G: ["01111", "10000", "10000", "10111", "10001", "10001", "01111"],
  H: ["10001", "10001", "10001", "11111", "10001", "10001", "10001"],
  I: ["11111", "00100", "00100", "00100", "00100", "00100", "11111"],
  J: ["00001", "00001", "00001", "00001", "10001", "10001", "01110"],
  K: ["10001", "10010", "10100", "11000", "10100", "10010", "10001"],
  L: ["10000", "10000", "10000", "10000", "10000", "10000", "11111"],
  M: ["10001", "11011", "10101", "10101", "10001", "10001", "10001"],
  N: ["10001", "11001", "11001", "10101", "10011", "10011", "10001"],
  O: ["01110", "10001", "10001", "10001", "10001", "10001", "01110"],
  P: ["11110", "10001", "10001", "11110", "10000", "10000", "10000"],
  Q: ["01110", "10001", "10001", "10001", "10101", "10010", "01101"],
  R: ["11110", "10001", "10001", "11110", "10100", "10010", "10001"],
  S: ["01111", "10000", "10000", "01110", "00001", "00001", "11110"],
  T: ["11111", "00100", "00100", "00100", "00100", "00100", "00100"],
  U: ["10001", "10001", "10001", "10001", "10001", "10001", "01110"],
  V: ["10001", "10001", "10001", "10001", "10001", "01010", "00100"],
  W: ["10001", "10001", "10001", "10101", "10101", "10101", "01010"],
  X: ["10001", "10001", "01010", "00100", "01010", "10001", "10001"],
  Y: ["10001", "10001", "01010", "00100", "00100", "00100", "00100"],
  Z: ["11111", "00001", "00010", "00100", "01000", "10000", "11111"],
  " ": ["00000", "00000", "00000", "00000", "00000", "00000", "00000"],
  "-": ["00000", "00000", "00000", "11111", "00000", "00000", "00000"],
  "/": ["00001", "00010", "00010", "00100", "01000", "01000", "10000"],
  ".": ["00000", "00000", "00000", "00000", "00000", "00110", "00110"],
  ",": ["00000", "00000", "00000", "00000", "00110", "00100", "01000"],
  ":": ["00000", "00110", "00110", "00000", "00110", "00110", "00000"],
  ">": ["10000", "01000", "00100", "00010", "00100", "01000", "10000"],
};

export type TargetPoint = {
  x: number;
  y: number;
  z: number;
  category: number; // 0 = name, 1 = role, 2 = tagline, 3 = frame
};

export function sampleTextLine(
  text: string,
  centerY: number,
  scale: number,
  charSpacing = 5.8,
  aspectRatio = 1.18,
  category = 0,
  density: "ultra" | "high" | "medium" | "single" = "high",
): TargetPoint[] {
  const points: TargetPoint[] = [];
  const upper = text.toUpperCase();
  const totalCols = upper.length * charSpacing;
  const colStep = (scale * 2.2) / totalCols;
  const rowStep = colStep * aspectRatio;

  for (let cIdx = 0; cIdx < upper.length; cIdx += 1) {
    const char = upper[cIdx];
    const glyph = FONT_5X7[char] || FONT_5X7[" "];
    for (let r = 0; r < 7; r += 1) {
      const rowStr = glyph[r];
      for (let c = 0; c < 5; c += 1) {
        if (rowStr[c] === "1") {
          const colGlobal = cIdx * charSpacing + c;
          const baseX = (colGlobal - totalCols / 2 + 0.5) * colStep;
          const baseY = centerY + (3 - r) * rowStep;

          // 1. Primary core center sample
          points.push({ x: baseX, y: baseY, z: 0, category });

          if (density === "ultra") {
            // 9-sample ultra-dense matrix for bold, high-visibility centerpiece typography
            const dx1 = colStep * 0.28;
            const dy1 = rowStep * 0.28;
            const dx2 = colStep * 0.14;
            const dy2 = rowStep * 0.14;
            points.push({ x: baseX - dx1, y: baseY, z: 0, category });
            points.push({ x: baseX + dx1, y: baseY, z: 0, category });
            points.push({ x: baseX, y: baseY - dy1, z: 0, category });
            points.push({ x: baseX, y: baseY + dy1, z: 0, category });
            points.push({ x: baseX - dx1 * 0.7, y: baseY - dy1 * 0.7, z: 0, category });
            points.push({ x: baseX + dx1 * 0.7, y: baseY + dy1 * 0.7, z: 0, category });
            points.push({ x: baseX - dx2, y: baseY + dy2, z: 0, category });
            points.push({ x: baseX + dx2, y: baseY - dy2, z: 0, category });
          } else if (density === "high") {
            // 5-sample cross for clear subtitle strokes
            const dx = colStep * 0.24;
            const dy = rowStep * 0.24;
            points.push({ x: baseX - dx, y: baseY, z: 0, category });
            points.push({ x: baseX + dx, y: baseY, z: 0, category });
            points.push({ x: baseX, y: baseY - dy, z: 0, category });
            points.push({ x: baseX, y: baseY + dy, z: 0, category });
          } else if (density === "medium") {
            // 3-sample horizontal pairing
            const dx = colStep * 0.20;
            points.push({ x: baseX - dx, y: baseY, z: 0, category });
            points.push({ x: baseX + dx, y: baseY, z: 0, category });
          }
        }
      }
    }
  }
  return points;
}

export type HeroTargetsResult = {
  targets: Float32Array;
  categories: Uint8Array;
};

export function generateAllHeroTargets(count: number, isMobile: boolean): HeroTargetsResult {
  // Scale calibrated to match screen width of the DOM hero heading
  const nameScale = isMobile ? 1.22 : 2.38;
  const roleScale = isMobile ? 0.72 : 1.38;
  const tagScale = isMobile ? 0.9 : 1.75;

  // 1. Line 1: DHANESHWARAN (Major centerpiece - ultra density 9-sample multi-stroke)
  const namePoints = sampleTextLine(
    "DHANESHWARAN",
    isMobile ? 0.62 : 0.52,
    nameScale,
    5.8,
    1.18,
    0, // Category 0 = DHANESHWARAN
    "ultra",
  );

  // 2. Line 2: FULL STACK DEVELOPER (High density)
  const rolePoints = sampleTextLine(
    "FULL STACK DEVELOPER",
    isMobile ? 0.18 : -0.06,
    roleScale,
    5.8,
    1.18,
    1, // Category 1 = FULL STACK DEVELOPER
    "high",
  );

  // 3. Line 3: Mission Tagline (Subtle)
  const tagPoints1 = isMobile
    ? sampleTextLine("BUILDING DIGITAL EXPERIENCES", -0.16, tagScale, 5.6, 1.15, 2, "single")
    : sampleTextLine("BUILDING DIGITAL EXPERIENCES AT THE INTERSECTION", -0.5, tagScale, 5.6, 1.15, 2, "single");

  const tagPoints2 = isMobile
    ? sampleTextLine("AT THE INTERSECTION OF CODE,", -0.32, tagScale * (27 / 28), 5.6, 1.15, 2, "single")
    : sampleTextLine("OF CODE, SECURITY AND AI.", -0.68, tagScale * (25 / 48), 5.6, 1.15, 2, "single");

  const tagPoints3 = isMobile
    ? sampleTextLine("SECURITY AND AI.", -0.48, tagScale * (16 / 28), 5.6, 1.15, 2, "single")
    : [];

  // 4. A fine gold rule between the role and the tagline
  const framePoints: TargetPoint[] = [];
  const ruleWidth = isMobile ? 1.5 : 3;
  const ruleY = isMobile ? 0.0 : -0.3;
  const ruleCount = isMobile ? 60 : 100;
  for (let i = 0; i < ruleCount; i += 1) {
    framePoints.push({ x: (i / (ruleCount - 1) - 0.5) * ruleWidth, y: ruleY, z: 0, category: 3 });
  }

  const allTagPoints = [...tagPoints1, ...tagPoints2, ...tagPoints3];

  // Allocate particle quota:
  // ~50% DHANESHWARAN (Category 0) -> maximized density and prominence
  // ~16% FULL STACK DEVELOPER (Category 1)
  // ~31% Mission Tagline (Category 2)
  // ~3% gold rule (Category 3)
  const nameQuota = Math.floor(count * 0.5);
  const roleQuota = Math.floor(count * 0.16);
  const tagQuota = Math.floor(count * 0.31);

  const targets = new Float32Array(count * 3);
  const categories = new Uint8Array(count);

  // When a line has more sample points than particles, step through it evenly so every letter is still drawn.
  const pick = (points: TargetPoint[], index: number, quota: number) =>
    points.length > quota ? points[Math.floor((index * points.length) / quota)] : points[index % points.length];

  for (let i = 0; i < count; i += 1) {
    let pt: TargetPoint;
    let cat = 0;

    if (i < nameQuota) {
      pt = pick(namePoints, i, nameQuota);
      cat = 0;
    } else if (i < nameQuota + roleQuota) {
      pt = pick(rolePoints, i - nameQuota, roleQuota);
      cat = 1;
    } else if (i < nameQuota + roleQuota + tagQuota) {
      pt = pick(allTagPoints, i - nameQuota - roleQuota, tagQuota);
      cat = 2;
    } else {
      pt = pick(framePoints, i - nameQuota - roleQuota - tagQuota, count - nameQuota - roleQuota - tagQuota);
      cat = 3;
    }

    // Micro jitter for organic high-res laser particle density
    const jitter = 0.004;
    const jx = (Math.sin(i * 13.7 + 2.1) - 0.5) * jitter;
    const jy = (Math.cos(i * 17.3 + 4.9) - 0.5) * jitter;

    targets[i * 3] = pt.x + jx;
    targets[i * 3 + 1] = pt.y + jy;
    targets[i * 3 + 2] = pt.z;
    categories[i] = cat;
  }

  return { targets, categories };
}

/** Hero targets plus how each particle should look once it has landed. */
export type LandingTargets = HeroTargetsResult & {
  /** Settled sprite diameter in CSS pixels. */
  sizes: Float32Array;
  /** 0 = silver-violet, 1 = gold. */
  tints: Float32Array;
};

export type HeroView = { width: number; height: number; fov: number; cameraY: number; cameraZ: number; lookY: number };

type InkWord = { text: string; x: number; y: number; font: string; spacing: string };

/** Every word inside `root`, with the exact position and font the browser laid it out with. */
function collectWords(root: Element): InkWord[] {
  const words: InkWord[] = [];
  const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
  const range = document.createRange();
  const ruler = document.createElement("canvas").getContext("2d");
  if (!ruler) return words;
  for (let node = walker.nextNode(); node; node = walker.nextNode()) {
    const parent = node.parentElement;
    if (!parent) continue;
    const style = getComputedStyle(parent);
    const font = `${style.fontStyle} ${style.fontWeight} ${style.fontSize} ${style.fontFamily}`;
    ruler.font = font;
    const metrics = ruler.measureText("H");
    const source = node.textContent ?? "";
    for (const match of source.matchAll(/\S+/g)) {
      range.setStart(node, match.index);
      range.setEnd(node, match.index + match[0].length);
      const box = range.getBoundingClientRect();
      if (box.width === 0) continue;
      const content = metrics.fontBoundingBoxAscent + metrics.fontBoundingBoxDescent;
      words.push({
        text: style.textTransform === "uppercase" ? match[0].toUpperCase() : match[0],
        x: box.left,
        y: box.top + (box.height - content) / 2 + metrics.fontBoundingBoxAscent,
        font,
        spacing: style.letterSpacing === "normal" ? "0px" : style.letterSpacing,
      });
    }
  }
  return words;
}

type Ink = { x: number; y: number };

/** Reduces drawn text to at most `quota` points, evenly spread over the strokes. */
function inkPoints(ctx: CanvasRenderingContext2D, words: InkWord[], width: number, height: number, quota: number) {
  ctx.clearRect(0, 0, width, height);
  ctx.fillStyle = "#fff";
  ctx.textBaseline = "alphabetic";
  for (const word of words) {
    ctx.font = word.font;
    if ("letterSpacing" in ctx) ctx.letterSpacing = word.spacing;
    ctx.fillText(word.text, word.x, word.y);
  }
  const { data } = ctx.getImageData(0, 0, width, height);
  const ink: Ink[] = [];
  for (let y = 0; y < height; y += 1) {
    for (let x = 0; x < width; x += 1) if (data[(y * width + x) * 4 + 3] > 110) ink.push({ x: x + 0.5, y: y + 0.5 });
  }
  if (ink.length === 0) return { points: ink, spacing: 1 };

  // One point per cell, placed at the centre of the ink in that cell, so points sit on the strokes.
  for (let spacing = Math.max(Math.sqrt(ink.length / quota), 1); ; spacing *= 1.06) {
    const cells = new Map<number, { x: number; y: number; n: number }>();
    for (const { x, y } of ink) {
      const key = Math.floor(y / spacing) * 10000 + Math.floor(x / spacing);
      const cell = cells.get(key);
      if (cell) {
        cell.x += x;
        cell.y += y;
        cell.n += 1;
      } else cells.set(key, { x, y, n: 1 });
    }
    if (cells.size <= quota) return { points: [...cells.values()].map((cell) => ({ x: cell.x / cell.n, y: cell.y / cell.n })), spacing };
  }
}

/**
 * Reads where the page's own hero heading sits (it is laid out, invisibly, behind the intro) and returns
 * world positions that project exactly onto it for the intro's final camera. Read-only; returns null if the
 * heading cannot be found, in which case the built-in lettering is used.
 */
export function sampleHeroFromPage(count: number, view: HeroView): LandingTargets | null {
  const heading = document.querySelector("#top h1");
  const block = heading?.parentElement;
  if (!heading || !block) return null;
  const { width, height } = view;
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext("2d", { willReadFrequently: true });
  if (!ctx) return null;

  const lines = [...block.children].slice(0, 3).map(collectWords);
  const [nameWords, roleWords = [], quoteWords = []] = lines;
  if (nameWords.length === 0) return null;
  const quotas = [Math.floor(count * 0.56), Math.floor(count * 0.24), 0];
  quotas[2] = count - quotas[0] - quotas[1];

  const targets = new Float32Array(count * 3);
  const categories = new Uint8Array(count);
  const sizes = new Float32Array(count);
  const tints = new Float32Array(count);

  // Camera basis for a camera at (0, cameraY, cameraZ) looking at (0, lookY, 0).
  const distance = Math.hypot(view.cameraY - view.lookY, view.cameraZ);
  const sin = (view.cameraY - view.lookY) / distance;
  const cos = view.cameraZ / distance;
  const unit = (2 * distance * Math.tan((view.fov * Math.PI) / 360)) / height; // world units per pixel on the target plane

  const goldWord = nameWords[nameWords.length - 1];
  const goldRight = Math.max(...nameWords.map((word) => word.x), goldWord.x) + 1;
  let cursor = 0;
  [nameWords, roleWords, quoteWords].forEach((words, category) => {
    const quota = quotas[category];
    const { points, spacing } = inkPoints(ctx, words, width, height, quota);
    let left = Infinity;
    let right = goldRight;
    if (category === 0) {
      for (const point of points) {
        if (point.y < goldWord.y - (goldWord.y - nameWords[0].y) * 0.86) continue;
        left = Math.min(left, point.x);
        right = Math.max(right, point.x);
      }
    }
    for (let index = 0; index < quota; index += 1, cursor += 1) {
      const point = points.length > 0 ? points[Math.floor((index * points.length) / quota) % points.length] : { x: width / 2, y: height / 2 };
      const px = (point.x - width / 2) * unit;
      const py = (height / 2 - point.y) * unit;
      // The target plane faces the camera and passes through the point it looks at.
      targets[cursor * 3] = px;
      targets[cursor * 3 + 1] = view.lookY + py * cos;
      targets[cursor * 3 + 2] = -py * sin;
      categories[cursor] = category;
      sizes[cursor] = category === 0 ? spacing * 2.25 : Math.max(spacing * 1.6, 1.4);
      const onGoldLine = category === 0 && nameWords.length > 1 && point.y > goldWord.y - (goldWord.y - nameWords[0].y) * 0.86;
      tints[cursor] = onGoldLine ? Math.min(Math.max((point.x - left) / Math.max(right - left, 1), 0), 1) : 0;
    }
  });
  return { targets, categories, sizes, tints };
}

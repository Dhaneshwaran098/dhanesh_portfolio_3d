import type { NovaState } from "./NovaCore";

/**
 * Draws every NOVA sphere on the page from one WebGL context: each frame is rendered once per visible sphere and copied
 * to that sphere's own canvas. A hand-written shader on a single quad, so it does not need the intro's 3D library.
 */

/** The glow needs room around the glass, so each canvas is this much wider than its sphere. */
export const SPHERE_MARGIN = 1.5;

/** How a state looks. Every value eases towards its target, so states melt into each other. */
type Look = {
  /** Speed of the currents inside the glass */
  flow: number;
  /** Speed at which the particles and ribbons turn */
  spin: number;
  /** Overall brightness */
  light: number;
  /** Share of champagne gold */
  gold: number;
  /** Turning bands of light, 0..1 */
  bands: number;
  /** Rings drawn in from the rim, 0..1 */
  rings: number;
  /** How far the outline departs from a perfect sphere */
  wobble: number;
  /** Size, and how much and how fast it swells */
  size: number;
  swell: number;
  tempo: number;
  /** Colour strength: low is calm and grey */
  colour: number;
};

const LOOKS: Record<NovaState, Look> = {
  idle: { flow: 0.2, spin: 0.16, light: 0.92, gold: 0.3, bands: 0, rings: 0, wobble: 0.012, size: 0.97, swell: 0.014, tempo: 1.3, colour: 1 },
  listening: { flow: 0.5, spin: 0.3, light: 1.08, gold: 0.62, bands: 0, rings: 1, wobble: 0.03, size: 1.02, swell: 0.03, tempo: 2.6, colour: 1 },
  thinking: { flow: 1.15, spin: 1.5, light: 1.06, gold: 0.36, bands: 1, rings: 0, wobble: 0.018, size: 0.94, swell: 0.012, tempo: 3.4, colour: 1 },
  responding: { flow: 0.5, spin: 0.4, light: 1.22, gold: 0.42, bands: 0.2, rings: 0, wobble: 0.02, size: 1.02, swell: 0.016, tempo: 2, colour: 1 },
  speaking: { flow: 0.75, spin: 0.35, light: 1.16, gold: 0.34, bands: 0, rings: 0, wobble: 0.042, size: 1, swell: 0.045, tempo: 4.2, colour: 1 },
  error: { flow: 0.07, spin: 0.05, light: 0.6, gold: 0.5, bands: 0, rings: 0, wobble: 0.006, size: 0.95, swell: 0.006, tempo: 0.8, colour: 0.35 },
};
const LOOK_KEYS = Object.keys(LOOKS.idle) as (keyof Look)[];

const VERTEX = "attribute vec2 a;varying vec2 v;void main(){v=a;gl_Position=vec4(a,0.,1.);}";

const FRAGMENT = `precision highp float;
varying vec2 v;
uniform vec4 uMotion; // current, turn, seconds, size
uniform vec4 uLight;  // light, gold, colour, wobble
uniform vec2 uExtra;  // bands, rings

const vec3 DEEP = vec3(.075, .02, .19);
const vec3 VIOLET = vec3(.42, .20, .95);
const vec3 LAVENDER = vec3(.78, .70, 1.);
const vec3 GOLD = vec3(1., .76, .43);

float hash(vec3 p) { p = fract(p * .3183099 + .1); p *= 17.; return fract(p.x * p.y * p.z * (p.x + p.y + p.z)); }
float noise(vec3 x) {
  vec3 i = floor(x), f = fract(x);
  f = f * f * (3. - 2. * f);
  return mix(mix(mix(hash(i), hash(i + vec3(1, 0, 0)), f.x), mix(hash(i + vec3(0, 1, 0)), hash(i + vec3(1, 1, 0)), f.x), f.y),
             mix(mix(hash(i + vec3(0, 0, 1)), hash(i + vec3(1, 0, 1)), f.x), mix(hash(i + vec3(0, 1, 1)), hash(i + vec3(1, 1, 1)), f.x), f.y), f.z);
}
mat2 turn(float a) { float c = cos(a), s = sin(a); return mat2(c, -s, s, c); }

// Light turning a corner in the glass: an arc at one distance from the centre, fading out at both ends
float arc(vec2 q, float bearing, float at, float width, float towards, float spread) {
  float off = abs(mod(bearing - towards + 3.1416, 6.2832) - 3.1416);
  float across = (length(q) - at) / width;
  return exp(-across * across) * pow(max(1. - off / spread, 0.), 1.4);
}

// A bundle of light strands wound around the sphere, spreading apart and drawing together again as it goes
vec2 ribbon(vec3 s, float time, float phase) {
  float along = atan(s.z, s.x), lines = 0., low = 9., high = -9.;
  for (int i = 0; i < 5; i++) {
    float k = float(i) * .21;
    float y = .4 * sin(along + time * .8 + phase + k * .5) + .2 * sin(along * 2. - time * 1.1 + phase * 2. + k * 1.3);
    float away = s.y - y;
    lines += exp(-away * away * 2600.) * (1. - k * .6);
    low = min(low, y); high = max(high, y);
  }
  float veil = smoothstep(low - .16, low + .04, s.y) * smoothstep(high + .16, high - .04, s.y);
  return vec2(lines, veil) * (.45 + .55 * sin(along - time * .6 + phase));
}

void main() {
  float light = uLight.x, gold = uLight.y;
  vec2 p = v * ${SPHERE_MARGIN.toFixed(2)};
  float dist = length(p), time = uMotion.z;
  vec2 around = p / max(dist, .001);
  // Two and three slow lobes sliding past each other: liquid, never angular
  float bearing = atan(p.y, p.x), sway = uMotion.x * 2.2;
  float radius = .96 * uMotion.w * (1. + uLight.w * (.6 * sin(bearing * 2. + sway) + .4 * sin(bearing * 3. - sway * 1.3 + 1.)));
  vec2 q = p / radius;
  float d2 = dot(q, q);
  float edge = 3. / max(1., float(${SPHERE_MARGIN.toFixed(2)}) * 120.);
  float inside = smoothstep(1. + edge, 1. - edge, sqrt(d2));

  // Atmosphere around the glass, warmer towards the lower right
  float out_ = max(dist - radius, 0.);
  float fade = smoothstep(${SPHERE_MARGIN.toFixed(2)}, 1.02, dist);
  vec3 haloTint = mix(VIOLET, GOLD, clamp(.12 + .5 * gold * dot(around, vec2(.7, -.7)), 0., .5));
  vec3 halo = haloTint * (exp(-out_ * 7.) * .34 + exp(-out_ * 22.) * .22) * light * fade * (1. - inside);

  vec3 colour = vec3(0.);
  float alpha = 0.;
  if (inside > 0.) {
    float z = sqrt(max(1. - d2, 0.));
    vec3 n = vec3(q, z);
    // A slow swell in the surface bends what is seen through it
    vec3 ripple = vec3(noise(n * 1.5 + vec3(0., 0., uMotion.x)), noise(n * 1.5 + vec3(5., 2., uMotion.x)), .5) - .5;
    float rim = pow(1. - z, 2.4);

    // Walk through the inside, front to back. The start is staggered between pixels, which blends the steps together.
    vec3 ray = normalize(vec3(-n.xy * .38 - ripple.xy * .5, -1.));
    float stepSize = 2. * z / 14.;
    float stagger = fract(52.98 * fract(dot(gl_FragCoord.xy, vec2(.0671, .00584))));
    vec3 at = n * .985 + ray * stepSize * (stagger - .5) * .45, sum = vec3(0.);
    float through = 1.;
    for (int i = 0; i < 14; i++) {
      at += ray * stepSize;
      vec3 s = at;
      s.xz *= turn(uMotion.y * .7);
      s.xy *= turn(.5 + uMotion.y * .16);
      float r2 = dot(at, at);
      float body = smoothstep(1., .5, r2);
      // Currents folded over themselves: broad veils of light with dark glass between them
      vec3 w = s * 1.05 + vec3(0., uMotion.x * .5, uMotion.x * .28);
      float bend = noise(w);
      float fold = noise(w * 1.3 + vec3(bend * 2.6, bend * 1.7, uMotion.x * .3));
      float veil = pow(1. - abs(fold * 2. - 1.), 8.) * body;
      float thread = pow(1. - abs(bend * 2. - 1.), 9.) * body;
      float band = pow(.5 + .5 * sin(atan(s.z, s.x) * 2. + s.y * 4.2 - uMotion.y * 2.4), 6.) * smoothstep(.1, .5, r2) * smoothstep(1., .65, r2);
      vec3 glow = mix(VIOLET, LAVENDER, veil * .8) * veil * 1.7;
      glow += GOLD * thread * veil * (.5 + 3.2 * gold);
      glow += mix(LAVENDER, GOLD, .3) * band * uExtra.x * .85;
      glow += mix(VIOLET, LAVENDER, .3) * exp(-r2 * 11.) * .7;
      sum += glow * through * stepSize;
      through *= exp(-stepSize * (.3 + veil * 1.5));
    }

    colour = DEEP * (.2 + .45 * z) + sum;

    // Two ribbons cross on the near side of the glass and return, dimmer, behind the core
    for (int i = 0; i < 2; i++) {
      float side = float(i) * 2. - 1.;
      vec3 shell = vec3(q * .97 + ripple.xy * .1, side * z);
      vec3 one = shell, two = shell;
      one.xz *= turn(uMotion.y * .8); one.xy *= turn(.5);
      two.xz *= turn(-uMotion.y * .6); two.xy *= turn(-.75);
      vec2 a = max(ribbon(one, uMotion.x, .4), 0.), b = max(ribbon(two, uMotion.x * .9, 2.9), 0.);
      float strength = mix(.3, 1., float(i)) * smoothstep(0., .5, z);
      colour += LAVENDER * (a.x * .5 + a.y * .17) * strength;
      colour += mix(LAVENDER, GOLD, .35 + .65 * gold) * (b.x * .34 + b.y * .1) * strength;
    }

    // Motes drifting on tilted orbits; the ones behind the core are dimmer
    for (int i = 0; i < 9; i++) {
      float k = float(i), h = hash(vec3(k, 3.1, 7.7)), g = hash(vec3(k, 9.2, 1.3));
      float angle = uMotion.y * (.55 + h) + h * 6.283;
      vec3 m = vec3(cos(angle), 0., sin(angle)) * (.36 + .46 * g);
      m.yz *= turn(h * 3.1);
      m.xy *= turn(g * 6.283);
      vec2 e = q - m.xy;
      colour += mix(LAVENDER, GOLD, step(.62, g)) * exp(-dot(e, e) * (1500. + 3500. * h)) * (.5 + .5 * m.z);
    }

    // While listening, rings travel inwards from the rim
    float ring = pow(.5 + .5 * sin(sqrt(d2) * 15. + time * 3.2), 10.) * smoothstep(.25, .95, d2);
    colour += mix(LAVENDER, GOLD, .7) * ring * uExtra.y * .3;

    // Studio reflections and the lit rim
    colour += vec3(.97, .94, 1.) * (arc(q, bearing, .83, .042, 2.25, .75) * .8 + arc(q, bearing, .7, .1, 2.2, .6) * .16);
    colour += GOLD * arc(q, bearing, .85, .03, -.72, .85) * (.25 + .75 * gold);
    // A broad sheen across the top, as from an overhead panel
    colour += LAVENDER * smoothstep(.3, 1., n.y + ripple.y * .3) * z * .16;
    vec3 rimTint = mix(mix(VIOLET, LAVENDER, .45), GOLD, smoothstep(.1, 1., dot(around, vec2(.72, -.69))) * (.35 + gold));
    colour += rimTint * rim * 1.05;
    // The glass darkens just inside the rim, which is what gives it thickness
    colour *= 1. - .42 * smoothstep(.55, .86, d2) * smoothstep(1., .88, d2);

    colour *= light;
    colour = mix(vec3(dot(colour, vec3(.3, .55, .15))) * vec3(1., .94, .98), colour, uLight.z);
    colour = 1. - exp(-colour * 1.35);
    alpha = inside * mix(.9, .97, rim);
  }
  halo = mix(vec3(dot(halo, vec3(.33))), halo, uLight.z);
  gl_FragColor = vec4(colour * inside + halo, max(alpha, max(halo.r, max(halo.g, halo.b))));
}`;

type Sphere = {
  canvas: HTMLCanvasElement;
  context: CanvasRenderingContext2D;
  state: NovaState;
  look: Look;
  /** Running totals, so a change of speed never makes the picture jump */
  current: number;
  turned: number;
  beat: number;
  onScreen: boolean;
  drawn: boolean;
  onDraw: (drawn: boolean) => void;
  observer: IntersectionObserver;
};

const LARGEST = 384;
const spheres = new Set<Sphere>();
let source: HTMLCanvasElement | null = null;
let gl: WebGLRenderingContext | null = null;
let uniforms: Record<"motion" | "light" | "extra", WebGLUniformLocation | null>;
let unavailable = false;
let frame = 0;
let waiting: ReturnType<typeof setTimeout> | undefined;
let lastTime = 0;
let lastDraw = 0;
let startedAt = 0;
/** Lowered when the device cannot keep up */
let detail = 1;
let late = 0;

const reducedMotion = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;
/** The 3D intro has the graphics chip to itself; the CSS sphere stands in until it is over. */
const introPlaying = () => document.querySelector(".hologram-experience") !== null;

function giveUp() {
  unavailable = true;
  gl = null;
  source = null;
  stop();
  for (const sphere of spheres) {
    sphere.drawn = false;
    sphere.onDraw(false);
  }
}

function build(): boolean {
  if (gl) return true;
  if (unavailable) return false;
  source = document.createElement("canvas");
  source.width = source.height = LARGEST;
  // A browser that would draw this in software is better off with the CSS sphere
  gl = source.getContext("webgl", { antialias: false, depth: false, powerPreference: "low-power", failIfMajorPerformanceCaveat: true });
  const program = gl?.createProgram();
  if (!gl || !program) {
    giveUp();
    return false;
  }
  for (const [type, code] of [[gl.VERTEX_SHADER, VERTEX], [gl.FRAGMENT_SHADER, FRAGMENT]] as const) {
    const shader = gl.createShader(type);
    if (!shader) continue;
    gl.shaderSource(shader, code);
    gl.compileShader(shader);
    gl.attachShader(program, shader);
  }
  gl.bindAttribLocation(program, 0, "a");
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
    if (!gl.isContextLost()) console.warn("[NOVA] Sphere shader unavailable:", gl.getProgramInfoLog(program));
    giveUp();
    return false;
  }
  gl.useProgram(program);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  gl.enableVertexAttribArray(0);
  gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
  uniforms = {
    motion: gl.getUniformLocation(program, "uMotion"),
    light: gl.getUniformLocation(program, "uLight"),
    extra: gl.getUniformLocation(program, "uExtra"),
  };
  source.addEventListener("webglcontextlost", giveUp);
  return true;
}

function draw(sphere: Sphere, seconds: number, dt: number, still: boolean) {
  if (!gl || !source) return;
  const target = LOOKS[sphere.state];
  const { look } = sphere;
  const ease = still ? 1 : 1 - Math.exp(-dt * 4.5);
  for (const key of LOOK_KEYS) look[key] += (target[key] - look[key]) * ease;
  if (!still) {
    sphere.current += dt * look.flow;
    sphere.turned += dt * look.spin;
    sphere.beat += dt * look.tempo;
  }

  // Three unrelated rhythms, so the swelling never settles into a loop
  const { beat } = sphere;
  const swell = still ? 0 : Math.sin(beat) * 0.55 + Math.sin(beat * 1.73 + 1) * 0.3 + Math.sin(beat * 0.61 + 2) * 0.35;

  // Measured on screen, so a sphere that is scaled down is also drawn smaller
  const width = sphere.canvas.getBoundingClientRect().width * Math.min(window.devicePixelRatio, 2) * detail;
  const size = Math.min(LARGEST, Math.max(48, Math.ceil(width / 32) * 32));
  if (sphere.canvas.width !== size) sphere.canvas.width = sphere.canvas.height = size;

  gl.viewport(0, 0, size, size);
  gl.uniform4f(uniforms.motion, sphere.current, sphere.turned, seconds, look.size * (1 + swell * look.swell));
  gl.uniform4f(uniforms.light, look.light * (1 + swell * look.swell * 2.5), look.gold, look.colour, look.wobble);
  gl.uniform2f(uniforms.extra, look.bands, look.rings);
  gl.drawArrays(gl.TRIANGLES, 0, 3);
  sphere.context.globalCompositeOperation = "copy";
  sphere.context.drawImage(source, 0, LARGEST - size, size, size, 0, 0, size, size);
  if (!sphere.drawn) {
    sphere.drawn = true;
    sphere.onDraw(true);
  }
}

function stop() {
  cancelAnimationFrame(frame);
  clearTimeout(waiting);
  frame = 0;
  waiting = undefined;
}

function tick(now: number) {
  frame = 0;
  const visible = [...spheres].filter((sphere) => sphere.onScreen);
  if (!visible.length || document.hidden || !build()) return;

  const still = reducedMotion();
  // At rest it moves slowly enough for half the frames
  const calm = visible.every((sphere) => sphere.state === "idle" || sphere.state === "error");
  if (still || !calm || now - lastDraw > 30) {
    const gap = now - lastTime;
    lastTime = now;
    lastDraw = now;
    const dt = Math.min(gap / 1000, 0.05);
    for (const sphere of visible) draw(sphere, (now - startedAt) / 1000, dt, still);
    // Several slow frames in a row, not one hitch: draw fewer pixels
    late = gap > (calm ? 50 : 30) && gap < 400 ? late + 1 : Math.max(0, late - 1);
    if (late > 20 && detail > 0.5) {
      detail -= 0.25;
      late = 0;
    }
  }
  // With reduced motion each state is a single still picture
  if (!still) frame = requestAnimationFrame(tick);
}

/** Starts drawing if anything is visible. Safe to call at any time. */
function wake() {
  if (frame || waiting || unavailable || document.hidden) return;
  if (![...spheres].some((sphere) => sphere.onScreen)) return;
  if (introPlaying()) {
    waiting = setTimeout(() => {
      waiting = undefined;
      wake();
    }, 400);
    return;
  }
  lastTime = performance.now();
  startedAt ||= lastTime;
  frame = requestAnimationFrame(tick);
}

/** Draws a sphere on this canvas until detached. `onDraw(false)` means the CSS sphere should show instead. */
export function attachSphere(canvas: HTMLCanvasElement, state: NovaState, onDraw: (drawn: boolean) => void) {
  const context = canvas.getContext("2d");
  if (!context || unavailable) return { setState: () => {}, detach: () => {} };

  const sphere: Sphere = {
    canvas,
    context,
    state,
    look: { ...LOOKS[state] },
    current: 3,
    turned: 0.6,
    beat: 0,
    onScreen: false,
    drawn: false,
    onDraw,
    observer: new IntersectionObserver(([entry]) => {
      sphere.onScreen = entry.isIntersecting;
      wake();
    }),
  };
  if (!spheres.size) document.addEventListener("visibilitychange", wake);
  spheres.add(sphere);
  sphere.observer.observe(canvas);

  return {
    setState(next: NovaState) {
      sphere.state = next;
      wake();
    },
    detach() {
      sphere.observer.disconnect();
      spheres.delete(sphere);
      if (spheres.size) return;
      document.removeEventListener("visibilitychange", wake);
      stop();
    },
  };
}

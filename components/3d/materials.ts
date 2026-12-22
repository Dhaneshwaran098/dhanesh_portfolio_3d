import { Color, DoubleSide, MeshBasicMaterial, MeshStandardMaterial } from "three";
import type { WebGLProgramParametersWithUniforms } from "three";

/**
 * HDR emissive colours. Multiplying past 1.0 lets the bloom pass pick out only the
 * parts that are meant to glow, while everything else stays below the threshold.
 */
export const hdr = (hex: string, intensity: number) => new Color(hex).multiplyScalar(intensity);

export const HOT_VIOLET = hdr("#9d5cf0", 1.6);
export const HOT_MAGENTA = hdr("#b478f2", 1.45);
export const HOT_BLUE = hdr("#7c6cff", 1.7);
export const HOT_WHITE = hdr("#faf5ff", 2.2);
export const DIM_VIOLET = hdr("#7c4be0", 0.7);
/** Light seen through or off gold. Kept near the bloom threshold: gold should read as metal, not neon. */
export const HOT_GOLD = hdr("#ffdcae", 1.2);

/**
 * Black chrome for the structure, champagne gold only for the precision parts. The chrome is a dark mirror: neutral,
 * smooth and reflective enough to show the studio in it. Its colour comes from what it reflects.
 */
export const METAL = {
  body: { color: "#4c4b51", metalness: 1, roughness: 0.17 },
  ring: { color: "#66646c", metalness: 1, roughness: 0.18 },
  light: { color: "#96939c", metalness: 1, roughness: 0.2 },
  gold: { color: "#d6b684", metalness: 1, roughness: 0.27 },
  champagne: { color: "#e6d8bf", metalness: 1, roughness: 0.22 },
} as const;

export type Finish = keyof typeof METAL;

/** Direction of the brushing: turned about local Z, turned about local Y, drawn horizontally, or drawn along the panel frame. */
export type Grain = "turnedZ" | "turnedY" | "drawn" | "frame";

const GRAIN_COORD: Record<Grain, string> = {
  turnedZ: "length(vObj.xy)",
  turnedY: "length(vObj.xz) + vObj.y",
  drawn: "vObj.y * 1.7",
  frame: "(abs(vObj.x) > 2.8 ? vObj.x : vObj.y)",
};

type MetalOptions = {
  grain?: Grain;
  envMapIntensity?: number;
  /** Shared panel state. Builds and erodes the metal along a glowing gold edge. */
  erosion?: ErosionUniforms;
  /** Graduation marks engraved into a ring face, like the scale on a lens barrel. */
  ticks?: { inner: number; outer: number; count: number };
};

/** One pair of uniforms drives every part of the panel, so glass, artwork and frame build and break up as one object. */
export type ErosionUniforms = { uDissolve: { value: number }; uReveal: { value: number } };

/**
 * The panel is printed, and later taken apart, by the beam: both start where the light enters (bottom centre)
 * and spread outward. `erosionOrder` in ParticleField uses the same ordering to release its particles.
 */
export const EROSION_GLSL = /* glsl */ `
  uniform float uDissolve;
  uniform float uReveal;
  float eHash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
  /** Distance inside the surviving material; negative means gone. */
  float erosionLeft(vec2 p) {
    float sweep = length(vec2(p.x, p.y + 1.45) / 2.9) / 1.42;
    float order = sweep * 0.62 + (eHash(floor(p * 52.0)) * 0.6 + eHash(floor(p * 13.0)) * 0.4) * 0.38;
    return min(order - uDissolve * 1.04, uReveal * 1.06 - order);
  }
  float erosionEdge(float left) { return (1.0 - smoothstep(0.0, 0.05, left)) * step(0.001, max(uDissolve, 1.0 - uReveal)); }
`;

/** Lets a plain (unlit) material take part in the panel's build-up and break-up. */
export function erodeBasic(uniforms: ErosionUniforms) {
  return (shader: WebGLProgramParametersWithUniforms) => {
    shader.uniforms.uDissolve = uniforms.uDissolve;
    shader.uniforms.uReveal = uniforms.uReveal;
    shader.vertexShader = shader.vertexShader
      .replace("#include <common>", "#include <common>\nvarying vec2 vPanel;")
      .replace("#include <begin_vertex>", "#include <begin_vertex>\nvPanel = position.xy;");
    shader.fragmentShader = shader.fragmentShader
      .replace("#include <common>", `#include <common>\nvarying vec2 vPanel;\n${EROSION_GLSL}`)
      .replace("#include <map_fragment>", "#include <map_fragment>\nif (erosionLeft(vPanel) < 0.0) discard;");
  };
}

/** Projector light sources. They share one power value and ignite in order of `delay` (0..1). */
export function makeEmitter(color: Color, delay: number) {
  const material = new MeshBasicMaterial({ color: "#000000", toneMapped: false });
  material.userData.emitter = { base: color.clone(), delay };
  return material;
}

const glsl = (value: number) => value.toFixed(4);
const tickGlsl = ({ inner, outer, count }: { inner: number; outer: number; count: number }) => /* glsl */ `
        float tTurn = atan(vObj.y, vObj.x) / 6.2831853 * ${glsl(count)};
        float tSoft = clamp(fwidth(tTurn), 0.001, 0.4);
        float tMark = 1.0 - smoothstep(0.07, 0.07 + tSoft, abs(fract(tTurn + 0.5) - 0.5));
        float tMajor = step(abs(fract(tTurn / 6.0 + 0.5) - 0.5), 0.09);
        float tR = length(vObj.xy);
        float tInner = mix(mix(${glsl(inner)}, ${glsl(outer)}, 0.45), ${glsl(inner)}, tMajor);
        tMark *= step(tInner, tR) * step(tR, ${glsl(outer)}) * (1.0 - smoothstep(0.12, 0.36, tSoft));
        diffuseColor.rgb *= 1.0 - tMark * 0.82;
        roughnessFactor = min(roughnessFactor + tMark * 0.3, 1.0);`;

/**
 * Brushed metal: a standard PBR metal whose roughness varies in fine machining lines, so highlights
 * stretch and break up as the part turns. The grain fades out where it would be finer than a pixel.
 */
export function makeMetal(finish: Finish, { grain = "turnedZ", envMapIntensity = 1.35, erosion, ticks }: MetalOptions = {}) {
  const material = new MeshStandardMaterial({ ...METAL[finish], envMapIntensity, side: DoubleSide });
  material.onBeforeCompile = (shader) => {
    if (erosion) {
      shader.uniforms.uDissolve = erosion.uDissolve;
      shader.uniforms.uReveal = erosion.uReveal;
    }
    shader.vertexShader = shader.vertexShader
      .replace("#include <common>", "#include <common>\nvarying vec3 vObj;")
      .replace("#include <begin_vertex>", "#include <begin_vertex>\nvObj = position;");
    shader.fragmentShader = shader.fragmentShader
      .replace(
        "#include <common>",
        /* glsl */ `#include <common>
        varying vec3 vObj;
        ${erosion ? EROSION_GLSL : ""}
        float mHash(float n) { return fract(sin(n * 127.1) * 43758.5453); }
        float mNoise(float x) { float i = floor(x); return mix(mHash(i), mHash(i + 1.0), smoothstep(0.0, 1.0, fract(x))); }
`,
      )
      .replace(
        "#include <roughnessmap_fragment>",
        /* glsl */ `#include <roughnessmap_fragment>
        float mCoord = ${GRAIN_COORD[grain]};
        float mFine = mNoise(mCoord * 140.0) - 0.5;
        float mBroad = mNoise(mCoord * 38.0) - 0.5;
        mFine *= 1.0 - smoothstep(0.35, 1.1, fwidth(mCoord * 140.0));
        mBroad *= 1.0 - smoothstep(0.35, 1.1, fwidth(mCoord * 38.0));
        roughnessFactor = clamp(roughnessFactor + mFine * 0.15 + mBroad * 0.08, 0.08, 1.0);
        diffuseColor.rgb *= 1.0 + mFine * 0.16;
        ${ticks ? tickGlsl(ticks) : ""}`,
      )
      .replace(
        "#include <opaque_fragment>",
        /* glsl */ `// Cap highlights by their brightest channel: glints stay gold and only just reach the bloom pass.
        float mPeak = max(outgoingLight.r, max(outgoingLight.g, outgoingLight.b));
        outgoingLight *= min(1.0, 1.5 / max(mPeak, 0.001));
        #include <opaque_fragment>`,
      );
    if (erosion) {
      shader.fragmentShader = shader.fragmentShader.replace(
        "#include <emissivemap_fragment>",
        /* glsl */ `#include <emissivemap_fragment>
        float mLeft = erosionLeft(vObj.xy);
        if (mLeft < 0.0) discard;
        totalEmissiveRadiance += vec3(1.7, 1.02, 0.46) * erosionEdge(mLeft);`,
      );
    }
  };
  material.customProgramCacheKey = () => `metal-${grain}-${erosion ? "erode" : "solid"}-${ticks ? Object.values(ticks).join("_") : ""}`;
  return material;
}

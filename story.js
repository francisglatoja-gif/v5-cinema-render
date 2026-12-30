// =========================================================================
// V5 CINEMA ENGINE SHOWCASE — OUR ORIGINAL CAST (KIKO, TITA NORMA, LOLO ENTITY)
// 9 Cinematic Shots showcasing:
//   - Real Depth-of-Field lens blur + ink outline pass
//   - 24-Hour real-sun lighting (Morning -> Afternoon -> Golden Sunset -> Dusk -> Horror Night -> Storm)
//   - Hand-painted 3D Pinoy Barrio world (bahay, sari-sari, jeepney, mango/palm trees, 360° horizon)
//   - 3D Articulated Skeleton + 2-Bone IK + Scene-Lit Clothing & Faces
// =========================================================================
import * as LT from './lighting.js';
import { M, clamp, lerp, lerp3 } from './motion.js';

export const FPS = 30;
export const GROUND_Y = 0;
export const SEG = 10; // 10 frames per shot -> 90 frames total (sample mid-frame of each shot)
export const SHOTS = [
  { id: 'morning_walk', label: '1. Morning Barrio (Kiko Walking)',     a: 0,  b: 9,  light: 'morning' },
  { id: 'kiko_closeup', label: '2. Kiko Close-Up (DoF Lens Blur)',     a: 10, b: 19, light: 'day' },
  { id: 'norma_warn',   label: '3. Kiko & Tita Norma (Afternoon)',     a: 20, b: 29, light: 'afternoon' },
  { id: 'golden_puso',  label: '4. Golden Sunset (Kwentong Puso)',     a: 30, b: 39, light: 'sunset' },
  { id: 'dusk_jeep',    label: '5. Dusk Streetlights & Jeepney',       a: 40, b: 49, light: 'dusk' },
  { id: 'night_horror', label: '6. Pitch-Dark Night (Kiko Alone)',     a: 50, b: 59, light: 'night' },
  { id: 'night_norma',  label: '7. Night Warning (Tita Norma)',        a: 60, b: 69, light: 'night' },
  { id: 'night_entity', label: '8. Horror Climax (Lolo Entity + Kiko)',a: 70, b: 79, light: 'night' },
  { id: 'storm_run',    label: '9. Tropical Storm (Kiko Sprinting)',   a: 80, b: 89, light: 'storm' },
];
export const TOTAL = 90;
export const shotAt = (f) => SHOTS.find((s) => f >= s.a && f <= s.b) || SHOTS[SHOTS.length - 1];

export const lightFor = (S) => LT.PRESETS[S.light] || LT.PRESETS.day;

export const dofAt = (f) => {
  const id = shotAt(f).id;
  if (id === 'kiko_closeup' || id === 'night_entity') return { focus: 3.2, cinf: 5.5 };
  if (id === 'norma_warn' || id === 'night_norma' || id === 'golden_puso') return { focus: 4.8, cinf: 3.8 };
  return { focus: 9.0, cinf: 1.8 };
};

export const PROPS = {};

export const camAt = (f) => {
  const S = shotAt(f), u = M.smooth(clamp((f - S.a) / (SEG - 1), 0, 1));
  switch (S.id) {
    case 'morning_walk':
      return { pos: lerp3([-1.8, 2.1, 7.8], [0.4, 2.0, 6.8], u), look: [0.0, 1.45, -2.2], fov: 44, roll: 0, shadowAt: [0, 0, -2] };
    case 'kiko_closeup':
      return { pos: [0.2, 1.55, 0.85], look: [0.0, 1.42, -2.2], fov: 34, roll: 0, shadowAt: [0, 0, -2] };
    case 'norma_warn':
      return { pos: [-0.2, 1.65, 2.1], look: [-0.1, 1.38, -2.5], fov: 38, roll: 0, shadowAt: [0, 0, -2.5] };
    case 'golden_puso':
      return { pos: [1.6, 1.85, 2.4], look: [-1.1, 1.25, -3.1], fov: 40, roll: 0, shadowAt: [-1, 0, -3] };
    case 'dusk_jeep':
      return { pos: [-1.5, 2.05, 8.2], look: [0.4, 1.4, -1.0], fov: 44, roll: 0, shadowAt: [0, 0, -1] };
    case 'night_horror':
      return { pos: [-2.4, 1.75, 2.2], look: [-2.6, 1.45, -2.8], fov: 40, roll: 0, shadowAt: [-2.6, 0, -2.8] };
    case 'night_norma':
      return { pos: [0.1, 1.58, 1.55], look: [-0.1, 1.42, -2.4], fov: 36, roll: 0, shadowAt: [0, 0, -2.4] };
    case 'night_entity':
      return { pos: [0.15, 1.60, 1.05], look: [0.0, 1.45, -2.2], fov: 34, roll: -1.8, shadowAt: [0, 0, -2.2] };
    case 'storm_run':
      return { pos: [-4.6, 2.15, 7.2], look: [-1.8, 1.45, -2.2], fov: 44, roll: -1.5, shadowAt: [-2, 0, -2] };
  }
  return { pos: [0, 2.0, 6.0], look: [0, 1.4, -2.0], fov: 42, roll: 0 };
};

export const worldAt = (f) => {
  const S = shotAt(f), u = clamp((f - S.a) / (SEG - 1), 0, 1);
  if (S.id === 'storm_run') {
    return {
      wind: 1.85, gust: 0.9, rain: 1.0, doorOpen: 0.2, winOpen: 0.6, shutterOpen: 0.3, lightsOn: 1,
      jeep: { x: 2.2, z: 0.65, dist: 2.2, engine: 1.2, wipers: 1, lights: 1 },
    };
  }
  const isDark = ['dusk_jeep', 'night_horror', 'night_norma', 'night_entity'].includes(S.id);
  const isWarm = S.id === 'golden_puso' || isDark;
  return {
    wind: 0.5, gust: 0.15, rain: 0, doorOpen: 0.45, winOpen: 0.8, shutterOpen: isDark ? 0.25 : 0.85,
    lightsOn: isWarm ? 1 : 0,
    jeep: { x: S.id === 'dusk_jeep' ? lerp(-2.5, 1.5, u) : 14, z: 0.65, dist: 1, engine: 0.8, lights: isWarm ? 1 : 0 },
  };
};

export const actorsAt = (f, T) => {
  const S = shotAt(f), u = clamp((f - S.a) / (SEG - 1), 0, 1);
  const face = (seed, mix, talk = 0) => ({ ...T.faceTrack([{ f: 0, mix }], { seed })(f), mouthOpen: talk });
  const mk = (who, seed, x, y, z, pose, extra = {}) => ({
    key: `${who}-${f}`, fresh: true, x, y, z, ground: 0, s: extra.s ?? 1,
    draw: (p, ctx) => T.romanFront(p, who, { ...T.withFace({ f, seed, pose }, face(seed, extra.mix || { smile: 0.6 }, extra.talk || 0)), ...ctx }),
  });

  if (S.id === 'morning_walk') {
    const w = T.walkPath(f, { f0: S.a, f1: S.b, from: [-1.8, 0, -2.0], to: [1.0, 0, -2.0], run: false });
    return [mk('kiko', 1, w.x, w.y, w.z, w.pose, { mix: { smile: 0.7 } })];
  }
  if (S.id === 'kiko_closeup') {
    return [mk('kiko', 1, 0.0, 0, -2.2, T.pose('stand', { f, yaw: 14, L: 'hip', R: 'wave', wv: 0.8 }), { mix: { smile: 0.8 } })];
  }
  if (S.id === 'norma_warn') {
    return [
      mk('titaNorma', 2, -0.75, 0, -2.4, T.pose('reach', { f, yaw: 32, hand: 'R', high: 0.3 }), { mix: { worry: 0.8 }, talk: 0.65 }),
      mk('kiko', 1, 0.55, 0, -2.5, T.pose('stand', { f, yaw: -28, L: 'hang', R: 'hang' }), { mix: { worry: 0.5 } }),
    ];
  }
  if (S.id === 'golden_puso') {
    return [
      mk('kiko', 1, -1.2, 0, -3.15, T.pose('sit', { f, seatY: 0.44, yaw: 20, L: 'lap', R: 'lap' }), { mix: { tender: 0.85 } }),
      mk('titaNorma', 2, -2.2, 0, -2.85, T.pose('stand', { f, yaw: 28, L: 'hang', R: 'hip' }), { mix: { tender: 0.7, smile: 0.4 } }),
    ];
  }
  if (S.id === 'dusk_jeep') {
    return [mk('kiko', 1, 1.5, 0, -2.4, T.pose('stand', { f, yaw: -20, L: 'hang', R: 'hang' }), { mix: { worry: 0.3 } })];
  }
  if (S.id === 'night_horror') {
    return [mk('kiko', 1, -2.6, 0, -2.8, T.pose('stand', { f, yaw: 18, L: 'hang', R: 'reach' }), { mix: { worry: 0.9 } })];
  }
  if (S.id === 'night_norma') {
    return [
      mk('titaNorma', 2, -0.55, 0, -2.3, T.pose('reach', { f, yaw: 24, hand: 'R', high: 0.35 }), { mix: { worry: 0.9, determined: 0.4 }, talk: 0.7 }),
      mk('kiko', 1, 0.55, 0, -2.45, T.pose('stand', { f, yaw: -24, L: 'hang', R: 'hang' }), { mix: { shock: 0.6 } }),
    ];
  }
  if (S.id === 'night_entity') {
    return [
      mk('loloEntity', 3, -0.42, 0, -2.65, T.pose('lean', { f, dir: 1, yaw: 16 }), { s: 1.08, mix: { stern: 0.9 }, talk: 0.5 }),
      mk('kiko', 1, 0.22, 0, -2.15, T.pose('crouch', { f, depth: 0.25, yaw: -12 }), { mix: { shock: 1.0 } }),
    ];
  }
  // Storm run
  const w = T.walkPath(f, { f0: S.a, f1: S.b, from: [0.6, 0, -2.2], to: [-2.8, 0, -2.2], run: true });
  return [mk('kiko', 1, w.x, w.y, w.z, w.pose, { mix: { worry: 0.7, determined: 0.6 } })];
};

export const fxAt = () => [];

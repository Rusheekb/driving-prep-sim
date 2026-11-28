import { describe, expect, it } from 'vitest';
import { DEFAULT_SESSION } from '../app/settings';
import { SIM_DT } from '../core/constants';
import { rightOf } from '../core/math';
import type { ControlInput, JurisdictionProfile, Pose } from '../core/types';
import { GB } from '../jurisdictions/gb';
import { US_CA } from '../jurisdictions/us-ca';
import { type Session, createSession } from '../sim/session';
import { getScenario } from './defs';

const PROFILES: [string, JurisdictionProfile][] = [
  ['keep right', US_CA],
  ['keep left', GB],
];

function start(id: string, profile: JurisdictionProfile): Session {
  const def = getScenario(id)!;
  return createSession({ scenarioId: id, profile, settings: { ...DEFAULT_SESSION, ...def.meta.defaults, observation: 'relaxed', seed: 3 } });
}

const input = (p: Partial<ControlInput> = {}): ControlInput => ({ throttle: 0, brake: 0, steer: 0, look: 'ahead', horn: false, commands: [], ...p });

/** Tick for `seconds`, asking `fn` for the controls each tick. */
function run(s: Session, seconds: number, fn: (s: Session) => Partial<ControlInput> = () => ({ brake: 1 })): void {
  for (let i = 0; i < Math.round(seconds / SIM_DT) && !s.ended; i++) s.tick(input(fn(s)));
}

function teleport(s: Session, pose: Pose): void {
  const v = s.ctx.player.vehicle;
  v.x = pose.x;
  v.z = pose.z;
  v.heading = pose.heading;
  v.speed = 0;
  v.steer = 0;
}

const codes = (s: Session): string[] => s.faults.map((f) => f.code);
const label = (s: Session): string => s.runtime.step?.label ?? '(finished)';

/** Get the car ready to move: brake, gear, parking brake off. */
function ready(s: Session, gear: 'D' | 'R'): void {
  run(s, 0.2, () => ({ brake: 1 }));
  run(s, 0.1, (x) => ({ brake: 1, commands: x.ctx.player.gear === gear ? [] : [{ type: 'gear', gear }] }));
  run(s, 0.1, (x) => ({ brake: 1, commands: x.ctx.player.handbrake ? [{ type: 'handbrake' }] : [] }));
}

function secure(s: Session): void {
  run(s, 1, (x) => ({ brake: 1, commands: Math.abs(x.ctx.player.vehicle.speed) < 0.1 && x.ctx.player.gear !== 'P' ? [{ type: 'gear', gear: 'P' }] : [] }));
  run(s, 0.3, (x) => ({ brake: 1, commands: x.ctx.player.handbrake ? [] : [{ type: 'handbrake' }] }));
  run(s, 0.5);
}

describe.each(PROFILES)('manoeuvres (%s)', (_name, profile) => {
  it('accepts a well-parked parallel park and rejects a crooked one', () => {
    const s = start('skill-parallel-park', profile);
    run(s, 0.5);
    expect(label(s)).toBe('Parallel park');
    const bay = s.scenario.targets[0]!.obb;
    // Crooked: 20 degrees off.
    teleport(s, { x: bay.x, z: bay.z, heading: bay.heading + 0.35 });
    run(s, 3);
    expect(label(s)).toBe('Parallel park');
    // Too far out into the road.
    const r = rightOf(bay.heading);
    const out = -s.network.kerbSign * 1.0;
    teleport(s, { x: bay.x + r.x * out, z: bay.z + r.z * out, heading: bay.heading });
    run(s, 3);
    expect(label(s)).toBe('Parallel park');
    // Spot on.
    teleport(s, { x: bay.x, z: bay.z, heading: bay.heading });
    run(s, 3);
    expect(label(s)).toBe('Secure the car');
    secure(s);
    expect(s.scenario.status).toBe('completed');
    expect(codes(s).filter((c) => c.startsWith('park_') || c === 'mounted_kerb')).toEqual([]);
    expect(s.result(0).outcome).toBe('completed');
  });

  it('marks a wide parallel park as a minor fault but still completes', () => {
    const s = start('skill-parallel-park', profile);
    run(s, 0.5);
    const bay = s.scenario.targets[0]!.obb;
    const r = rightOf(bay.heading);
    const out = -s.network.kerbSign * 0.35;
    teleport(s, { x: bay.x + r.x * out, z: bay.z + r.z * out, heading: bay.heading });
    run(s, 3);
    expect(label(s)).toBe('Secure the car');
    expect(codes(s)).toContain('park_far_from_kerb');
  });

  it.each([
    ['skill-bay-reverse', Math.PI],
    ['skill-bay-forward', 0],
  ] as const)('accepts %s only the right way round', (id, turn) => {
    const s = start(id, profile);
    run(s, 0.5);
    const bay = s.scenario.targets[0]!.obb;
    teleport(s, { x: bay.x, z: bay.z, heading: bay.heading + turn + Math.PI });
    run(s, 3);
    expect(label(s)).not.toBe('Secure the car');
    teleport(s, { x: bay.x, z: bay.z, heading: bay.heading + turn });
    run(s, 3);
    expect(label(s)).toBe('Secure the car');
    secure(s);
    expect(s.scenario.status).toBe('completed');
    expect(codes(s).filter((c) => c.startsWith('park_'))).toEqual([]);
  });

  it('completes a turn in the road once the car faces the other way', () => {
    const s = start('skill-three-point', profile);
    run(s, 0.5);
    expect(label(s)).toBe('Turn in the road');
    const here = s.ctx.player.location;
    expect(here.kind === 'lane' || here.kind === 'parking_strip').toBe(true);
    if (here.kind !== 'lane' && here.kind !== 'parking_strip') return;
    const from = here.lane;
    const opposite = [...s.network.lanes.values()].find((l) => l.roadId === from.roadId && l.travel !== from.travel)!;
    teleport(s, s.network.lanePose(opposite.id, opposite.length - here.s));
    ready(s, 'D');
    run(s, 4, () => ({ throttle: 0.5 }));
    expect(label(s)).toBe('Pull over');
  });

  it('assesses reversing in a straight line', () => {
    const s = start('skill-reverse-straight', profile);
    run(s, 0.5);
    expect(label(s)).toBe('Reverse in a straight line');
    const z0 = s.ctx.player.odometer;
    run(s, 0.6, () => ({ brake: 1, look: 'back' }));
    ready(s, 'R');
    run(s, 30, (x) => (x.ctx.player.odometer - z0 < 14.6 ? { throttle: 0.25, look: 'back' } : { brake: 0.5 }));
    expect(label(s)).toBe('Secure the car');
    secure(s);
    expect(s.scenario.status).toBe('completed');
    expect(codes(s)).toEqual([]);
  });

  it('walks through the first lesson with real controls', () => {
    const s = start('lesson-controls', profile);
    const p = s.ctx.player;
    run(s, 0.3, () => ({ commands: p.seatbelt ? [] : [{ type: 'seatbelt' }] }));
    expect(label(s)).toBe('Mirrors');
    for (const mirror of ['left', 'centre', 'right'] as const) run(s, 0.2, (x) => ({ commands: x.ctx.frame % 6 === 0 ? [{ type: 'mirror', mirror }] : [] }));
    expect(label(s)).toBe('Start the engine');
    run(s, 0.2, () => ({ commands: p.engineOn ? [] : [{ type: 'engine' }] }));
    ready(s, 'D');
    expect(label(s)).toBe('Drive forward');
    const box = (): { x: number; z: number } => s.scenario.targets[0]!.obb;
    const far = (): number => Math.hypot(p.vehicle.x - box().x, p.vehicle.z - box().z);
    run(s, 20, () => (label(s) !== 'Drive forward' ? { brake: 1 } : far() > 2.5 ? { throttle: 0.3 } : { brake: 0.6 }));
    expect(label(s)).toBe('Select R');
    run(s, 0.3, () => ({ brake: 1, commands: p.gear === 'R' ? [] : [{ type: 'gear', gear: 'R' }] }));
    expect(label(s)).toBe('Look behind');
    run(s, 0.8, () => ({ brake: 1, look: 'back' }));
    expect(label(s)).toBe('Reverse');
    run(s, 20, () => (label(s) !== 'Reverse' ? { brake: 1 } : far() > 1.5 ? { throttle: 0.2, look: 'back' } : { brake: 0.6, look: 'back' }));
    expect(label(s)).toBe('Secure the car');
    secure(s);
    expect(s.scenario.status).toBe('completed');
    expect(codes(s)).toEqual([]);
    expect(s.result(0).stars).toBe(3);
  });
});

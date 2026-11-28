/**
 * The instructor's manoeuvres: parallel parking, bay parking (both ways),
 * turning in the road, reversing in a straight line and stopping in a marked
 * box. Each is a small state machine built on two primitives — pure-pursuit
 * steering toward a point (which works the same forwards and in reverse) and
 * creeping at walking pace on the brake.
 */
import { PLAYER_SPEC } from '../core/constants';
import { angleDiff, clamp, forwardOf, rightOf, toLocal } from '../core/math';
import type { ControlInput, Gear, LookDir, ManeuverType, Obb, PlayerCommand, Vec2, ZoneInfo } from '../core/types';
import { steeringReach } from '../sim/playerCar';
import type { Session } from '../sim/session';

const L = PLAYER_SPEC.wheelbase;
const HALF = PLAYER_SPEC.length / 2;
const HALF_W = PLAYER_SPEC.width / 2;
/** Turning radius used when planning arcs (comfortably wider than the car's minimum). */
const R = 4.6;

export interface ManeuverPilot {
  /** Controls for this tick, or null when there is no manoeuvre for the pilot to drive. */
  input(): Partial<ControlInput> | null;
}

/** The turn off the road into a car park's driveway. */
interface Entry {
  path: Vec2[];
  start: Vec2;
  /** +1 travelling east, −1 west. */
  ex: number;
  /** +1 when the car park lies south of the road, −1 north. */
  into: number;
  innerZ: number;
  conflictX: number;
  side: 'left' | 'right';
  crossing: boolean;
  roadId: string;
  travel: string;
  limit: number;
}

export function createManeuverPilot(session: Session): ManeuverPilot {
  const { ctx, network: net } = session;
  const player = ctx.player;
  const v = player.vehicle;
  const kerbSide: 'left' | 'right' = net.side === 'right' ? 'right' : 'left';
  const roadSide: 'left' | 'right' = kerbSide === 'right' ? 'left' : 'right';

  let key = '';
  let phase = 0;
  let phaseT = 0;
  let path: Vec2[] = [];
  let anchor: Vec2 = { x: 0, z: 0 };
  let axis: Vec2 = { x: 0, z: 1 };
  let heading0 = 0;
  let turned = 0;
  let lastHeading = 0;
  let lat0 = 0;
  let cmds: PlayerCommand[] = [];
  let entry: Entry | null = null;
  let straightIn = false;
  let speed0 = 0;

  const next = (): void => {
    phase++;
    phaseT = ctx.time;
  };
  const since = (): number => ctx.time - phaseT;
  const rearAxle = (): Vec2 => ({ x: v.x - Math.sin(v.heading) * (L / 2), z: v.z - Math.cos(v.heading) * (L / 2) });
  const dot = (a: Vec2, b: Vec2): number => a.x * b.x + a.z * b.z;
  const sub = (a: Vec2, b: Vec2): Vec2 => ({ x: a.x - b.x, z: a.z - b.z });
  const along = (p: Vec2, dir: Vec2, d: number): Vec2 => ({ x: p.x + dir.x * d, z: p.z + dir.z * d });

  /** Steering that carries the reference point (rear axle) along an arc through `target`. Same sign forwards and in reverse. */
  function steerTo(target: Vec2, ref: Vec2 = rearAxle()): number {
    const rel = toLocal({ x: ref.x, z: ref.z, heading: v.heading }, target);
    const d2 = rel.forward * rel.forward + rel.right * rel.right;
    if (d2 < 0.01) return 0;
    return clamp(Math.atan((L * 2 * rel.right) / d2) / steeringReach(PLAYER_SPEC, v.speed, ctx.env.grip), -1, 1);
  }

  /** Hold roughly `target` m/s using idle creep, a touch of throttle and the brake. */
  function creep(target: number): Partial<ControlInput> {
    const speed = Math.abs(v.speed);
    if (speed > target + 0.15) return { brake: clamp(0.15 + (speed - target) * 0.4, 0.15, 0.7) };
    if (speed < target - 0.35) return { throttle: 0.14 };
    return {};
  }

  /** Throttle and brake toward a road speed (the same gentle controller the instructor uses on the road). */
  function pedals(target: number): Partial<ControlInput> {
    const speed = v.speed;
    if (target <= 0.05) return { brake: speed > 0.3 ? clamp(0.2 + speed * 0.09, 0.2, 0.62) : 0.6 };
    const a = clamp((target - speed) * 1.3, -3.2, 2.2);
    if (a > 0.1) return { throttle: clamp(a / 2.6, 0.08, 1) };
    if (a < -0.25) return { brake: clamp(-a / 7.5, 0.05, 1) };
    return speed < target ? { throttle: 0.08 } : {};
  }

  /** Select a gear the proper way: stopped, foot on the brake. Returns true once in gear. */
  function inGear(gear: Gear): boolean {
    if (player.gear === gear) return true;
    if (Math.abs(v.speed) < 0.15 && player.brake > 0.5) cmds.push({ type: 'gear', gear });
    return false;
  }
  const releaseHandbrake = (): boolean => {
    if (!player.handbrake) return true;
    cmds.push({ type: 'handbrake' });
    return false;
  };
  const signal = (side: 'left' | 'right' | 'off'): void => {
    if (player.indicator !== side && !(side === 'off' && player.indicator === 'off')) cmds.push({ type: 'indicator', value: side });
  };
  const hold = (extra: Partial<ControlInput> = {}): Partial<ControlInput> => ({ brake: 1, steer: 0, ...extra });

  /** Point on a polyline `lookahead` metres beyond the point nearest `ref` (in the polyline's direction). */
  function aimOn(points: Vec2[], ref: Vec2, lookahead: number): Vec2 {
    let best = 0;
    let bestT = 0;
    let bestD = Infinity;
    for (let i = 0; i + 1 < points.length; i++) {
      const a = points[i]!;
      const b = points[i + 1]!;
      const len2 = (b.x - a.x) ** 2 + (b.z - a.z) ** 2;
      const t = len2 > 0 ? clamp(((ref.x - a.x) * (b.x - a.x) + (ref.z - a.z) * (b.z - a.z)) / len2, 0, 1) : 0;
      const d = (a.x + (b.x - a.x) * t - ref.x) ** 2 + (a.z + (b.z - a.z) * t - ref.z) ** 2;
      if (d < bestD - 1e-9) {
        bestD = d;
        best = i;
        bestT = t;
      }
    }
    let rem = lookahead;
    for (let i = best; i + 1 < points.length; i++) {
      const a = points[i]!;
      const b = points[i + 1]!;
      const seg = Math.hypot(b.x - a.x, b.z - a.z);
      const from = i === best ? bestT * seg : 0;
      if (rem <= seg - from) {
        const k = seg > 0 ? (from + rem) / seg : 0;
        return { x: a.x + (b.x - a.x) * k, z: a.z + (b.z - a.z) * k };
      }
      rem -= seg - from;
    }
    return points[points.length - 1]!;
  }

  /** Clear distance from the front (dir 1) or rear (dir −1) corners to the edge of the road surface. */
  function roomToKerb(dir: 1 | -1): number {
    const f = forwardOf(v.heading);
    const r = rightOf(v.heading);
    let min = 4;
    for (const side of [-HALF_W, HALF_W]) {
      const cx = v.x + f.x * HALF * dir + r.x * side;
      const cz = v.z + f.z * HALF * dir + r.z * side;
      for (let d = 0; d < min; d += 0.1) {
        const k = net.locate({ x: cx + f.x * d * dir, z: cz + f.z * d * dir }).kind;
        if (k === 'sidewalk' || k === 'offroad') {
          min = d;
          break;
        }
      }
    }
    return min;
  }

  const arc = (centre: Vec2, a: Vec2, b: Vec2, from: number, to: number, out: Vec2[], r = R): void => {
    const n = Math.max(4, Math.ceil(Math.abs(to - from) / 0.1));
    for (let i = 0; i <= n; i++) {
      const phi = from + ((to - from) * i) / n;
      out.push({ x: centre.x + r * (a.x * Math.cos(phi) + b.x * Math.sin(phi)), z: centre.z + r * (a.z * Math.cos(phi) + b.z * Math.sin(phi)) });
    }
  };

  /* --------------------------- into the car park ---------------------------- */

  /** Plan the turn from the road into the driveway (driveways run north–south off an east–west road). */
  function planEntry(zone: ZoneInfo): Entry | null {
    const near = net.nearestLane(v, 9);
    if (!near) return null;
    const lane = near.lane;
    const d = zone.driveway;
    const dx = (d.minX + d.maxX) / 2;
    const lotZ = (zone.rect.minZ + zone.rect.maxZ) / 2;
    const innerZ = Math.abs(d.minZ - lotZ) < Math.abs(d.maxZ - lotZ) ? d.minZ : d.maxZ;
    const mouthZ = innerZ === d.minZ ? d.maxZ : d.minZ;
    const into = innerZ >= mouthZ ? 1 : -1;
    const ex = Math.sin(lane.heading) >= 0 ? 1 : -1;
    const zl = net.lanePose(lane.id, near.s).z;
    const side: 'left' | 'right' = rightOf(lane.heading).z * into > 0 ? 'right' : 'left';
    const crossing = side !== kerbSide;
    const r = crossing ? 6 : 5;
    const start = { x: dx - ex * r, z: zl };
    if ((start.x - rearAxle().x) * ex < 4) return null; // already past the turn
    const pts: Vec2[] = [{ x: start.x - ex * 90, z: zl }];
    arc({ x: start.x, z: zl + into * r }, { x: 0, z: -into }, { x: ex, z: 0 }, 0, Math.PI / 2, pts, r);
    pts.push({ x: dx, z: innerZ + into * 10 });
    return { path: pts, start, ex, into, innerZ, conflictX: dx, side, crossing, roadId: lane.roadId, travel: lane.travel, limit: lane.speedLimit };
  }

  /** Follow the planned turn into the car park. Returns null once the car is inside. */
  function driveIn(e: Entry): Partial<ControlInput> | null {
    const ra = rearAxle();
    if ((ra.z - e.innerZ) * e.into > 1.5) return null;
    const speed = Math.abs(v.speed);
    const toTurn = (e.start.x - ra.x) * e.ex;
    if (toTurn < 36 && player.indicator !== e.side) {
      // Mirrors, then signal.
      if (ctx.time - player.lastMirrorCheck.centre > 3) cmds.push({ type: 'mirror', mirror: 'centre' });
      else if (ctx.time - player.lastMirrorCheck[e.side] > 3) cmds.push({ type: 'mirror', mirror: e.side });
      else signal(e.side);
    }
    const facingIn = Math.abs(angleDiff(v.heading, e.into > 0 ? 0 : Math.PI)) < 0.3;
    let target = toTurn > 0 ? Math.min(e.limit * 0.9, Math.sqrt(2.3 ** 2 + 2 * 1.4 * toTurn)) : facingIn ? 3.2 : 2.3;
    // Hold back from anything ahead in the lane.
    for (const ai of ctx.vehicles) {
      if (ai === v) continue;
      const rel = toLocal(v, ai);
      if (rel.forward > 0 && rel.forward < 40 && Math.abs(rel.right) < 1.7) target = Math.min(target, Math.sqrt(2 * 1.4 * Math.max(0, rel.forward - 8.5)));
    }
    // Turning across the other side of the road: wait for a safe gap in oncoming traffic.
    if (e.crossing && toTurn > -1 && toTurn < 30) {
      let wait = false;
      for (const ai of ctx.vehicles) {
        const lane = ai.nav?.laneId ? net.lanes.get(ai.nav.laneId) : undefined;
        if (!lane || lane.roadId !== e.roadId || lane.travel === e.travel) continue;
        const dist = (ai.x - e.conflictX) * e.ex; // metres before it reaches the driveway
        if (dist > -7 && dist / Math.max(ai.speed, 2) < 7 + toTurn / Math.max(speed, 2)) wait = true;
      }
      if (wait) target = Math.min(target, toTurn <= 0.3 ? 0 : Math.sqrt(2 * 1.25 * (toTurn - 0.3)));
    }
    return { steer: steerTo(aimOn(e.path, ra, clamp(speed * 0.9, 2.8, 8))), ...pedals(target) };
  }

  /* ------------------------------ parallel park ----------------------------- */

  function parallel(bay: Obb): Partial<ControlInput> {
    const f = forwardOf(bay.heading);
    const k = rightOf(bay.heading);
    k.x *= net.kerbSign;
    k.z *= net.kerbSign; // toward the kerb
    const back = { x: -f.x, z: -f.z };
    const out = { x: -k.x, z: -k.z };
    // Finish a little behind the middle of the space, so the nose swings in clear of the car in front.
    const aFinal = along({ x: bay.x, z: bay.z }, back, L / 2 + 0.9);
    if (phase === 0) {
      // Reverse S-curve: two equal arcs from the pull-up line beside the car in front into the space.
      const shift = 2.45;
      const theta = Math.acos(1 - shift / (2 * R));
      const run = 2 * R * Math.sin(theta);
      const aStart = along(along(aFinal, f, run), out, shift);
      path = [];
      arc(along(aStart, k, R), out, back, 0, theta, path);
      arc(along(aFinal, out, R), k, f, theta, 0, path);
      path.push(along(aFinal, back, 1.2));
      anchor = aStart;
      axis = f;
      speed0 = Math.abs(v.speed);
      next();
    }
    if (phase === 1) {
      // Pull up alongside the car in front, signalling toward the kerb.
      signal(kerbSide);
      if (!inGear('D')) return hold();
      releaseHandbrake();
      const ahead = dot(sub(anchor, rearAxle()), axis);
      if (ahead < 0.15) {
        next();
        return hold();
      }
      const aim = along(anchor, axis, -ahead + Math.max(3.5, Math.abs(v.speed) * 1.5));
      const target = Math.min(Math.max(3.2, speed0), Math.sqrt(2 * 0.9 * Math.max(0, ahead)) + 0.25);
      return { steer: steerTo(aim, v), ...pedals(target) };
    }
    if (phase === 2) {
      // Stopped: look behind, select reverse.
      if (ctx.frame % 30 === 0) cmds.push({ type: 'mirror', mirror: 'centre' });
      if (Math.abs(v.speed) > 0.1 || !inGear('R') || since() < 1.1) return hold({ look: 'back' });
      next();
    }
    if (phase === 3) {
      const done = dot(sub(rearAxle(), aFinal), f) < 0.12;
      if (done) {
        next();
        return hold({ look: 'back' });
      }
      return { steer: steerTo(aimOn(path, rearAxle(), 1.15)), look: 'back', ...creep(0.9) };
    }
    signal('off');
    return hold();
  }

  /* -------------------------------- bay park -------------------------------- */

  function bay(bayObb: Obb, mode: 'reverse' | 'forward'): Partial<ControlInput> {
    const a = forwardOf(bayObb.heading); // into the bay, toward the edge
    const centre = { x: bayObb.x, z: bayObb.z };
    const side = rightOf(bayObb.heading);
    if (phase === 10) {
      const out = entry ? driveIn(entry) : null;
      if (out) return out;
      entry = null;
      phase = 0;
      signal('off');
    }
    if (phase === 0) {
      // Out on the road? Turn into the car park first.
      const zone = [...net.zones.values()].find((z) => centre.x >= z.rect.minX && centre.x <= z.rect.maxX && centre.z >= z.rect.minZ && centre.z <= z.rect.maxZ);
      if (zone && player.location.kind !== 'zone') {
        entry = planEntry(zone);
        if (!entry) return hold();
        phase = 10;
        phaseT = ctx.time;
        return driveIn(entry) ?? hold();
      }
      // Approach along the aisle from whichever side the car is on.
      const fromRight = dot(sub({ x: v.x, z: v.z }, centre), side) > 0;
      const u = fromRight ? { x: -side.x, z: -side.z } : side; // direction of travel along the aisle
      const rel = toLocal({ x: centre.x, z: centre.z, heading: bayObb.heading }, v);
      straightIn = mode === 'forward' && -rel.forward - bayObb.halfLength > 1.5 * Math.abs(rel.right) + 6 && Math.abs(angleDiff(v.heading, bayObb.heading)) < 1;
      path = [];
      if (straightIn) {
        // Already facing the bay with room to line up: steer onto its centre line and drive in.
        path.push(along(centre, a, -70), along(centre, a, 1.5));
        anchor = centre;
        axis = a;
      } else if (mode === 'forward') {
        const p1 = along(centre, a, -(bayObb.halfLength + 5.5));
        const s0 = along(along(p1, a, -R), u, -R);
        path.push(along(s0, u, -14), s0);
        arc(along(s0, a, R), { x: -a.x, z: -a.z }, u, 0, Math.PI / 2, path);
        path.push(along(centre, a, 1.5));
        anchor = centre;
        axis = a;
      } else {
        // Drive past the bay, then reverse round a quarter circle into it.
        const aFinal = along(centre, a, L / 2);
        const q = along(aFinal, a, -3.2);
        const a0 = along(along(q, u, R), a, -R);
        anchor = a0;
        axis = u;
        arc(along(q, u, R), { x: -u.x, z: -u.z }, { x: -a.x, z: -a.z }, Math.PI / 2, 0, path);
        path.push(aFinal, along(aFinal, a, 1.2));
      }
      next();
    }
    if (mode === 'forward') {
      if (phase === 1) {
        if (!inGear('D')) return hold();
        releaseHandbrake();
        const left = dot(sub(anchor, { x: v.x, z: v.z }), axis);
        const lined = Math.abs(angleDiff(v.heading, bayObb.heading)) < 0.5;
        if (lined && left < 0.1) {
          next();
          return hold();
        }
        const target = lined ? Math.min(left > 14 ? 3 : 1.6, Math.sqrt(2 * 0.7 * Math.max(0, left)) + 0.2) : 2;
        const off = straightIn ? Math.abs(toLocal({ x: centre.x, z: centre.z, heading: bayObb.heading }, v).right) : 0;
        return { steer: steerTo(aimOn(path, { x: v.x, z: v.z }, clamp(2.6 + off * 0.8, 2.6, 6)), v), ...(target > 1.7 || v.speed > 2.4 ? pedals(target) : creep(target)) };
      }
      return hold();
    }
    if (phase === 1) {
      // Forward along the aisle until the rear axle reaches the start of the arc.
      if (!inGear('D')) return hold();
      releaseHandbrake();
      const ahead = dot(sub(anchor, rearAxle()), axis);
      if (ahead < 0.15 && Math.abs(angleDiff(v.heading, Math.atan2(axis.x, axis.z))) < 0.25) {
        next();
        return hold();
      }
      const line = [along(anchor, axis, -16), along(anchor, axis, 6)];
      const target = Math.min(2.6, Math.sqrt(2 * 0.8 * Math.max(0, ahead)) + 0.25);
      return { steer: steerTo(aimOn(line, { x: v.x, z: v.z }, Math.max(4, Math.abs(v.speed) * 1.6)), v), ...pedals(target) };
    }
    if (phase === 2) {
      if (ctx.frame % 30 === 0) cmds.push({ type: 'mirror', mirror: 'centre' });
      if (Math.abs(v.speed) > 0.1 || !inGear('R') || since() < 1.1) return hold({ look: 'back' });
      next();
    }
    if (phase === 3) {
      const aFinal = along(centre, a, L / 2);
      if (dot(sub(aFinal, rearAxle()), a) < 0.1) {
        next();
        return hold({ look: 'back' });
      }
      return { steer: steerTo(aimOn(path, rearAxle(), 1.2)), look: 'back', ...creep(0.9) };
    }
    return hold();
  }

  /* ------------------------------ turn in the road -------------------------- */

  function threePoint(): Partial<ControlInput> {
    const d = angleDiff(v.heading, lastHeading);
    turned += Math.abs(d);
    lastHeading = v.heading;
    const lock = roadSide === 'left' ? -1 : 1;
    if (phase === 0) {
      heading0 = v.heading;
      turned = 0;
      next();
    }
    if (phase === 1) {
      // Observation all round, signal, then get ready to go.
      signal(roadSide);
      if (ctx.frame % 40 === 0) cmds.push({ type: 'mirror', mirror: 'centre' }, { type: 'mirror', mirror: roadSide });
      const t = since();
      const look: LookDir = t < 0.6 ? kerbSide : t < 1.3 ? roadSide : 'ahead';
      if (t < 1.3 || !inGear('D') || !releaseHandbrake()) return hold({ look });
      // Only start with the road clear both ways: the car will be across both lanes for a while.
      const here = net.nearestLane(v, 9);
      const busy = !!here && ctx.vehicles.some((ai) => {
        const lane = ai.nav?.laneId ? net.lanes.get(ai.nav.laneId) : undefined;
        if (!lane || lane.roadId !== here.lane.roadId || ai.speed < 0.5) return false;
        const rel = toLocal({ x: ai.x, z: ai.z, heading: ai.heading }, v);
        return rel.forward > -8 && rel.forward < Math.max(60, ai.speed * 9);
      });
      if (busy && since() < 45) return hold({ look: Math.floor(ctx.time) % 2 ? roadSide : kerbSide });
      next();
    }
    if (phase === 2) {
      // Forward on full lock toward the far kerb.
      if (roomToKerb(1) < 0.75 || turned > 2.2) {
        next();
        return hold();
      }
      return { steer: lock, ...creep(1.3) };
    }
    if (phase === 3) {
      if (Math.abs(v.speed) > 0.1 || !inGear('R') || since() < 1.1) return hold({ look: 'back', steer: -lock });
      next();
    }
    if (phase === 4) {
      // Reverse on the opposite lock.
      const facing = Math.abs(angleDiff(v.heading, heading0 + Math.PI));
      if (roomToKerb(-1) < 0.75 || facing < 0.35) {
        next();
        return hold({ look: 'back' });
      }
      return { steer: -lock, look: 'back', ...creep(1.0) };
    }
    if (phase === 5) {
      if (Math.abs(v.speed) > 0.1 || !inGear('D') || since() < 0.5) return hold();
      next();
    }
    // Drive away in the opposite lane; shuffle again if the kerb is too close to make it round.
    const near = net.nearestLane(v, 9);
    const lane = near ? [...net.lanes.values()].find((l) => l.roadId === near.lane.roadId && Math.cos(l.heading - heading0) < -0.5 && l.index === 0) : undefined;
    if (!lane) return hold();
    const fwd = forwardOf(lane.heading);
    const s = clamp((v.x - lane.start.x) * fwd.x + (v.z - lane.start.z) * fwd.z, 0, lane.length);
    const err = Math.abs(angleDiff(v.heading, lane.heading));
    if (roomToKerb(1) < 0.7 && err > 0.45) {
      phase = 3;
      phaseT = ctx.time;
      return hold();
    }
    signal('off');
    return { steer: steerTo(net.lanePose(lane.id, s + 5), v), ...creep(err > 0.3 ? 1.4 : 3) };
  }

  /* ---------------------------- reverse, stop in box ------------------------ */

  function reverseStraight(): Partial<ControlInput> {
    const near = net.nearestLane(v, 8);
    if (!near) return hold();
    if (phase === 0) {
      lat0 = near.lateral;
      next();
    }
    if (phase === 1) {
      if (ctx.frame % 30 === 0) cmds.push({ type: 'mirror', mirror: 'centre' });
      if (Math.abs(v.speed) > 0.1 || !inGear('R') || !releaseHandbrake() || since() < 1.1) return hold({ look: 'back' });
      next();
    }
    const left = session.scenario.instruction?.distance ?? 0;
    if (phase === 2 && left <= 0.05) next();
    if (phase >= 3) return hold({ look: 'back' });
    const steer = clamp(-0.9 * (near.lateral - lat0) - 1.6 * angleDiff(v.heading, near.lane.heading), -0.5, 0.5);
    return { steer, look: 'back', ...creep(1.1) };
  }

  function stopInBox(box: Obb): Partial<ControlInput> {
    const rel = toLocal(v, { x: box.x, z: box.z });
    const aheadOf = rel.forward > 0;
    if (Math.abs(rel.forward) < 0.5) return hold({ look: player.gear === 'R' ? 'back' : 'ahead' });
    if (!inGear(aheadOf ? 'D' : 'R')) return hold({ look: aheadOf ? 'ahead' : 'back' });
    releaseHandbrake();
    const target = Math.min(2.2, Math.sqrt(2 * 0.7 * Math.abs(rel.forward)) + 0.15);
    const steer = aheadOf ? steerTo({ x: box.x, z: box.z }, v) : 0;
    return { steer, look: aheadOf ? 'ahead' : 'back', ...creep(target) };
  }

  return {
    input() {
      const state = session.scenario;
      const maneuver: ManeuverType | null = state.activeManeuver;
      const target = state.targets.find((t) => t.state === 'active');
      const id = `${state.step}:${maneuver ?? target?.kind ?? ''}`;
      if (id !== key) {
        key = id;
        phase = 0;
        phaseT = ctx.time;
        lastHeading = v.heading;
        path = [];
        entry = null;
      }
      cmds = [];
      let out: Partial<ControlInput> | null = null;
      if (maneuver === 'parallel_park' && target) out = parallel(target.obb);
      else if ((maneuver === 'reverse_bay_park' || maneuver === 'forward_bay_park') && target) out = bay(target.obb, maneuver === 'reverse_bay_park' ? 'reverse' : 'forward');
      else if (maneuver === 'three_point_turn') out = threePoint();
      else if (maneuver === 'reverse_straight') out = reverseStraight();
      else if (!maneuver && target && target.kind === 'stop_box') out = stopInBox(target.obb);
      if (!out) return null;
      return { ...out, commands: [...(out.commands ?? []), ...cmds] };
    },
  };
}

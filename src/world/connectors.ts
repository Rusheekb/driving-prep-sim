/**
 * Connectors: the paths vehicles follow through a junction, from the stop line
 * of one lane to the start of another, plus the places where two such paths
 * conflict and the crosswalks each path passes over.
 */
import { LEFT_OF, OPPOSITE, RIGHT_OF, angleDiff, headingOf, segmentIntersection, toLocal } from '../core/math';
import type {
  Compass,
  ConnectorInfo,
  CrosswalkInfo,
  DrivingSide,
  LaneInfo,
  NodeArm,
  NodeInfo,
  Pose,
  Turn,
  Vec2,
} from '../core/types';
import { CONFLICT_DISTANCE, CONNECTOR_SPACING, MERGE_ANGLE } from './dims';
import { COMPASS_ORDER } from './layout';
import {
  type PathPiece,
  arcPiece,
  filletTurn,
  linePiece,
  nearestOnPolyline,
  newPolylineHit,
  poseOnPath,
  samplePath,
  shiftPiece,
} from './paths';

/** A connector together with the exact tangent heading at each of its points. */
export interface BuiltConnector {
  info: ConnectorInfo;
  headings: number[];
}

const TURNS: readonly Turn[] = ['left', 'straight', 'right'];

const exitDirection = (travel: Compass, turn: Turn): Compass =>
  turn === 'straight' ? travel : turn === 'right' ? RIGHT_OF[travel] : LEFT_OF[travel];

const endPose = (lane: LaneInfo): Pose => ({ x: lane.end.x, z: lane.end.z, heading: lane.heading });
const startPose = (lane: LaneInfo): Pose => ({ x: lane.start.x, z: lane.start.z, heading: lane.heading });

function makeConnector(
  node: NodeInfo,
  from: LaneInfo,
  to: LaneInfo,
  turn: Turn,
  crossesOncoming: boolean,
  pieces: readonly PathPiece[],
  exitNumber?: number,
): BuiltConnector {
  const path = samplePath(pieces, CONNECTOR_SPACING);
  const info: ConnectorInfo = {
    id: `${from.id}>${to.id}`,
    nodeId: node.id,
    from: from.id,
    to: to.id,
    turn,
    crossesOncoming,
    points: path.points,
    cumulative: path.cumulative,
    length: path.length,
    conflicts: [],
    crosswalks: [],
  };
  if (exitNumber !== undefined) info.exitNumber = exitNumber;
  return { info, headings: path.headings };
}

/** Every movement through one node. */
export function buildNodeConnectors(
  node: NodeInfo,
  lanes: ReadonlyMap<string, LaneInfo>,
  side: DrivingSide,
): BuiltConnector[] {
  return node.roundabout ? roundaboutConnectors(node, lanes, side) : junctionConnectors(node, lanes, side);
}

/* -------------------------------------------------------------------------- */
/* Ordinary junctions and bends                                               */
/* -------------------------------------------------------------------------- */

/**
 * Lane discipline: the kerb-side turn runs kerb lane → kerb lane, the turn
 * across oncoming traffic runs centre lane → centre lane, and straight on keeps
 * the lane index (clamped). A lane left with no movement at all (the inner lane
 * of a bend, a middle lane at a T) follows the turn next to it, keeping its
 * index, so no lane is ever a dead end.
 */
function junctionConnectors(node: NodeInfo, lanes: ReadonlyMap<string, LaneInfo>, side: DrivingSide): BuiltConnector[] {
  const kerbTurn: Turn = side === 'right' ? 'right' : 'left';
  const built: BuiltConnector[] = [];

  for (const dirIn of COMPASS_ORDER) {
    const armIn = node.arms[dirIn];
    if (!armIn || armIn.incoming.length === 0) continue;
    const travel = OPPOSITE[dirIn];
    const exits: { arm: NodeArm; turn: Turn }[] = [];
    for (const turn of TURNS) {
      const arm = node.arms[exitDirection(travel, turn)];
      if (arm && arm.outgoing.length > 0) exits.push({ arm, turn });
    }

    const nIn = armIn.incoming.length;
    const served = new Array<boolean>(nIn).fill(false);
    const connect = (fromIndex: number, exit: { arm: NodeArm; turn: Turn }, toIndex: number): void => {
      const from = lanes.get(armIn.incoming[fromIndex])!;
      const to = lanes.get(exit.arm.outgoing[toIndex])!;
      served[fromIndex] = true;
      built.push(
        makeConnector(node, from, to, exit.turn, exit.turn !== 'straight' && exit.turn !== kerbTurn, turnPieces(from, to, exit.turn)),
      );
    };

    for (const exit of exits) {
      const nOut = exit.arm.outgoing.length;
      if (exit.turn === 'straight') {
        for (let i = 0; i < nIn; i++) connect(i, exit, Math.min(i, nOut - 1));
      } else if (exit.turn === kerbTurn) {
        connect(nIn - 1, exit, nOut - 1);
      } else {
        connect(0, exit, 0);
      }
    }
    const fallback = exits.find((e) => e.turn === kerbTurn) ?? exits.find((e) => e.turn !== 'straight');
    if (fallback) {
      for (let i = 0; i < nIn; i++) {
        if (!served[i]) connect(i, fallback, Math.min(i, fallback.arm.outgoing.length - 1));
      }
    }
  }
  return built;
}

function turnPieces(from: LaneInfo, to: LaneInfo, turn: Turn): PathPiece[] {
  const start = endPose(from);
  if (turn !== 'straight') return filletTurn(start, startPose(to));
  const local = toLocal(start, to.start);
  if (Math.abs(local.right) < 1e-6) return [linePiece(from.end, to.start)];
  return [shiftPiece(start, local.forward, local.right)];
}

/* -------------------------------------------------------------------------- */
/* Roundabouts                                                                */
/* -------------------------------------------------------------------------- */

/**
 * One connector per (entry, exit) pair: an entry curve from the give-way line
 * onto the circle in the middle of the circulating lane, round the island in
 * the direction of circulation, and an exit curve into the exit lane. The entry
 * and exit curves are the largest arcs that are tangent to both the lane and
 * the circle, so the heading is continuous throughout.
 */
function roundaboutConnectors(node: NodeInfo, lanes: ReadonlyMap<string, LaneInfo>, side: DrivingSide): BuiltConnector[] {
  const rb = node.roundabout!;
  const midRadius = (rb.islandRadius + rb.outerRadius) / 2;
  // +1: anticlockwise seen from above (traffic keeps right); −1: clockwise (traffic keeps left).
  const spin = side === 'right' ? 1 : -1;
  const nextArm = side === 'right' ? LEFT_OF : RIGHT_OF;
  const built: BuiltConnector[] = [];

  /** Arc of the largest radius tangent to the lane at `pose` and to the mid-lane circle. */
  const blend = (pose: Pose): { centre: Vec2; radius: number; ringAngle: number } => {
    const vx = pose.x - node.pos.x;
    const vz = pose.z - node.pos.z;
    // Unit vector toward the kerb side (where the blend arc's centre lies).
    const kx = -Math.cos(pose.heading) * spin;
    const kz = Math.sin(pose.heading) * spin;
    const radius = (vx * vx + vz * vz - midRadius * midRadius) / (2 * (midRadius - (vx * kx + vz * kz)));
    const centre = { x: pose.x + kx * radius, z: pose.z + kz * radius };
    return { centre, radius, ringAngle: headingOf(centre.x - node.pos.x, centre.z - node.pos.z) };
  };

  for (const dirIn of COMPASS_ORDER) {
    const armIn = node.arms[dirIn];
    if (!armIn || armIn.incoming.length === 0) continue;
    const from = lanes.get(armIn.incoming[armIn.incoming.length - 1])!;
    const entry = blend(endPose(from));
    const travel = OPPOSITE[dirIn];

    let exitNumber = 0;
    for (let dirOut = nextArm[dirIn]; dirOut !== dirIn; dirOut = nextArm[dirOut]) {
      const armOut = node.arms[dirOut];
      if (!armOut || armOut.outgoing.length === 0) continue;
      exitNumber++;
      const to = lanes.get(armOut.outgoing[armOut.outgoing.length - 1])!;
      const exit = blend(startPose(to));

      // Entry and exit blends curve toward the kerb (opposite to the circulation).
      const entryStart = headingOf(from.end.x - entry.centre.x, from.end.z - entry.centre.z);
      const entryEnd = headingOf(node.pos.x - entry.centre.x, node.pos.z - entry.centre.z);
      const exitStart = headingOf(node.pos.x - exit.centre.x, node.pos.z - exit.centre.z);
      const exitEnd = headingOf(to.start.x - exit.centre.x, to.start.z - exit.centre.z);
      const ringSweep = spin * positiveAngle(spin * (exit.ringAngle - entry.ringAngle));

      const pieces = [
        arcPiece(entry.centre, entry.radius, entryStart, -spin * positiveAngle(-spin * (entryEnd - entryStart))),
        arcPiece(node.pos, midRadius, entry.ringAngle, ringSweep),
        arcPiece(exit.centre, exit.radius, exitStart, -spin * positiveAngle(-spin * (exitEnd - exitStart))),
      ];
      const turn: Turn = dirOut === travel ? 'straight' : dirOut === RIGHT_OF[travel] ? 'right' : 'left';
      built.push(makeConnector(node, from, to, turn, false, pieces, exitNumber));
    }
  }
  return built;
}

/** Wrap an angle into [0, 2π). */
function positiveAngle(a: number): number {
  const tau = Math.PI * 2;
  const r = a % tau;
  return r < 0 ? r + tau : r;
}

/* -------------------------------------------------------------------------- */
/* Conflicts                                                                  */
/* -------------------------------------------------------------------------- */

const hit = newPolylineHit();

function boundsOf(points: readonly Vec2[]): { minX: number; maxX: number; minZ: number; maxZ: number } {
  let minX = Infinity;
  let maxX = -Infinity;
  let minZ = Infinity;
  let maxZ = -Infinity;
  for (const p of points) {
    if (p.x < minX) minX = p.x;
    if (p.x > maxX) maxX = p.x;
    if (p.z < minZ) minZ = p.z;
    if (p.z > maxZ) maxZ = p.z;
  }
  return { minX, maxX, minZ, maxZ };
}

/** One continuous stretch where `self` runs within `CONFLICT_DISTANCE` of `other`. */
interface Stretch {
  /** Where `self` enters the stretch. */
  s: number;
  sEnd: number;
  /** The part of `other` it is close to. */
  otherMin: number;
  otherMax: number;
  /** Closest approach within the stretch. */
  minDistSq: number;
  minS: number;
  minOtherS: number;
}

/**
 * Every separate stretch of `self` that comes within `CONFLICT_DISTANCE` of `other`. Two paths can meet
 * more than once — on a roundabout a long way round overlaps another long way round in two places — and
 * each meeting is its own conflict.
 */
function stretches(self: ConnectorInfo, other: ConnectorInfo): Stretch[] {
  const out: Stretch[] = [];
  let cur: Stretch | null = null;
  let prevOtherS = 0;
  let prevDist = Infinity;
  for (let i = 0; i < self.points.length; i++) {
    const p = self.points[i];
    nearestOnPolyline(p.x, p.z, other.points, other.cumulative, hit);
    const d = Math.sqrt(hit.distSq);
    const sHere = self.cumulative[i];
    if (d <= CONFLICT_DISTANCE) {
      // The nearest point jumping along the other path means this is a different meeting.
      if (cur && Math.abs(hit.s - prevOtherS) > 8) {
        out.push(cur);
        cur = null;
      }
      if (!cur) {
        let s0 = sHere;
        if (i > 0 && prevDist > CONFLICT_DISTANCE && isFinite(prevDist)) {
          // Interpolate back to where the gap closed to exactly the conflict distance.
          const t = (prevDist - CONFLICT_DISTANCE) / (prevDist - d);
          s0 = self.cumulative[i - 1] + (sHere - self.cumulative[i - 1]) * t;
        }
        cur = { s: s0, sEnd: sHere, otherMin: hit.s, otherMax: hit.s, minDistSq: hit.distSq, minS: sHere, minOtherS: hit.s };
      }
      cur.sEnd = sHere;
      cur.otherMin = Math.min(cur.otherMin, hit.s);
      cur.otherMax = Math.max(cur.otherMax, hit.s);
      if (hit.distSq < cur.minDistSq) {
        cur.minDistSq = hit.distSq;
        cur.minS = sHere;
        cur.minOtherS = hit.s;
      }
    } else if (cur) {
      out.push(cur);
      cur = null;
    }
    prevOtherS = hit.s;
    prevDist = d;
  }
  if (cur) out.push(cur);
  return out;
}

/** Where `self` first comes within `CONFLICT_DISTANCE` of the part [from, to] of `other`. */
function firstReach(self: ConnectorInfo, other: ConnectorInfo, from: number, to: number): number | null {
  let prevDist = Infinity;
  for (let i = 0; i < self.points.length; i++) {
    const p = self.points[i];
    nearestOnPolyline(p.x, p.z, other.points, other.cumulative, hit);
    const d = Math.sqrt(hit.distSq);
    if (d <= CONFLICT_DISTANCE && hit.s >= from - 1.5 && hit.s <= to + 1.5) {
      if (i === 0 || prevDist <= d || !isFinite(prevDist)) return self.cumulative[i];
      const t = (prevDist - CONFLICT_DISTANCE) / (prevDist - d);
      return self.cumulative[i - 1] + (self.cumulative[i] - self.cumulative[i - 1]) * clamp01(t);
    }
    prevDist = d;
  }
  return null;
}

const clamp01 = (t: number): number => (t < 0 ? 0 : t > 1 ? 1 : t);

/**
 * Fill in `conflicts` for all connectors of one node. Two connectors that
 * start from different lanes conflict wherever their centre lines come within
 * `CONFLICT_DISTANCE` — once per separate meeting of the two paths. Each side
 * records where IT first reaches that distance (`s`) and where the other does
 * (`otherS`), so the relation is symmetric.
 */
export function computeConflicts(connectors: readonly BuiltConnector[]): void {
  const boxes = connectors.map((c) => boundsOf(c.info.points));
  for (let i = 0; i < connectors.length; i++) {
    for (let j = i + 1; j < connectors.length; j++) {
      const a = connectors[i];
      const b = connectors[j];
      if (a.info.from === b.info.from) continue;
      const ba = boxes[i];
      const bb = boxes[j];
      if (
        ba.minX > bb.maxX + CONFLICT_DISTANCE ||
        bb.minX > ba.maxX + CONFLICT_DISTANCE ||
        ba.minZ > bb.maxZ + CONFLICT_DISTANCE ||
        bb.minZ > ba.maxZ + CONFLICT_DISTANCE
      ) {
        continue;
      }
      for (const st of stretches(a.info, b.info)) {
        const sA = st.s;
        const sB = firstReach(b.info, a.info, st.s, st.sEnd) ?? st.otherMin;
        let kind: 'cross' | 'merge' = 'cross';
        if (a.info.to === b.info.to) kind = 'merge';
        else {
          // Compare directions where the two paths are closest: joining paths run together there.
          const hA = poseOnPath(a.info.points, a.headings, a.info.cumulative, st.minS).heading;
          const hB = poseOnPath(b.info.points, b.headings, b.info.cumulative, st.minOtherS).heading;
          if (Math.abs(angleDiff(hA, hB)) <= MERGE_ANGLE) kind = 'merge';
        }
        a.info.conflicts.push({ other: b.info.id, s: sA, otherS: sB, kind });
        b.info.conflicts.push({ other: a.info.id, s: sB, otherS: sA, kind });
      }
    }
  }
  for (const c of connectors) c.info.conflicts.sort((p, q) => p.s - q.s || (p.other < q.other ? -1 : 1));
}

/* -------------------------------------------------------------------------- */
/* Crosswalks                                                                 */
/* -------------------------------------------------------------------------- */

/** Record, for each connector, the junction crosswalks its path passes over. */
export function attachCrosswalks(connectors: readonly BuiltConnector[], crosswalks: readonly CrosswalkInfo[]): void {
  for (const { info } of connectors) {
    for (const xw of crosswalks) {
      for (let i = 0; i < info.points.length - 1; i++) {
        const cut = segmentIntersection(info.points[i], info.points[i + 1], xw.a, xw.b);
        if (!cut) continue;
        info.crosswalks.push({ id: xw.id, s: info.cumulative[i] + (info.cumulative[i + 1] - info.cumulative[i]) * cut.t });
        break;
      }
    }
    info.crosswalks.sort((p, q) => p.s - q.s);
  }
}

/**
 * The wide version of the zero-fault oracle (see autopilot.test.ts): every
 * scenario with a demo, in every region, across several traffic seeds. It
 * takes minutes, so it only runs on request:
 *
 *   SOAK=1 npx vitest run src/scenarios/soak.test.ts
 *   SOAK=1 SOAK_SEEDS=3,21,42 SOAK_IDS=test-full,lesson-lights npx vitest run src/scenarios/soak.test.ts
 *
 * Each fault is written to .tmp/soak.txt with where and when it happened, so
 * a failing run can be reproduced with the same region, scenario and seed.
 */
import { appendFileSync, mkdirSync, writeFileSync } from 'node:fs';
import { beforeAll, describe, expect, it } from 'vitest';
import { DEFAULT_SESSION } from '../app/settings';
import { SIM_DT } from '../core/constants';
import { JURISDICTIONS } from '../jurisdictions';
import { US_CA } from '../jurisdictions/us-ca';
import { createSession } from '../sim/session';
import { createAutopilot } from './autopilot';
import { getScenario, listScenarios } from './defs';

const IDS = process.env.SOAK_IDS
  ? process.env.SOAK_IDS.split(',')
  : listScenarios(US_CA)
      .filter((m) => m.hasDemo !== false)
      .map((m) => m.id);
const SEEDS = (process.env.SOAK_SEEDS ?? '5,11,7,3,21,42').split(',').map(Number);

describe.skipIf(!process.env.SOAK)('soak: a textbook drive earns no faults, whatever the traffic', () => {
  beforeAll(() => {
    mkdirSync('.tmp', { recursive: true });
    writeFileSync('.tmp/soak.txt', '');
  });
  const log = (line: string): void => appendFileSync('.tmp/soak.txt', line + '\n');

  it.each(JURISDICTIONS.map((p) => [p.id, p] as const))(
    '%s',
    (_id, profile) => {
      const dirty: string[] = [];
      for (const id of IDS) {
        for (const seed of SEEDS) {
          const def = getScenario(id)!;
          const session = createSession({ scenarioId: id, profile, settings: { ...DEFAULT_SESSION, ...def.meta.defaults, observation: 'strict', feedback: 'coach', seed } });
          const pilot = createAutopilot(session);
          let seen = 0;
          for (let i = 0; i < (60 * 14) / SIM_DT && !session.ended; i++) {
            session.tick(pilot.input());
            while (seen < session.faults.length) {
              const f = session.faults[seen++]!;
              const v = session.ctx.player.vehicle;
              const loc = session.ctx.player.location;
              const where = loc.kind === 'lane' ? `${loc.lane.id}@${loc.s.toFixed(0)}` : loc.kind === 'junction' ? loc.node.id : loc.kind;
              log(`  ${profile.id} ${id} seed ${seed} t=${session.ctx.time.toFixed(1)} ${f.code} during "${session.runtime.step?.label}" at ${v.x.toFixed(0)},${v.z.toFixed(0)} (${where}) speed ${v.speed.toFixed(1)} indicator ${session.ctx.player.indicator}`);
            }
          }
          if (session.scenario.status !== 'completed' || session.faults.length) {
            dirty.push(`${id} seed ${seed}: ${session.scenario.status}, ${session.faults.map((f) => f.code).join(' ') || `stuck in "${session.runtime.step?.label}"`}`);
          }
        }
      }
      log(`# ${profile.id}: ${IDS.length * SEEDS.length - dirty.length}/${IDS.length * SEEDS.length} clean`);
      expect(dirty).toEqual([]);
    },
    30 * 60 * 1000,
  );
});

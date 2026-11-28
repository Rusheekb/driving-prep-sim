/**
 * The zero-fault oracle: the instructor autopilot drives every lesson, drill
 * and mock test by the book, and the examiner must find nothing to mark down.
 * A failure means either the instructor made a mistake or a rule fired when it
 * should not have — both are bugs a learner would feel.
 */
import { appendFileSync, mkdirSync, writeFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { DEFAULT_SESSION } from '../app/settings';
import { SIM_DT } from '../core/constants';
import type { JurisdictionProfile } from '../core/types';
import { JURISDICTIONS } from '../jurisdictions';
import { GB } from '../jurisdictions/gb';
import { US_CA } from '../jurisdictions/us-ca';
import { createSession } from '../sim/session';
import { createAutopilot } from './autopilot';
import { getScenario, listScenarios } from './defs';

mkdirSync('.tmp', { recursive: true });
writeFileSync('.tmp/auto.txt', '');
const log = (line: string): void => appendFileSync('.tmp/auto.txt', line + '\n');

function run(id: string, profile: JurisdictionProfile, minutes: number, seed = 11) {
  const def = getScenario(id)!;
  const session = createSession({ scenarioId: id, profile, settings: { ...DEFAULT_SESSION, ...def.meta.defaults, observation: 'strict', feedback: 'coach', seed } });
  const pilot = createAutopilot(session);
  const steps = Math.round((minutes * 60) / SIM_DT);
  for (let i = 0; i < steps && !session.ended; i++) session.tick(pilot.input());
  const r = session.result(0);
  log(
    `${id} [${profile.id}] seed ${seed}: ${session.scenario.status} step ${session.scenario.step}/${session.scenario.totalSteps} (${session.runtime.step?.label ?? 'finished'}) t=${session.ctx.time.toFixed(0)}s ${
      r.faults.map((f) => `${f.code}@${f.time.toFixed(0)}`).join(' ') || 'clean'
    }`,
  );
  return { session, result: r };
}

/** Everything with a demo, except the mock tests (covered separately, for every region). */
const DEMOS = listScenarios(US_CA)
  .filter((m) => m.hasDemo !== false && m.category !== 'test')
  .map((m) => m.id);

describe('a textbook drive earns no faults', () => {
  it('covers every lesson and drill', () => {
    expect(DEMOS.length).toBeGreaterThanOrEqual(16);
    for (const id of ['skill-parallel-park', 'skill-bay-reverse', 'skill-bay-forward', 'skill-three-point', 'skill-reverse-straight', 'lesson-lane-changes', 'lesson-controls']) expect(DEMOS).toContain(id);
  });
  for (const profile of [US_CA, GB]) {
    it.each(DEMOS)(`%s (${profile.id})`, (id) => {
      const { session, result } = run(id, profile, 9);
      expect(session.scenario.status).toBe('completed');
      expect(result.faults.map((f) => f.code)).toEqual([]);
    });
  }
});

describe('the instructor passes the mock test in every region', () => {
  it.each(JURISDICTIONS.map((p) => [p.id, p] as const))('full test, %s', (_id, profile) => {
    const { session, result } = run('test-full', profile, 14, 5);
    expect(session.scenario.status).toBe('completed');
    expect(result.faults.map((f) => f.code)).toEqual([]);
    expect(result.score.passed).toBe(true);
  });
  it.each([US_CA, GB])('quick test, $id', (profile) => {
    const { session, result } = run('test-quick', profile, 10, 7);
    expect(session.scenario.status).toBe('completed');
    expect(result.faults.map((f) => f.code)).toEqual([]);
  });
});

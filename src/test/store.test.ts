import { describe, expect, it } from 'vitest';
import { demoReducer, initialState, type DemoState } from '../app/store';

function run(state: DemoState = initialState) {
  return demoReducer(state, { type: 'run-analysis' });
}

describe('demo state store', () => {
  it('run-analysis produces an analysis and advances the stage from draft', () => {
    const next = run();
    expect(next.analysis).not.toBeNull();
    expect(next.stage).toBe('analysis-complete');
    expect(next.audit.length).toBeGreaterThan(initialState.audit.length);
  });

  it('applying the recommendation and retesting increases the score', () => {
    let state = run();
    const before = state.analysis!.contextAdjustedScore;

    state = demoReducer(state, { type: 'apply-recommendation' });
    expect(state.draft.text).toBe(state.analysis!.recommendedRewrite);
    expect(state.appliedRewrite).toBe(true);

    state = run(state);
    expect(state.analysis!.contextAdjustedScore).toBeGreaterThan(before);
    expect(state.previousScore).toBe(before);
  });

  it('reset restores the initial demo state', () => {
    let state = run();
    state = demoReducer(state, { type: 'apply-recommendation' });
    state = demoReducer(state, { type: 'simulate-day' });
    state = demoReducer(state, { type: 'reset' });

    expect(state.analysis).toBeNull();
    expect(state.stage).toBe('draft');
    expect(state.simulatedDays).toBe(0);
    expect(state.appliedRewrite).toBe(false);
    expect(state.draft.text).toBe(initialState.draft.text);
  });

  it('governance transitions follow the allowed workflow', () => {
    let state = run();
    expect(state.stage).toBe('analysis-complete');

    // Jumping straight to approved is rejected.
    const invalid = demoReducer(state, { type: 'advance-stage', stage: 'approved-simulated' });
    expect(invalid.stage).toBe('analysis-complete');

    state = demoReducer(state, { type: 'advance-stage', stage: 'revision-required' });
    expect(state.stage).toBe('revision-required');
    state = demoReducer(state, { type: 'advance-stage', stage: 'ready-for-review' });
    expect(state.stage).toBe('ready-for-review');
    state = demoReducer(state, { type: 'advance-stage', stage: 'approved-simulated' });
    expect(state.stage).toBe('approved-simulated');

    // Terminal stage: nothing further is allowed.
    const after = demoReducer(state, { type: 'advance-stage', stage: 'draft' });
    expect(after.stage).toBe('approved-simulated');
  });

  it('simulate-day advances at most four illustrative days', () => {
    let state = initialState;
    for (let i = 0; i < 10; i++) state = demoReducer(state, { type: 'simulate-day' });
    expect(state.simulatedDays).toBe(4);
  });

  it('loading a scenario replaces the draft and clears the analysis', () => {
    let state = run();
    state = demoReducer(state, { type: 'load-scenario', scenarioId: 'community-safety' });
    expect(state.analysis).toBeNull();
    expect(state.stage).toBe('draft');
    expect(state.draft.scenarioId).toBe('community-safety');
  });
});

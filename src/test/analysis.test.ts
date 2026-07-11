import { describe, expect, it } from 'vitest';
import { analyseMessage, detectSignals } from '../utils/analysis';
import { initialDraft } from '../app/store';
import { defaultScenario } from '../data/scenarios';

const draft = initialDraft();

describe('demo heuristic analysis', () => {
  it('is deterministic: same input, same output', () => {
    const a = analyseMessage(draft);
    const b = analyseMessage(draft);
    expect(a).toEqual(b);
  });

  it('detects the missing essentials in the initial draft', () => {
    const report = detectSignals(draft.text);
    expect(report.has('date')).toBe(true);
    expect(report.has('eligibility')).toBe(false);
    expect(report.has('channel')).toBe(false);
    expect(report.has('documents')).toBe(false);
  });

  it('detects the essentials in the improved message', () => {
    const report = detectSignals(defaultScenario.improvedText);
    for (const id of ['date', 'eligibility', 'cta', 'channel', 'documents', 'inclusive']) {
      expect(report.has(id), `expected signal "${id}"`).toBe(true);
    }
  });

  it('scores the improved message higher than the initial draft', () => {
    const before = analyseMessage(draft);
    const after = analyseMessage({ ...draft, text: defaultScenario.improvedText });
    expect(after.predictedScore).toBeGreaterThan(before.predictedScore);
    expect(after.contextAdjustedScore).toBeGreaterThan(before.contextAdjustedScore);
    expect(after.recommendationStatus).toBe('approve-and-proceed');
    expect(before.recommendationStatus).not.toBe('approve-and-proceed');
  });

  it('reduces the risk dimension after improvement', () => {
    const before = analyseMessage(draft).dimensions.find((d) => d.id === 'risk')!;
    const after = analyseMessage({ ...draft, text: defaultScenario.improvedText }).dimensions.find(
      (d) => d.id === 'risk',
    )!;
    expect(after.score).toBeLessThan(before.score);
  });

  it('applies the scenario listening-context adjustment', () => {
    const a = analyseMessage(draft);
    expect(a.contextAdjustedScore).toBe(
      Math.max(0, Math.min(100, a.predictedScore + defaultScenario.contextModifier)),
    );
  });

  it('produces a reaction for every persona, and more positive reactions after improvement', () => {
    const before = analyseMessage(draft);
    const after = analyseMessage({ ...draft, text: defaultScenario.improvedText });
    expect(before.personaReactions).toHaveLength(8);
    expect(after.personaReactions).toHaveLength(8);
    const positives = (r: typeof before) =>
      r.personaReactions.filter((p) => p.status === 'positive').length;
    expect(positives(after)).toBeGreaterThan(positives(before));
  });

  it('flags pressure wording and blame language as risks', () => {
    const risky = analyseMessage({
      ...draft,
      text: 'Urgent: residents must act immediately. This failure is the fault of those who refuse to comply. Last chance.',
    });
    expect(risky.signals.find((s) => s.id === 'urgency')?.present).toBe(true);
    expect(risky.signals.find((s) => s.id === 'blame')?.present).toBe(true);
    expect(risky.recommendationStatus).toBe('rethink-and-reframe');
  });
});

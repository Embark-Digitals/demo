import { describe, expect, it } from 'vitest';
import { scenarios } from '../data/scenarios';
import { analyseMessage } from '../utils/analysis';
import { initialDraft } from '../app/store';

describe('seeded demo scenarios', () => {
  it('provides ten complete named scenarios', () => {
    expect(scenarios).toHaveLength(10);
    const ids = scenarios.map((s) => s.id);
    expect(new Set(ids).size).toBe(10);
    for (const s of scenarios) {
      expect(s.name.length).toBeGreaterThan(5);
      expect(s.draftText.length).toBeGreaterThan(40);
      expect(s.improvedText.length).toBeGreaterThan(s.draftText.length);
      expect(s.contextNote.length).toBeGreaterThan(20);
    }
  });

  it('includes the crisis and misinformation presets', () => {
    const ids = scenarios.map((s) => s.id);
    for (const required of [
      'graduate-skills',
      'community-safety',
      'service-access',
      'small-business',
      'education-registration',
      'reputation-crisis',
      'broadcast-misinformation',
      'positive-community',
      'stakeholder-opposition',
      'influencer-spike',
    ]) {
      expect(ids).toContain(required);
    }
  });

  it('every scenario rewrite scores materially higher than its draft', () => {
    for (const s of scenarios) {
      const draft = { ...initialDraft(s.id) };
      const before = analyseMessage(draft);
      const after = analyseMessage({ ...draft, text: s.improvedText });
      expect(
        after.contextAdjustedScore,
        `${s.id}: expected improvement (draft ${before.contextAdjustedScore} → rewrite ${after.contextAdjustedScore})`,
      ).toBeGreaterThan(before.contextAdjustedScore + 10);
    }
  });

  it('every scenario rewrite reaches approve-and-proceed; no draft does', () => {
    for (const s of scenarios) {
      const draft = { ...initialDraft(s.id) };
      const before = analyseMessage(draft);
      const after = analyseMessage({ ...draft, text: s.improvedText });
      expect(after.recommendationStatus, `${s.id} rewrite should approve`).toBe(
        'approve-and-proceed',
      );
      expect(before.recommendationStatus, `${s.id} draft should not approve`).not.toBe(
        'approve-and-proceed',
      );
    }
  });

  it('crisis-style drafts trigger the rethink band', () => {
    const crisis = scenarios.find((s) => s.id === 'reputation-crisis')!;
    const result = analyseMessage({ ...initialDraft(crisis.id) });
    expect(result.recommendationStatus).toBe('rethink-and-reframe');
    expect(result.signals.find((sig) => sig.id === 'blame')?.present).toBe(true);
  });
});

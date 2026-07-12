import { describe, expect, it } from 'vitest';
import {
  getArticle,
  getBroadcast,
  getCampaign,
  getPost,
  getStakeholder,
  getTranscript,
  resolveRecord,
} from '../services/enterprise/demoDataEngine';
import { LOGICAL_COUNTS } from '../services/enterprise/universe';
import { parseQuery, search } from '../services/enterprise/searchIndex';
import { mentionsByDay, reputationByMonth, sentimentByDay } from '../services/enterprise/aggregates';
import { generateInsight } from '../services/enterprise/aiInsight';
import { demoReducer, initialState, type DemoState } from '../app/store';

describe('seeded demo data engine', () => {
  it('generates identical records for the same index, even after cache eviction', () => {
    const before = JSON.stringify(getPost(3));
    // Force the bounded cache to evict index 3.
    for (let i = 100; i < 4300; i++) getPost(i);
    expect(JSON.stringify(getPost(3))).toBe(before);
  });

  it('produces stable ids and valid relationships', () => {
    const post = getPost(7);
    expect(post.id).toBe('post-7');
    if (post.campaignId) {
      expect(getCampaign(Number(post.campaignId.slice(4))).id).toBe(post.campaignId);
    }
    const article = getArticle(11);
    expect(article.journalistId).toMatch(/^jrn-/);
    const stk = getStakeholder(42);
    expect(stk.influence).toBeGreaterThanOrEqual(0);
    expect(stk.influence).toBeLessThanOrEqual(100);
  });

  it('resolves any record id back to its record (evidence linkage)', () => {
    expect(resolveRecord('post-12')?.kind).toBe('post');
    expect(resolveRecord('brd-4')?.kind).toBe('broadcast');
    expect(resolveRecord('inf-9')?.kind).toBe('influencer');
    expect(resolveRecord('nonsense')).toBeNull();
  });

  it('declares an enterprise-scale logical universe without materialising it', () => {
    expect(LOGICAL_COUNTS.posts).toBeGreaterThanOrEqual(100_000);
    expect(LOGICAL_COUNTS.articles).toBeGreaterThanOrEqual(25_000);
    expect(LOGICAL_COUNTS.broadcasts).toBeGreaterThanOrEqual(10_000);
    expect(LOGICAL_COUNTS.stakeholders).toBeGreaterThanOrEqual(20_000);
  });

  it('generates deterministic broadcast transcripts', () => {
    const a = getTranscript(5);
    const b = getTranscript(5);
    expect(a).toEqual(b);
    expect(a.length).toBeGreaterThan(5);
    expect(getBroadcast(5).id).toBe('brd-5');
  });
});

describe('enterprise search', () => {
  const baseFilters = { categories: [], sort: 'relevance' as const };

  it('parses boolean queries', () => {
    const q = parseQuery('skills AND access NOT rumour OR jobs "application process"');
    expect(q.must).toContain('skills');
    expect(q.must).toContain('access');
    expect(q.not).toContain('rumour');
    expect(q.should).toContain('jobs');
    expect(q.phrases).toContain('application process');
  });

  it('finds records across categories and reports honest extrapolated totals', () => {
    const result = search('application', baseFilters);
    expect(result.hits.length).toBeGreaterThan(0);
    expect(result.total).toBeGreaterThanOrEqual(result.hits.length);
    expect(result.facets.length).toBeGreaterThan(0);
  });

  it('NOT terms exclude matches', () => {
    const withTerm = search('community', baseFilters);
    const excluded = search('community NOT community', baseFilters);
    expect(withTerm.hits.length).toBeGreaterThan(0);
    expect(excluded.hits.length).toBe(0);
  });

  it('returns a genuine zero-result set for gibberish', () => {
    const result = search('zxqvywk', baseFilters);
    expect(result.hits).toHaveLength(0);
    expect(result.total).toBe(0);
  });

  it('applies sentiment and province filters', () => {
    const result = search('', { categories: ['posts'], sentiment: 'concerned', province: 'Gauteng' });
    expect(result.hits.length).toBeGreaterThan(0);
    for (const hit of result.hits) {
      expect('sentiment' in hit && hit.sentiment).toBe('concerned');
      expect('province' in hit && hit.province).toBe('Gauteng');
    }
  });

  it('is deterministic for the same query', () => {
    const a = search('deadline documents', baseFilters);
    const b = search('deadline documents', baseFilters);
    expect(a.hits.map((h) => h.id)).toEqual(b.hits.map((h) => h.id));
  });
});

describe('analytics aggregation', () => {
  it('produces deterministic series of the requested length', () => {
    expect(mentionsByDay(30)).toEqual(mentionsByDay(30));
    expect(mentionsByDay(30)).toHaveLength(30);
    expect(reputationByMonth(120)).toHaveLength(120); // ten years, 120 points not 124 800 records
    const sent = sentimentByDay(7)[6];
    expect(sent.positive + sent.neutral + sent.concerned).toBe(100);
  });

  it('nudges only the latest point when the simulation advances', () => {
    const idle = mentionsByDay(7, 0);
    const advanced = mentionsByDay(7, 120);
    expect(advanced[6].value).toBeGreaterThan(idle[6].value);
    expect(advanced.slice(0, 6)).toEqual(idle.slice(0, 6));
  });
});

describe('AI insight simulation', () => {
  it('varies with context but stays deterministic', () => {
    const a = generateInsight({ module: 'listening', topicId: 'jobs-skills' });
    const b = generateInsight({ module: 'listening', topicId: 'jobs-skills' });
    const c = generateInsight({ module: 'media', topicId: 'service-delivery' });
    expect(a).toEqual(b);
    expect(a.body.join(' ')).not.toEqual(c.body.join(' '));
    expect(['low', 'moderate', 'high']).toContain(a.confidence);
    expect(a.assumptions.length).toBeGreaterThan(0);
  });
});

describe('enterprise store slice', () => {
  it('ticks the clock only while running and pauses cleanly', () => {
    let state: DemoState = demoReducer(initialState, {
      type: 'clock-set',
      patch: { running: true, speed: 'x20' },
    });
    state = demoReducer(state, { type: 'clock-tick', minutes: 20 });
    expect(state.enterprise.clock.simMinutes).toBe(20);
    state = demoReducer(state, { type: 'clock-set', patch: { running: false } });
    state = demoReducer(state, { type: 'clock-tick', minutes: 20 });
    expect(state.enterprise.clock.simMinutes).toBe(20);
  });

  it('manages alert workflow states with audit events', () => {
    let state = demoReducer(initialState, { type: 'alert-state', id: 'alr-1', state: 'acknowledged' });
    state = demoReducer(state, { type: 'alert-state', id: 'alr-1', state: 'resolved' });
    expect(state.enterprise.alertStates['alr-1']).toBe('resolved');
    expect(state.audit.some((e) => e.action === 'Alert resolved')).toBe(true);
  });

  it('saves searches and records history', () => {
    let state = demoReducer(initialState, {
      type: 'save-search',
      name: 'Application questions',
      query: 'application AND documents',
      categories: ['posts'],
    });
    state = demoReducer(state, { type: 'record-search', query: 'deadline' });
    expect(state.enterprise.savedSearches[0].name).toBe('Application questions');
    expect(state.enterprise.searchHistory[0]).toBe('deadline');
  });

  it('creates, archives and restores campaigns', () => {
    const campaign = { ...getCampaign(0), id: 'cmp-user-1', name: 'My Campaign', userCreated: true };
    let state = demoReducer(initialState, { type: 'create-campaign', campaign });
    expect(state.enterprise.userCampaigns[0].id).toBe('cmp-user-1');
    state = demoReducer(state, { type: 'set-campaign-archived', id: 'cmp-3', archived: true });
    expect(state.enterprise.archivedCampaignIds).toContain('cmp-3');
    state = demoReducer(state, { type: 'set-campaign-archived', id: 'cmp-3', archived: false });
    expect(state.enterprise.archivedCampaignIds).not.toContain('cmp-3');
  });

  it('reset restores the exact enterprise baseline', () => {
    let state = demoReducer(initialState, { type: 'clock-set', patch: { running: true } });
    state = demoReducer(state, { type: 'clock-tick', minutes: 500 });
    state = demoReducer(state, { type: 'toggle-watchlist', id: 'stk-1' });
    state = demoReducer(state, { type: 'dashboard-widgets', widgets: ['kpis'] });
    state = demoReducer(state, { type: 'reset' });
    expect(state.enterprise).toEqual(initialState.enterprise);
  });

  it('persists settings changes with an audit trail entry', () => {
    const state = demoReducer(initialState, {
      type: 'update-settings',
      patch: { notificationRule: 'risk-only' },
    });
    expect(state.enterprise.settings.notificationRule).toBe('risk-only');
    expect(state.audit.some((e) => e.action === 'Settings changed')).toBe(true);
  });
});

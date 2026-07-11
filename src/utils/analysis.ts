import type {
  AnalysisSignal,
  MessageAnalysis,
  MessageDraft,
  PersonaReaction,
  Recommendation,
  ReceptionStatus,
  ScoreDimension,
} from '../types/domain';
import { personas, personaReactionCopy } from '../data/personas';
import { getScenario } from '../data/scenarios';

/**
 * DEMO HEURISTIC — not a production model.
 *
 * This engine applies transparent, deterministic writing rules
 * (presence of a date, eligibility detail, a concrete call to action,
 * a named channel, required documents, inclusive wording, tone and
 * length) to produce illustrative scores. The same input always yields
 * the same output. In production these rules would be replaced by
 * calibrated models grounded in real listening data.
 */

const MONTHS =
  'January|February|March|April|May|June|July|August|September|October|November|December';

interface SignalDef {
  id: string;
  label: string;
  effect: 'positive' | 'negative';
  weight: number;
  test: (text: string) => boolean;
}

const clamp = (n: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, n));

const wordCount = (text: string) => text.trim().split(/\s+/).filter(Boolean).length;

const avgSentenceLength = (text: string) => {
  const sentences = text
    .split(/[.!?]+/)
    .map((s) => s.trim())
    .filter(Boolean);
  if (sentences.length === 0) return 0;
  return wordCount(text) / sentences.length;
};

const signalDefs: SignalDef[] = [
  {
    id: 'date',
    label: 'Names a concrete date or deadline',
    effect: 'positive',
    weight: 10,
    test: (t) => new RegExp(`\\b\\d{1,2}\\s+(${MONTHS})\\b|\\b(${MONTHS})\\s+\\d{1,2}\\b|\\b\\d{2}:\\d{2}\\b`, 'i').test(t),
  },
  {
    id: 'eligibility',
    label: 'States who qualifies (eligibility detail)',
    effect: 'positive',
    weight: 12,
    test: (t) =>
      /(qualif|criteri|requirement|degree|diploma|under \d{2}|aged \d|open to|last five years|accredited)/i.test(
        t,
      ),
  },
  {
    id: 'cta',
    label: 'Gives a concrete call to action',
    effect: 'positive',
    weight: 11,
    test: (t) =>
      /(apply (online|at|via|through|today)|start your application|visit|register at|call (the|0)|save the|check the|book)/i.test(
        t,
      ),
  },
  {
    id: 'channel',
    label: 'Names an application or contact channel',
    effect: 'positive',
    weight: 9,
    test: (t) =>
      /(portal|website|online at|centre|center|office|helpline|toll-free|whatsapp|0800|www\.|\.za)/i.test(
        t,
      ),
  },
  {
    id: 'documents',
    label: 'Lists required supporting documents',
    effect: 'positive',
    weight: 8,
    test: (t) => /(document|certified|id document|transcript|cv\b|proof of)/i.test(t),
  },
  {
    id: 'inclusive',
    label: 'Uses inclusive, supportive wording',
    effect: 'positive',
    weight: 7,
    test: (t) =>
      /(everyone|all provinces|no .{0,24}(needs to miss|left behind)|welcome|regardless|including those|support staff|help with)/i.test(
        t,
      ),
  },
  {
    id: 'clarity',
    label: 'Reads clearly (short sentences, no vague wording)',
    effect: 'positive',
    weight: 8,
    test: (t) =>
      avgSentenceLength(t) > 0 &&
      avgSentenceLength(t) <= 26 &&
      !/(\bsoon\b|\bvarious\b|\betc\.?\b|\bsome\b|\bcertain\b|relevant stakeholders|may be affected)/i.test(
        t,
      ),
  },
  {
    id: 'length',
    label: 'Long enough to carry the essentials (roughly 30–160 words)',
    effect: 'positive',
    weight: 6,
    test: (t) => wordCount(t) >= 30 && wordCount(t) <= 160,
  },
  {
    id: 'urgency',
    label: 'Leans on pressure words instead of information',
    effect: 'negative',
    weight: 8,
    test: (t) => (t.match(/(urgent|immediately|urged|last chance|final warning|must act)/gi) ?? []).length >= 2,
  },
  {
    id: 'blame',
    label: 'Contains blame-oriented language',
    effect: 'negative',
    weight: 10,
    test: (t) => /(fail(ed|ure)|blame|fault|lazy|refuse|negligen)/i.test(t),
  },
];

export interface SignalReport {
  signals: AnalysisSignal[];
  has: (id: string) => boolean;
}

export function detectSignals(text: string): SignalReport {
  const signals = signalDefs.map((def) => ({
    id: def.id,
    label: def.label,
    present: def.test(text),
    effect: def.effect,
    weight: def.weight,
  }));
  const map = new Map(signals.map((s) => [s.id, s.present]));
  return { signals, has: (id) => map.get(id) === true };
}

function buildDimensions(r: SignalReport): ScoreDimension[] {
  const p = (id: string, v: number) => (r.has(id) ? v : 0);
  const n = (id: string, v: number) => (r.has(id) ? v : 0);

  const clarity = clamp(
    30 + p('clarity', 15) + p('date', 8) + p('cta', 12) + p('channel', 10) + p('documents', 10) + p('eligibility', 10) - n('urgency', 8),
    5,
    95,
  );
  const trust = clamp(
    35 +
      p('documents', 10) +
      p('eligibility', 15) +
      p('channel', 10) +
      p('date', 10) +
      (!r.has('blame') && !r.has('urgency') ? 5 : 0) -
      n('blame', 20) -
      n('urgency', 10),
    5,
    95,
  );
  const relevance = clamp(45 + p('eligibility', 15) + p('date', 10) + p('cta', 10), 5, 95);
  const inclusivity = clamp(30 + p('inclusive', 30) + p('channel', 15) + p('eligibility', 10), 5, 95);
  const emotion = clamp(
    40 + p('inclusive', 15) + p('cta', 10) + (r.has('inclusive') && r.has('channel') ? 10 : 0) - n('urgency', 15) - n('blame', 20),
    5,
    95,
  );
  const shareability = clamp(
    35 + p('cta', 15) + p('date', 10) + p('documents', 10) + p('length', 10) - (r.has('length') ? 0 : 5),
    5,
    95,
  );
  const positives = [clarity, trust, relevance, inclusivity, emotion, shareability];
  const mean = positives.reduce((a, b) => a + b, 0) / positives.length;
  const risk = clamp(96 - Math.round(mean) + n('urgency', 8) + n('blame', 10), 8, 92);

  return [
    { id: 'clarity', label: 'Clarity', score: clarity, note: noteFor(clarity, 'clarity') },
    { id: 'trust', label: 'Trust', score: trust, note: noteFor(trust, 'trust') },
    { id: 'relevance', label: 'Relevance', score: relevance, note: noteFor(relevance, 'relevance') },
    {
      id: 'inclusivity',
      label: 'Inclusivity',
      score: inclusivity,
      note: noteFor(inclusivity, 'inclusivity'),
    },
    { id: 'emotion', label: 'Emotional impact', score: emotion, note: noteFor(emotion, 'emotion') },
    {
      id: 'shareability',
      label: 'Shareability',
      score: shareability,
      note: noteFor(shareability, 'shareability'),
    },
    { id: 'risk', label: 'Risk', score: risk, note: noteFor(100 - risk, 'risk') },
  ];
}

function noteFor(score: number, dim: string): string {
  const notes: Record<string, [string, string, string]> = {
    clarity: [
      'Key practical details are missing or vague.',
      'Understandable, but readers must fill gaps themselves.',
      'Concrete, specific and easy to act on.',
    ],
    trust: [
      'Lacks the verifiable detail sceptical readers look for.',
      'Credible tone, but thin on checkable specifics.',
      'Specific and verifiable — supports credibility.',
    ],
    relevance: [
      'Audiences may not see themselves in this message.',
      'Relevant to core audiences; edges are unclear.',
      'Clearly relevant to the intended audiences.',
    ],
    inclusivity: [
      'Offline and rural audiences are not addressed.',
      'Broadly inclusive, with room to name more access routes.',
      'Names multiple access routes and support options.',
    ],
    emotion: [
      'Tone reads as administrative rather than inviting.',
      'Neutral tone — neither motivating nor off-putting.',
      'Encouraging, reassuring tone without overpromising.',
    ],
    shareability: [
      'Little here for communities to forward or quote.',
      'Shareable with effort; a checklist would travel further.',
      'Contains quotable, forwardable practical detail.',
    ],
    risk: [
      'High chance of confusion, queries and negative framing.',
      'Moderate residual risk — monitor early responses.',
      'Low residual risk under current conditions.',
    ],
  };
  const [low, mid, high] = notes[dim];
  return score < 50 ? low : score < 75 ? mid : high;
}

function reactionFor(personaIndex: number, r: SignalReport): PersonaReaction {
  const persona = personas[personaIndex];
  const cared = persona.caresAbout;
  const hits = cared.filter((id) => r.has(id)).length;
  let ratio = cared.length === 0 ? 0 : hits / cared.length;
  if (r.has('blame') || r.has('urgency')) ratio = Math.max(0, ratio - 0.25);

  const status: ReceptionStatus = ratio >= 0.75 ? 'positive' : ratio >= 0.45 ? 'neutral' : 'concerned';
  const copy = personaReactionCopy[persona.id][status];

  return {
    personaId: persona.id,
    status,
    confidence: ratio >= 0.75 || ratio <= 0.25 ? 'high' : 'moderate',
    riskLevel:
      status === 'concerned' ? (ratio <= 0.25 ? 'high' : 'medium') : status === 'neutral' ? 'medium' : 'low',
    reaction: copy.reaction,
    objection: copy.objection,
    improvement: copy.improvement,
  };
}

function recommendationsFrom(r: SignalReport, draft: MessageDraft): {
  quickWins: Recommendation[];
  tradeOffs: Recommendation[];
  risks: Recommendation[];
} {
  const quickWins: Recommendation[] = [];
  const tradeOffs: Recommendation[] = [];
  const risks: Recommendation[] = [];

  if (!r.has('eligibility'))
    quickWins.push({
      id: 'qw-eligibility',
      kind: 'quick-win',
      title: 'State who qualifies',
      detail:
        'Name the qualification categories and age range. Eligibility questions are the single biggest driver of confusion in the mock listening data.',
    });
  if (!r.has('channel'))
    quickWins.push({
      id: 'qw-channel',
      kind: 'quick-win',
      title: 'Name the application channel',
      detail: 'Point to the portal and physical centres so both online and offline audiences can act.',
    });
  if (!r.has('documents'))
    quickWins.push({
      id: 'qw-documents',
      kind: 'quick-win',
      title: 'List required documents',
      detail:
        'A short documents checklist prevents repeat visits and travels well in community WhatsApp groups.',
    });
  if (!r.has('cta'))
    quickWins.push({
      id: 'qw-cta',
      kind: 'quick-win',
      title: 'Close with a clear call to action',
      detail: 'End with a single, direct instruction such as “Start your application today.”',
    });
  if (!r.has('inclusive'))
    quickWins.push({
      id: 'qw-inclusive',
      kind: 'quick-win',
      title: 'Add inclusive access wording',
      detail:
        'Acknowledge rural and offline audiences explicitly — name in-person support and provincial coverage.',
    });
  if (quickWins.length === 0)
    quickWins.push({
      id: 'qw-maintain',
      kind: 'quick-win',
      title: 'Maintain this structure',
      detail:
        'The message carries date, eligibility, channel, documents and a clear call to action. Keep this structure for follow-up messages.',
    });

  tradeOffs.push(
    {
      id: 'to-length',
      kind: 'trade-off',
      title: 'Detail versus brevity',
      detail: r.has('length')
        ? 'Current length balances completeness with readability. Cutting detail would raise questions; adding more would hurt forwarding.'
        : 'Adding the missing detail lengthens the message. Accept a longer message here — the clarity gain outweighs the length cost.',
    },
    {
      id: 'to-channels',
      kind: 'trade-off',
      title: 'Broad reach versus targeted channels',
      detail: `Broadcasting widely raises awareness but dilutes the ${draft.audiences.length > 0 ? draft.audiences[0].toLowerCase() : 'core'} focus. Recommended mix keeps community radio and WhatsApp at the centre.`,
    },
  );

  if (r.has('urgency'))
    risks.push({
      id: 'risk-urgency',
      kind: 'risk',
      title: 'Pressure wording may read as alarmist',
      detail:
        'Multiple urgency words without practical steps tend to raise anxiety and downstream complaints rather than action.',
    });
  if (r.has('blame'))
    risks.push({
      id: 'risk-blame',
      kind: 'risk',
      title: 'Blame-oriented language detected',
      detail: 'Wording that assigns fault invites defensive and hostile responses. Reframe neutrally.',
    });
  if (!r.has('eligibility') || !r.has('channel'))
    risks.push({
      id: 'risk-confusion',
      kind: 'risk',
      title: 'Confusion risk at service points',
      detail:
        'Messages that announce deadlines without process detail redirect the burden to front-line staff and generate negative coverage.',
    });
  if (risks.length === 0)
    risks.push({
      id: 'risk-monitor',
      kind: 'risk',
      title: 'Residual risk is low — keep monitoring',
      detail:
        'No structural risks detected by the demo rules. Watch early responses for questions the message has not anticipated.',
    });

  return { quickWins, tradeOffs, risks };
}

/** Analyse a draft. Pure and deterministic: same draft in, same analysis out. */
export function analyseMessage(draft: MessageDraft): MessageAnalysis {
  const scenario = getScenario(draft.scenarioId);
  const report = detectSignals(draft.text);
  const dimensions = buildDimensions(report);

  const positiveDims = dimensions.filter((d) => d.id !== 'risk');
  const predictedScore = Math.round(
    positiveDims.reduce((sum, d) => sum + d.score, 0) / positiveDims.length,
  );
  const contextAdjustedScore = clamp(predictedScore + scenario.contextModifier, 0, 100);

  const recommendationStatus =
    contextAdjustedScore >= 75
      ? 'approve-and-proceed'
      : contextAdjustedScore >= 40
        ? 'refine-and-improve'
        : 'rethink-and-reframe';

  const confidence =
    draft.text.trim().length < 40
      ? 'low'
      : Math.abs(contextAdjustedScore - 57) >= 20
        ? 'high'
        : 'moderate';

  const personaReactions = personas.map((_, i) => reactionFor(i, report));
  const positive = personaReactions.filter((p) => p.status === 'positive');
  const concerned = personaReactions.filter((p) => p.status === 'concerned');

  const { quickWins, tradeOffs, risks } = recommendationsFrom(report, draft);

  const missing = report.signals.filter((s) => s.effect === 'positive' && !s.present).length;
  const summary =
    recommendationStatus === 'approve-and-proceed'
      ? `The message tests strongly across the synthetic panel (${positive.length} of ${personaReactions.length} personas respond positively). It carries the practical detail audiences ask for and residual risk is low. Recommended for human review.`
      : recommendationStatus === 'refine-and-improve'
        ? `The message lands with some segments but leaves ${missing} of ${report.signals.filter((s) => s.effect === 'positive').length} practical elements unaddressed. ${concerned.length} personas raise objections that a targeted rewrite can resolve before review.`
        : `As drafted, the message is likely to generate more questions than action. ${concerned.length} of ${personaReactions.length} personas react with concern. A structural rewrite is recommended before this proceeds.`;

  return {
    predictedScore,
    contextAdjustedScore,
    confidence,
    recommendationStatus,
    dimensions,
    summary,
    quickWins,
    tradeOffs,
    risks,
    positiveAudiences:
      positive.length > 0
        ? positive.map((p) => personas.find((x) => x.id === p.personaId)?.segment ?? '')
        : ['None yet — revision recommended'],
    revisionAudiences:
      concerned.length > 0
        ? concerned.map((p) => personas.find((x) => x.id === p.personaId)?.segment ?? '')
        : ['None — all segments respond at neutral or better'],
    recommendedChannels: scenario.channels,
    recommendedTiming:
      'Weekday mornings 09:00–11:00, with a community-radio repeat on Saturday morning (illustrative).',
    recommendedRewrite: scenario.improvedText,
    signals: report.signals,
    personaReactions,
  };
}

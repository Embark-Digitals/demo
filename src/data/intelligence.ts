import type {
  Alert,
  CalibrationComparison,
  ChannelSlice,
  IntelligenceMetric,
  RegionSlice,
  SentimentPoint,
  Topic,
} from '../types/domain';

/**
 * Hand-authored mock listening data. Deterministic: the monitoring
 * simulation advances through `extensionDays` one step at a time.
 */

export const overviewMetrics: IntelligenceMetric[] = [
  {
    id: 'mentions',
    label: 'Mention volume (7 days)',
    value: '18.4K',
    delta: '+12%',
    trend: 'up',
    upIsGood: true,
    description: 'Total tracked mentions across monitored public channels.',
  },
  {
    id: 'sov',
    label: 'Share of voice',
    value: '38%',
    delta: '+4 pts',
    trend: 'up',
    upIsGood: true,
    description: 'Share of the topic conversation attributable to the programme.',
  },
  {
    id: 'engagement',
    label: 'Engagement',
    value: '96.2K',
    delta: '+8%',
    trend: 'up',
    upIsGood: true,
    description: 'Interactions on programme-related public content.',
  },
  {
    id: 'sentiment-shift',
    label: 'Sentiment shift',
    value: '+6 pts',
    delta: 'vs last 7 days',
    trend: 'up',
    upIsGood: true,
    description: 'Movement in net positive sentiment week on week.',
  },
  {
    id: 'audience',
    label: 'Audience growth',
    value: '5.1K',
    delta: '+3%',
    trend: 'up',
    upIsGood: true,
    description: 'New followers and subscribers across official channels.',
  },
  {
    id: 'confidence',
    label: 'Communication confidence',
    value: '72 / 100',
    delta: '+5',
    trend: 'up',
    upIsGood: true,
    description: 'Composite of clarity, trust and consistency indicators from recent messages.',
  },
];

/** Base 7-day series (indices 0–6). */
export const baseSentimentSeries: SentimentPoint[] = [
  { day: 'Mon', positive: 46, neutral: 34, concerned: 20, mentions: 2100, shareOfVoice: 33 },
  { day: 'Tue', positive: 47, neutral: 33, concerned: 20, mentions: 2320, shareOfVoice: 34 },
  { day: 'Wed', positive: 45, neutral: 33, concerned: 22, mentions: 2740, shareOfVoice: 35 },
  { day: 'Thu', positive: 49, neutral: 31, concerned: 20, mentions: 2510, shareOfVoice: 36 },
  { day: 'Fri', positive: 52, neutral: 30, concerned: 18, mentions: 2890, shareOfVoice: 37 },
  { day: 'Sat', positive: 54, neutral: 29, concerned: 17, mentions: 2640, shareOfVoice: 38 },
  { day: 'Sun', positive: 55, neutral: 29, concerned: 16, mentions: 3180, shareOfVoice: 38 },
];

/** Days revealed by “Simulate next day”, in order. */
export const extensionDays: SentimentPoint[] = [
  { day: 'Mon +1', positive: 58, neutral: 27, concerned: 15, mentions: 3560, shareOfVoice: 40 },
  { day: 'Tue +1', positive: 61, neutral: 26, concerned: 13, mentions: 3940, shareOfVoice: 42 },
  { day: 'Wed +1', positive: 63, neutral: 25, concerned: 12, mentions: 3720, shareOfVoice: 43 },
  { day: 'Thu +1', positive: 62, neutral: 26, concerned: 12, mentions: 3480, shareOfVoice: 43 },
];

export const topics: Topic[] = [
  { id: 'jobs', label: 'Jobs & skills', share: 31, sentiment: 'positive' },
  { id: 'applications', label: 'Application process', share: 24, sentiment: 'mixed', emerging: true },
  { id: 'education', label: 'Education quality', share: 17, sentiment: 'positive' },
  { id: 'service', label: 'Service delivery', share: 12, sentiment: 'concerned' },
  { id: 'connectivity', label: 'Data & connectivity costs', share: 9, sentiment: 'concerned', emerging: true },
  { id: 'community', label: 'Community projects', share: 7, sentiment: 'positive' },
];

export const alerts: Alert[] = [
  {
    id: 'a1',
    severity: 'watch',
    title: 'Questions rising about application steps',
    detail:
      'Mock listening shows a growing cluster of “how do I apply?” questions in graduate forums.',
    minutesAgo: 12,
  },
  {
    id: 'a2',
    severity: 'opportunity',
    title: 'Positive conversation in education communities',
    detail: 'Lecturer and student groups are amplifying skills-programme content this week.',
    minutesAgo: 38,
  },
  {
    id: 'a3',
    severity: 'risk',
    title: 'Misinformation: “programme is invitation-only”',
    detail:
      'A false claim that applications are closed to the public is circulating in two provinces.',
    minutesAgo: 64,
  },
  {
    id: 'a4',
    severity: 'info',
    title: 'Weekly intelligence brief ready',
    detail: 'Seven-day summary of sentiment, topics and recommended next actions is available.',
    minutesAgo: 180,
  },
];

export const regions: RegionSlice[] = [
  { region: 'Gauteng', share: 29 },
  { region: 'KwaZulu-Natal', share: 19 },
  { region: 'Western Cape', share: 15 },
  { region: 'Eastern Cape', share: 12 },
  { region: 'Limpopo', share: 9 },
  { region: 'Other provinces', share: 16 },
];

export const channelMix: ChannelSlice[] = [
  { channel: 'Social platforms', share: 44 },
  { channel: 'Community radio', share: 21 },
  { channel: 'News & media', share: 18 },
  { channel: 'Forums & groups', share: 11 },
  { channel: 'Public submissions', share: 6 },
];

export const intelligenceBrief = {
  title: 'Weekly intelligence brief',
  period: 'Last 7 days — illustrative',
  points: [
    'Net sentiment improved 6 points, led by jobs and education conversations.',
    'The application process is an emerging topic: questions outnumber answers three to one.',
    'One misinformation narrative (“invitation-only”) needs a factual, calm correction.',
    'Rural connectivity costs are shaping how application instructions should be phrased.',
  ],
  nextAction:
    'Strengthen outreach on application steps and correct the invitation-only claim through trusted community channels.',
};

/**
 * Illustrative predicted-versus-observed comparison used by the learning
 * loop view. Observed values are authored demo data, not measurements.
 */
export const calibrationBase: CalibrationComparison[] = [
  {
    dimension: 'Overall reception',
    predicted: 88,
    observed: 84,
    varianceNote:
      'Observed response tracked prediction closely; slight dip in one province with connectivity constraints.',
  },
  {
    dimension: 'Clarity',
    predicted: 90,
    observed: 89,
    varianceNote: 'Step-by-step instructions were quoted verbatim in community groups.',
  },
  {
    dimension: 'Trust',
    predicted: 84,
    observed: 78,
    varianceNote:
      'Trust lagged prediction where the earlier “invitation-only” misinformation had circulated.',
  },
  {
    dimension: 'Shareability',
    predicted: 82,
    observed: 87,
    varianceNote:
      'WhatsApp forwarding outperformed prediction — the documents checklist proved highly shareable.',
  },
];

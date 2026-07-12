/**
 * AIInsightService — synthetic AI outputs.
 *
 * Deterministic templates + seeded variation keyed to the current
 * context (module, topic, campaign, simulated time). No model is called;
 * every output is labelled as synthetic, carries confidence, evidence
 * coverage and assumptions, and never exposes hidden reasoning.
 */

import type { AIInsight } from '../../types/enterprise';
import { hashString, mulberry32, pick } from './seed';
import { getCampaign, topicLabel } from './demoDataEngine';

export interface InsightContext {
  module:
    | 'listening'
    | 'media'
    | 'broadcast'
    | 'stakeholder'
    | 'influencer'
    | 'campaign'
    | 'executive'
    | 'report'
    | 'alert';
  topicId?: string;
  campaignId?: string | null;
  recordName?: string;
  simMinutes?: number;
}

const NEXT_ACTIONS = [
  'Prioritise a plain-language explainer on the application steps.',
  'Brief community-radio partners before the weekend talk shows.',
  'Prepare a calm, factual correction for the circulating claim.',
  'Schedule stakeholder check-ins in the two most affected provinces.',
  'Repeat the documents checklist across WhatsApp channels.',
  'Move the next update to a weekday morning slot for better pickup.',
] as const;

const RISK_NOTES = [
  'Unanswered process questions are compounding into frustration.',
  'A vague official response would feed the misinformation narrative.',
  'Rural connectivity costs limit reach of online-only instructions.',
  'Critical media framing rises when detail is thin.',
] as const;

export function generateInsight(ctx: InsightContext): AIInsight {
  const key = `${ctx.module}|${ctx.topicId ?? ''}|${ctx.campaignId ?? ''}|${ctx.recordName ?? ''}|${Math.floor((ctx.simMinutes ?? 0) / 60)}`;
  const rnd = mulberry32(hashString(key));
  const topic = ctx.topicId ? topicLabel(ctx.topicId).toLowerCase() : 'the monitored conversation';
  // Only seeded campaign ids (cmp-<n>) resolve to engine records; user-created
  // campaigns (cmp-user-<ts>) fall back to generic campaign language.
  const seededMatch = ctx.campaignId?.match(/^cmp-(\d+)$/);
  const campaign = seededMatch ? getCampaign(Number(seededMatch[1])) : null;

  const body: string[] = [];
  switch (ctx.module) {
    case 'executive':
      body.push(
        `Overall position is stable-to-improving: sentiment on ${topic} is trending upward while question volume about the application process remains the main drag on confidence.`,
        `The strongest opportunity this period is practical clarity — messages that name steps, documents and channels outperform slogans across every simulated segment.`,
      );
      break;
    case 'listening':
      body.push(
        `Conversation about ${topic} is driven by practical questions rather than opposition. Question-to-answer ratio in the simulated feed is roughly three to one.`,
        `Amplification clusters around community forums and WhatsApp forwards; tone follows whichever answer arrives first.`,
      );
      break;
    case 'media':
      body.push(
        `Coverage of ${topic} skews factual, with critical framing concentrated in outlets whose fictional correspondents focus on delivery gaps.`,
        `Editorial risk is highest when official comment lags a developing story by more than a simulated news cycle.`,
      );
      break;
    case 'broadcast':
      body.push(
        `Talk-format segments on ${topic} are dominated by caller questions about eligibility and documents.`,
        `Presenters echo whichever practical detail is available — supplying it early shapes the whole segment.`,
      );
      break;
    case 'stakeholder':
      body.push(
        `${ctx.recordName ?? 'This stakeholder'} responds best to specific, verifiable programme detail delivered before public announcements.`,
        `Engagement history in the simulation shows trust rising after direct briefings and falling after surprises.`,
      );
      break;
    case 'influencer':
      body.push(
        `${ctx.recordName ?? 'This creator'} amplifies practical, checkable content and avoids partisan framing — alignment is strongest on ${topic}.`,
        `Suitability depends on brand-safety review; simulated authenticity indicators are within the acceptable band.`,
      );
      break;
    case 'campaign':
      body.push(
        `${campaign?.name ?? 'The campaign'} is performing ${campaign && campaign.performance >= 70 ? 'above' : 'near'} its illustrative benchmark; the weakest dimension is reach into low-connectivity districts.`,
        `Reweighting toward community radio and printed ward notices is the highest-leverage adjustment in the simulation.`,
      );
      break;
    case 'report':
      body.push(
        `This report period shows improving sentiment, rising share of voice and one unresolved misinformation narrative on ${topic}.`,
        `Findings are assembled from the same simulated records visible in the connected modules.`,
      );
      break;
    case 'alert':
      body.push(
        `The alert pattern matches a demand-for-information spike, not hostility: volume rose faster than negative sentiment.`,
        `Recommended posture is rapid practical clarification rather than defensive response.`,
      );
      break;
  }
  body.push(`Suggested next action: ${pick(rnd, NEXT_ACTIONS)}`);
  if (rnd() > 0.45) body.push(`Risk note: ${pick(rnd, RISK_NOTES)}`);

  const confidence = rnd() > 0.6 ? 'high' : rnd() > 0.25 ? 'moderate' : 'low';
  return {
    title: 'Synthetic AI briefing',
    body,
    confidence,
    evidenceCoverage: confidence === 'high' ? 'good' : confidence === 'moderate' ? 'partial' : 'thin',
    assumptions: [
      'Derived from deterministic demo rules over simulated records — not a model inference.',
      'Assumes the selected scenario context remains current.',
      'Would require calibrated models and verified data in production.',
    ],
    relatedIds: ['post-3', 'art-2', 'brd-1'],
    humanReview: confidence === 'low' ? 'required' : 'recommended',
  };
}

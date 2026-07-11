import type { DemoAction, DemoState } from '../../app/store';

export interface TourStep {
  route: string;
  title: string;
  body: string;
  /** Label for the Next button when this step performs an action. */
  nextLabel?: string;
  /** Dispatched when advancing past this step. */
  effects?: (state: DemoState) => DemoAction[];
}

export const tourSteps: TourStep[] = [
  {
    route: '/overview',
    title: 'The Intelligence Pulse',
    body: 'Insight 360 opens with what the organisation is hearing: sentiment, topics, share of voice and alerts — all illustrative demo data in this build. Notice the emerging questions about the application process.',
  },
  {
    route: '/message-lab',
    title: 'Start a message test',
    body: 'The Graduate Skills Access Programme draft is loaded. Before anything is published, the Message Lab stress-tests wording against synthetic stakeholder segments.',
  },
  {
    route: '/message-lab',
    title: 'Run the analysis',
    body: 'The engine applies transparent demo rules: does the message name a date, who qualifies, where to apply, which documents to bring? Select Next to run the analysis on the current draft.',
    nextLabel: 'Run analysis & continue',
    effects: () => [{ type: 'run-analysis' }],
  },
  {
    route: '/decision-brief',
    title: 'Read the Decision Brief',
    body: 'The draft announces a deadline but not how to meet it — the predicted reception score and the risk dimension show it. Every score is explained in the Evidence & Assumptions drawer.',
  },
  {
    route: '/personas',
    title: 'See where stakeholders disagree',
    body: 'The synthetic panel reacts differently: administrators fear queue chaos, journalists see a vagueness story, parents cannot answer their children’s questions. Disagreement is the insight.',
  },
  {
    route: '/decision-brief',
    title: 'Apply the recommendation',
    body: 'The recommended rewrite adds eligibility, channel, documents and a clear call to action. Select Next to load it into the draft.',
    nextLabel: 'Apply rewrite & continue',
    effects: () => [{ type: 'apply-recommendation' }],
  },
  {
    route: '/message-lab',
    title: 'Retest the improved message',
    body: 'The improved draft is in the lab. Select Next to re-run the analysis — the score rises because the message now answers the questions audiences actually ask.',
    nextLabel: 'Retest & continue',
    effects: () => [{ type: 'run-analysis' }],
  },
  {
    route: '/governance',
    title: 'Humans decide',
    body: 'Nothing publishes itself. The item moves through analyst recommendation, manager review and policy check, with a timestamped audit trail. Select Next to walk it through review to simulated approval.',
    nextLabel: 'Approve (simulated) & continue',
    effects: (state) =>
      state.stage === 'approved-simulated'
        ? []
        : state.stage === 'ready-for-review'
          ? [{ type: 'advance-stage', stage: 'approved-simulated' }]
          : [
              { type: 'advance-stage', stage: 'ready-for-review' },
              { type: 'advance-stage', stage: 'approved-simulated' },
            ],
  },
  {
    route: '/monitoring',
    title: 'Watch, compare, learn',
    body: 'Monitoring shows the illustrative observed response next to the prediction. The variance feeds the continuous learning loop, so the next message starts smarter. That is LISTEN → TEST → DECIDE → LEARN.',
    effects: () => [{ type: 'simulate-day' }],
  },
];

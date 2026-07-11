import type { Scenario } from '../types/domain';

/**
 * Fictional, non-partisan demo scenarios. All organisations, places,
 * dates and statistics are illustrative.
 */
export const scenarios: Scenario[] = [
  {
    id: 'graduate-skills',
    name: 'Graduate Skills Access Programme',
    summary:
      'A national skills initiative inviting recent graduates to apply before the November deadline.',
    draftText:
      'Applications for the 2026 Graduate Skills Access Programme close on 15 November. Eligible graduates should apply before the deadline.',
    improvedText:
      'Applications for the 2026 Graduate Skills Access Programme close on 15 November. The programme is open to graduates under 35 who completed a degree, diploma or accredited technical qualification in the last five years. Apply online at the Skills Access Portal or at any regional support centre — you will need your certified qualification, ID document and a short CV. Support staff are available in all provinces to help with applications, so no graduate needs to miss out. Start your application today.',
    objective: 'invite-applications',
    audiences: ['Graduates', 'Parents & guardians', 'Employers', 'Educators'],
    channels: ['Community radio', 'WhatsApp broadcast', 'Facebook', 'Regional press'],
    region: 'National',
    contextModifier: -3,
    contextNote:
      'Mock listening data shows current conversation concern about application processes being confusing, so scores are adjusted slightly downward until the message addresses clarity.',
  },
  {
    id: 'community-safety',
    name: 'Community Safety Information Campaign',
    summary:
      'A public information campaign sharing practical safety guidance and reporting channels.',
    draftText:
      'Residents are urged to report incidents immediately. Safety is everyone’s responsibility and the campaign starts soon.',
    improvedText:
      'From 1 October, the Community Safety Information Campaign brings practical guidance to every ward. Residents can report incidents through the toll-free line 0800 000 000, at any local safety desk, or via the SafeWard WhatsApp channel. Community meetings run every Saturday morning at ward halls — everyone is welcome, and translated materials are available. Save the toll-free number today and share it with your neighbours.',
    objective: 'inform',
    audiences: ['Residents', 'Community organisers', 'Local businesses'],
    channels: ['Community radio', 'WhatsApp broadcast', 'Posters & print'],
    region: 'Provincial',
    contextModifier: -5,
    contextNote:
      'Mock listening data shows heightened sensitivity around safety topics; vague or urgent-sounding wording is penalised more strongly in this scenario.',
  },
  {
    id: 'service-access',
    name: 'Public Service Access Update',
    summary: 'An operational update about extended service-centre hours and new online options.',
    draftText:
      'Service centres will change their operating hours. Various services are moving online and some queues may be affected.',
    improvedText:
      'From 1 September, all provincial service centres open earlier — 07:30 on weekdays — and stay open until 13:00 on Saturdays. Certificate reprints, status checks and appointment bookings are now available online at the Service Access Portal, so most visits no longer require a queue. Walk-in help remains available for everyone, including those without internet access. Check the new hours for your nearest centre before you visit.',
    objective: 'reassure',
    audiences: ['Residents', 'Commuters', 'Small business owners'],
    channels: ['Facebook', 'Regional press', 'SMS notice'],
    region: 'Provincial',
    contextModifier: -2,
    contextNote:
      'Mock listening data shows queue frustration is a trending topic; messages that name concrete hours and online alternatives are received better.',
  },
];

export const defaultScenario = scenarios[0];

export function getScenario(id: string): Scenario {
  return scenarios.find((s) => s.id === id) ?? defaultScenario;
}

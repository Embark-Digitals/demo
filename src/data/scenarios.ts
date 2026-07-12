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
      'From 1 October, the Community Safety Information Campaign brings practical guidance to every ward. The campaign is open to all residents and community groups. Report incidents through the toll-free line 0800 000 000, at any local safety desk, or via the SafeWard WhatsApp channel — no ID document or proof of residence is needed to get help. Community meetings run every Saturday morning at ward halls; everyone is welcome and translated materials are available. Save the toll-free number today and share it with your neighbours.',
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
      'From 1 September, all provincial service centres open earlier — 07:30 on weekdays — and stay open until 13:00 on Saturdays. Online services are open to every resident: certificate reprints, status checks and appointment bookings now run on the Service Access Portal, so most visits no longer require a queue. For counter services, bring your ID document and proof of residence. Walk-in help remains available for everyone, including those without internet access. Check the new hours for your nearest centre before you visit.',
    objective: 'reassure',
    audiences: ['Residents', 'Commuters', 'Small business owners'],
    channels: ['Facebook', 'Regional press', 'SMS notice'],
    region: 'Provincial',
    contextModifier: -2,
    contextNote:
      'Mock listening data shows queue frustration is a trending topic; messages that name concrete hours and online alternatives are received better.',
  },
  {
    id: 'small-business',
    name: 'Small-Business Support Programme',
    summary:
      'A grant and mentorship programme inviting township and rural small businesses to register.',
    draftText:
      'The Small-Business Support Programme will open for registration soon. Various businesses may qualify and some categories receive grants.',
    improvedText:
      'Registration for the Small-Business Support Programme opens on 1 August. The programme is open to registered and informal businesses trading for at least one year, including township and rural traders. Register online at the SmallBiz Portal or at any municipal enterprise desk — bring your ID document, proof of trading address and a bank statement. Support staff can help with registration in all provinces, so no trader needs to miss out. Book your registration slot today.',
    objective: 'invite-applications',
    audiences: ['Small business owners', 'Community organisers', 'Residents'],
    channels: ['Community radio', 'WhatsApp broadcast', 'Regional press'],
    region: 'National',
    contextModifier: -3,
    contextNote:
      'Mock listening data shows township traders distrust programmes announced without clear registration channels; vague wording is penalised.',
  },
  {
    id: 'education-registration',
    name: 'Education Registration Update',
    summary: 'An update on next-year school registration dates, documents and online options.',
    draftText:
      'Parents are urged to register learners immediately. Registration closes soon and late applications may be affected.',
    improvedText:
      'School registration for the 2027 year runs from 1 September to 30 October. Registration is open to all learners, including those moving between provinces. Register online at the Education Portal or at your nearest district office — you will need the learner’s birth certificate, an ID document and proof of residence. Help desks welcome walk-ins in every district, and support staff can assist parents without internet access. Check the documents list and register early.',
    objective: 'inform',
    audiences: ['Parents & guardians', 'Educators', 'Residents'],
    channels: ['Community radio', 'SMS notice', 'Posters & print'],
    region: 'National',
    contextModifier: -4,
    contextNote:
      'Mock listening data shows registration-period anxiety; urgency wording without practical steps historically drives queue surges.',
  },
  {
    id: 'reputation-crisis',
    name: 'Emerging Reputation Crisis',
    summary:
      'Responding to a fast-moving story alleging programme mismanagement in one province.',
    draftText:
      'The allegations are the fault of officials who refuse to follow process. The failure being reported is exaggerated and certain claims may be affected by errors.',
    improvedText:
      'We have seen the reports about the programme in Limpopo and take them seriously. An independent review starts on 21 July, and its public sessions are open to affected applicants and community organisations; findings will be published on the programme website. Services continue in all provinces, and everyone with an affected application can call the toll-free line 0800 000 000 or visit any regional centre — bring your reference number and ID document. Support staff will help with individual cases. Check your application status today.',
    objective: 'reassure',
    audiences: ['Residents', 'Community organisers', 'Employers'],
    channels: ['Regional press', 'Facebook', 'Community radio'],
    region: 'Limpopo',
    contextModifier: -6,
    contextNote:
      'Crisis scenario: mock listening shows elevated concern and active critical coverage, so all scores are adjusted downward until the response is concrete and calm.',
  },
  {
    id: 'broadcast-misinformation',
    name: 'Broadcast Misinformation Event',
    summary:
      'Correcting a false claim, repeated on air, that the programme has been suspended.',
    draftText:
      'Claims made on radio about the programme are false and irresponsible. The public should ignore certain broadcasts.',
    improvedText:
      'A claim circulating on air that the programme has been suspended is not correct. Applications remain open until 15 November for everyone who qualifies, including first-time applicants. Apply online at the official portal or at any regional centre — you will need your certified qualification and ID document. Our spokesperson is available to any station seeking verification, and the helpline 0800 000 000 answers questions in all provinces. Check the facts and share the official information.',
    objective: 'correct-misinformation',
    audiences: ['Residents', 'Community organisers', 'Graduates'],
    channels: ['Community radio', 'Facebook', 'WhatsApp broadcast'],
    region: 'National',
    contextModifier: -6,
    contextNote:
      'Misinformation scenario: corrections that attack the messenger score poorly in the mock listening context; calm factual detail scores well.',
  },
  {
    id: 'positive-community',
    name: 'Positive Community Campaign',
    summary: 'Celebrating community project milestones and inviting new volunteers.',
    draftText:
      'The community projects have been a success. More volunteers are needed soon and some wards will host events.',
    improvedText:
      'Community project teams have completed 40 ward improvements this year, and celebrations run in every district on 26 September. Volunteering is open to everyone, including first-time volunteers, regardless of experience. Register at the Community Projects Portal, visit your ward hall, or use the volunteers WhatsApp line; bring your ID document to sign up on the day. Support staff will help new volunteers find a local team. Book your spot at your ward’s celebration today.',
    objective: 'inform',
    audiences: ['Residents', 'Community organisers', 'Local businesses'],
    channels: ['Facebook', 'Posters & print', 'Community radio'],
    region: 'Provincial',
    contextModifier: -1,
    contextNote:
      'Positive scenario: mock listening context is favourable, so only a small adjustment applies.',
  },
  {
    id: 'stakeholder-opposition',
    name: 'Stakeholder Opposition Escalation',
    summary:
      'Engaging constructively after a union federation publicly criticised the programme’s reach.',
    draftText:
      'The criticism from certain stakeholders is unfortunate. The programme will engage relevant stakeholders soon about various concerns.',
    improvedText:
      'We have heard the concerns raised about the programme’s reach in rural districts, and the underlying question is fair. A joint working session takes place on 4 August and is open to worker representatives from every branch; its agreed actions will be published for everyone to see. Register at the programme portal or call the toll-free line to log reach concerns — include your district and supporting documents. Regional support staff will attend follow-up meetings in all provinces. Check the engagement plan and register your input today.',
    objective: 'reassure',
    audiences: ['Community organisers', 'Employers', 'Residents'],
    channels: ['Regional press', 'Community radio', 'Facebook'],
    region: 'National',
    contextModifier: -5,
    contextNote:
      'Opposition scenario: dismissive tone escalates conflict in the mock listening context; acknowledgement plus concrete process scores well.',
  },
  {
    id: 'influencer-spike',
    name: 'Influencer-Led Conversation Spike',
    summary:
      'Responding after a high-reach creator’s video sends application questions surging overnight.',
    draftText:
      'We are aware of the video circulating online. Applicants should not panic and more information will be shared soon.',
    improvedText:
      'A widely shared video has raised great questions about who qualifies for the programme. The answer: graduates under 35 with a degree, diploma or accredited technical qualification from the last five years. Apply online at the Skills Access Portal or at any regional centre before 15 November — you will need your certified qualification, ID document and a short CV. Our team is answering questions in the video’s comments through the official account, and the helpline welcomes everyone. Start your application today.',
    objective: 'correct-misinformation',
    audiences: ['Graduates', 'Parents & guardians', 'Community organisers'],
    channels: ['Facebook', 'WhatsApp broadcast', 'Community radio'],
    region: 'National',
    contextModifier: -3,
    contextNote:
      'Spike scenario: the conversation is curious rather than hostile in the mock data; fast practical answers convert attention into applications.',
  },
];

export const defaultScenario = scenarios[0];

export function getScenario(id: string): Scenario {
  return scenarios.find((s) => s.id === id) ?? defaultScenario;
}

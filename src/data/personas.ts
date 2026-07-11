import type { Persona, ReceptionStatus } from '../types/domain';

/**
 * Synthetic research personas — none of these are real individuals.
 * Reaction copy is authored per persona and selected deterministically
 * by the demo heuristic (see utils/analysis.ts).
 */
export const personas: Persona[] = [
  {
    id: 'thandi',
    name: 'Thandi',
    segment: 'Urban graduate',
    province: 'Gauteng',
    language: 'isiZulu',
    age: 24,
    bio: 'Recent commerce graduate in Johannesburg, active on social platforms, applying for structured programmes.',
    hue: 1,
    caresAbout: ['cta', 'channel', 'date', 'documents'],
  },
  {
    id: 'sipho',
    name: 'Sipho',
    segment: 'Rural graduate',
    province: 'Eastern Cape',
    language: 'isiXhosa',
    age: 26,
    bio: 'Agricultural diploma graduate in a rural district with intermittent connectivity and long travel distances to services.',
    hue: 2,
    caresAbout: ['channel', 'inclusive', 'documents', 'eligibility'],
  },
  {
    id: 'maria',
    name: 'Maria',
    segment: 'Parent or guardian',
    province: 'Western Cape',
    language: 'Afrikaans',
    age: 52,
    bio: 'Parent of two recent graduates, primarily reached through community radio and WhatsApp family groups.',
    hue: 3,
    caresAbout: ['eligibility', 'date', 'documents', 'clarity'],
  },
  {
    id: 'rajesh',
    name: 'Rajesh',
    segment: 'Employer',
    province: 'KwaZulu-Natal',
    language: 'English',
    age: 45,
    bio: 'Owner of a mid-sized logistics firm interested in graduate placements and wage-support programmes.',
    hue: 4,
    caresAbout: ['eligibility', 'cta', 'clarity'],
  },
  {
    id: 'lerato',
    name: 'Lerato',
    segment: 'Lecturer',
    province: 'Free State',
    language: 'Sesotho',
    age: 38,
    bio: 'University lecturer who forwards verified opportunities to student groups and checks details before sharing.',
    hue: 1,
    caresAbout: ['eligibility', 'documents', 'date', 'clarity'],
  },
  {
    id: 'bongani',
    name: 'Bongani',
    segment: 'Community organiser',
    province: 'Limpopo',
    language: 'Sepedi',
    age: 41,
    bio: 'Runs a youth development forum; translates official messages into practical steps for young people.',
    hue: 2,
    caresAbout: ['inclusive', 'channel', 'cta', 'clarity'],
  },
  {
    id: 'annelie',
    name: 'Annelie',
    segment: 'Journalist',
    province: 'Gauteng',
    language: 'English',
    age: 33,
    bio: 'Regional reporter covering public programmes; sceptical of vague claims and checks for verifiable detail.',
    hue: 3,
    caresAbout: ['date', 'eligibility', 'clarity', 'documents'],
  },
  {
    id: 'kagiso',
    name: 'Kagiso',
    segment: 'Public-service administrator',
    province: 'North West',
    language: 'Setswana',
    age: 47,
    bio: 'Front-line administrator who fields questions when public messages are unclear or incomplete.',
    hue: 4,
    caresAbout: ['channel', 'documents', 'eligibility', 'cta'],
  },
];

interface ReactionCopy {
  reaction: string;
  objection: string;
  improvement: string;
}

/** Authored reaction copy per persona per reception status. */
export const personaReactionCopy: Record<string, Record<ReceptionStatus, ReactionCopy>> = {
  thandi: {
    positive: {
      reaction: 'Clear enough to act on — I know where to apply and what to bring.',
      objection: 'Portal links must work on mobile data without heavy pages.',
      improvement: 'Add a short link and a WhatsApp help channel.',
    },
    neutral: {
      reaction: 'I would consider it, but I would first search for the application link.',
      objection: 'No application channel is named — where do I actually go?',
      improvement: 'Name the portal or centre where applications happen.',
    },
    concerned: {
      reaction: 'This tells me a deadline exists but not how to meet it.',
      objection: 'No channel, no documents, no steps — it feels like homework.',
      improvement: 'Spell out the exact steps and what to prepare.',
    },
  },
  sipho: {
    positive: {
      reaction: 'The regional centres matter — not everyone can apply online.',
      objection: 'Travel costs are still a barrier for some districts.',
      improvement: 'Mention mobile outreach days for remote villages.',
    },
    neutral: {
      reaction: 'Sounds useful, but I am not sure it includes people like me.',
      objection: 'Online-only wording excludes areas with poor connectivity.',
      improvement: 'Add an offline application route and say who qualifies.',
    },
    concerned: {
      reaction: 'Messages like this usually mean the opportunity is for cities.',
      objection: 'Nothing says how rural graduates can take part.',
      improvement: 'Name an in-person channel and inclusive eligibility.',
    },
  },
  maria: {
    positive: {
      reaction: 'I can pass this to my daughter — the requirements are spelt out.',
      objection: 'Certified copies cost money; say where certification is free.',
      improvement: 'Add a note about free certification at police stations.',
    },
    neutral: {
      reaction: 'I would share it, but the children will ask me questions I cannot answer.',
      objection: 'It does not say who qualifies or what documents are needed.',
      improvement: 'List qualification categories and required documents.',
    },
    concerned: {
      reaction: 'It sounds official but gives a family nothing to act on.',
      objection: 'A deadline without requirements creates panic, not applications.',
      improvement: 'Explain eligibility in plain language first.',
    },
  },
  rajesh: {
    positive: {
      reaction: 'Clear criteria make it easy to circulate to our graduate hires.',
      objection: 'Employer participation details are still thin.',
      improvement: 'Add a line for employers who want to host placements.',
    },
    neutral: {
      reaction: 'Reasonable, but I would need specifics before circulating it internally.',
      objection: 'Eligibility is implied, not stated — that creates HR queries.',
      improvement: 'State the qualification categories explicitly.',
    },
    concerned: {
      reaction: 'Too vague to forward — it would generate more questions than applications.',
      objection: 'No criteria, no channel, no process.',
      improvement: 'Rewrite with concrete criteria and a named channel.',
    },
  },
  lerato: {
    positive: {
      reaction: 'Verifiable detail — I can post this on the faculty notice boards.',
      objection: 'Students will ask whether honours graduates also qualify.',
      improvement: 'Clarify postgraduate eligibility in the FAQ.',
    },
    neutral: {
      reaction: 'I would verify with the department before sharing with students.',
      objection: 'Missing detail forces me to do the department’s work.',
      improvement: 'Include qualification categories and the official portal.',
    },
    concerned: {
      reaction: 'I cannot share unverifiable messages with three hundred students.',
      objection: 'No documentation requirements and no source channel.',
      improvement: 'Add specifics I can verify against an official source.',
    },
  },
  bongani: {
    positive: {
      reaction: 'The inclusive wording helps — our forum can run application drives.',
      objection: 'Weekend support hours would reach more working youth.',
      improvement: 'Mention weekend or after-hours support options.',
    },
    neutral: {
      reaction: 'Decent start, but young people will ask “how” before “when”.',
      objection: 'The message says apply, without saying how or where.',
      improvement: 'Add the practical steps a first-time applicant follows.',
    },
    concerned: {
      reaction: 'This reads like a notice, not an invitation.',
      objection: 'No route for youth without data or transport.',
      improvement: 'Name free or offline application channels.',
    },
  },
  annelie: {
    positive: {
      reaction: 'Concrete and checkable — dates, criteria and a named channel.',
      objection: 'The budget and intake numbers still need a source.',
      improvement: 'Publish an FAQ with programme statistics.',
    },
    neutral: {
      reaction: 'Publishable as a brief, but I would chase the missing specifics.',
      objection: 'A deadline with no process invites a “chaos looms” angle.',
      improvement: 'Pre-empt questions with process detail.',
    },
    concerned: {
      reaction: 'Vague official messaging is itself a story.',
      objection: 'No verifiable detail — this will be read as spin.',
      improvement: 'Add specifics before any journalist sees it.',
    },
  },
  kagiso: {
    positive: {
      reaction: 'Front-line desks can work with this — requirements are named upfront.',
      objection: 'Expect a surge in the final week regardless.',
      improvement: 'Add “apply early” phrasing to flatten the peak.',
    },
    neutral: {
      reaction: 'Our desks will absorb the questions this message leaves open.',
      objection: 'Every missing detail becomes a queue at my counter.',
      improvement: 'Answer the top five walk-in questions in the message.',
    },
    concerned: {
      reaction: 'This will send confused applicants to the wrong offices.',
      objection: 'No channel is named, so people will guess — badly.',
      improvement: 'Name the exact portal and physical channels.',
    },
  },
};

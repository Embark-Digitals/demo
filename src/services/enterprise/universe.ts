/**
 * The logical simulated data universe: pools, counts and the baseline
 * clock instant. Everything is fictional and South-African flavoured
 * without referencing real people or outlets.
 *
 * LOGICAL_COUNTS declares the size of the simulated universe. Records
 * are generated deterministically on demand by index — the full universe
 * is never materialised in memory or shipped as JSON.
 */

export const BASELINE_ISO = '2026-07-12T08:00:00.000Z';
export const BASELINE_MS = Date.parse(BASELINE_ISO);

export const LOGICAL_COUNTS = {
  posts: 124_800,
  comments: 58_400, // represented as counts on posts, expanded on demand
  articles: 26_300,
  broadcasts: 11_200,
  influencers: 5_200,
  stakeholders: 20_500,
  journalists: 2_150,
  campaigns: 520,
  alerts: 4_800,
  reports: 340,
  historyYears: 10,
} as const;

/** How much of each universe the search index actively scans (hot window). */
export const HOT_WINDOW = {
  posts: 1_600,
  articles: 900,
  broadcasts: 500,
  stakeholders: 900,
  influencers: 700,
  journalists: 450,
  campaigns: 520,
  alerts: 700,
  reports: 340,
} as const;

export const PROVINCES = [
  'Gauteng',
  'KwaZulu-Natal',
  'Western Cape',
  'Eastern Cape',
  'Limpopo',
  'Mpumalanga',
  'North West',
  'Free State',
  'Northern Cape',
] as const;

export const LANGUAGES = [
  'English',
  'isiZulu',
  'isiXhosa',
  'Afrikaans',
  'Sesotho',
  'Sepedi',
  'Setswana',
] as const;

export const PLATFORMS = [
  'X (Twitter)',
  'Facebook',
  'Instagram',
  'TikTok',
  'YouTube',
  'WhatsApp',
] as const;

export const FIRST_NAMES = [
  'Thabo', 'Naledi', 'Sibusiso', 'Zanele', 'Kagiso', 'Lerato', 'Mandla', 'Ayanda',
  'Pieter', 'Annelie', 'Johan', 'Elmarie', 'Riaan', 'Marlize', 'Werner', 'Chantel',
  'Priya', 'Rajesh', 'Fatima', 'Yusuf', 'Nadia', 'Imraan', 'Devan', 'Shreya',
  'Nomvula', 'Bongani', 'Thandi', 'Sipho', 'Palesa', 'Tshepo', 'Zodwa', 'Lwazi',
  'Karabo', 'Refilwe', 'Andile', 'Busisiwe', 'Katlego', 'Nomsa', 'Vusi', 'Dineo',
] as const;

export const LAST_NAMES = [
  'Dlamini', 'Nkosi', 'Mokoena', 'Van der Merwe', 'Botha', 'Naidoo', 'Pillay',
  'Khumalo', 'Mahlangu', 'Sithole', 'Pretorius', 'Jacobs', 'Petersen', 'Abrahams',
  'Maluleke', 'Mabaso', 'Cele', 'Zwane', 'Modise', 'Radebe', 'Fourie', 'Le Roux',
  'Govender', 'Moodley', 'Ndlovu', 'Molefe', 'Sekhoto', 'Baloyi', 'Van Wyk', 'September',
] as const;

/** Fictional publications — no real outlet names. */
export const PUBLICATIONS = [
  { name: 'Mzansi Daily Wire', mediaType: 'online-news' },
  { name: 'The Highveld Chronicle', mediaType: 'print' },
  { name: 'Karoo Courier', mediaType: 'print' },
  { name: 'Metro Pulse Online', mediaType: 'online-news' },
  { name: 'Eastern Seaboard Times', mediaType: 'print' },
  { name: 'The Public Ledger', mediaType: 'online-news' },
  { name: 'Savanna Business Review', mediaType: 'online-news' },
  { name: 'Ubuntu Weekly', mediaType: 'print' },
  { name: 'The Escarpment Post', mediaType: 'online-news' },
  { name: 'Coastal Signal', mediaType: 'online-news' },
  { name: 'Platteland Perspektief', mediaType: 'print' },
  { name: 'The Civic Observer', mediaType: 'editorial' },
] as const;

/** Fictional broadcast stations. */
export const STATIONS = [
  { name: 'Ubuntu FM', medium: 'radio', language: 'isiZulu' },
  { name: 'Highveld Talk Radio', medium: 'radio', language: 'English' },
  { name: 'Kaapse Golwe', medium: 'radio', language: 'Afrikaans' },
  { name: 'Limpopo Community Radio', medium: 'radio', language: 'Sepedi' },
  { name: 'Mzansi One TV', medium: 'television', language: 'English' },
  { name: 'Sunrise News Network', medium: 'television', language: 'English' },
  { name: 'Isibani TV', medium: 'television', language: 'isiXhosa' },
  { name: 'Lesedi FM Community', medium: 'radio', language: 'Sesotho' },
] as const;

export const ORGANISATIONS = [
  { name: 'National Skills Access Agency', sector: 'Public programme' },
  { name: 'Provincial Communications Office', sector: 'Government' },
  { name: 'Graduate Futures Forum', sector: 'Civil society' },
  { name: 'SmallBiz Growth Trust', sector: 'Enterprise development' },
  { name: 'Community Safety Partnership', sector: 'Civic safety' },
  { name: 'United Educators Alliance', sector: 'Education' },
  { name: 'Ward Development Collective', sector: 'Community' },
  { name: 'Digital Access Initiative', sector: 'Connectivity' },
  { name: 'Youth Employment Compact', sector: 'Labour' },
  { name: 'Public Service Reform Panel', sector: 'Government' },
] as const;

/** Issue/topic taxonomy shared by every module. */
export const TOPICS = [
  { id: 'jobs-skills', label: 'Jobs & skills', tone: 0.68 },
  { id: 'application-process', label: 'Application process', tone: 0.45 },
  { id: 'education-quality', label: 'Education quality', tone: 0.62 },
  { id: 'service-delivery', label: 'Service delivery', tone: 0.38 },
  { id: 'connectivity-costs', label: 'Data & connectivity costs', tone: 0.35 },
  { id: 'community-safety', label: 'Community safety', tone: 0.42 },
  { id: 'small-business', label: 'Small-business support', tone: 0.6 },
  { id: 'misinformation', label: 'Misinformation & rumours', tone: 0.22 },
  { id: 'community-projects', label: 'Community projects', tone: 0.72 },
  { id: 'public-transport', label: 'Public transport access', tone: 0.4 },
] as const;

export const HASHTAGS = [
  '#SkillsAccess2026', '#GraduateFutures', '#ApplyBefore15Nov', '#YouthJobsZA',
  '#CommunitySafety', '#WardWatch', '#ServiceDeliveryZA', '#DataMustFall',
  '#SmallBizBoost', '#EducationFirst', '#UbuntuWorks', '#SkillsForAll',
] as const;

export const PROGRAMME_NAMES = [
  'Morning Agenda', 'The Midday Desk', 'Drive Time Live', 'Community Voices',
  'The Weekend Review', 'Provincial Report', 'Talk of the Nation', 'Youth Forum',
] as const;

export const BEATS = [
  'Public programmes', 'Education', 'Local government', 'Economy', 'Community affairs',
  'Investigations', 'Politics', 'Social development',
] as const;

export const STAKEHOLDER_ROLES = [
  'Ward councillor', 'School principal', 'Union representative', 'Business chamber lead',
  'Community organiser', 'Faith leader', 'NGO director', 'Youth forum chair',
  'Clinic committee member', 'Traditional leadership liaison', 'University dean',
  'Small-business owner',
] as const;

/** Post text fragments assembled deterministically. */
export const POST_OPENERS = [
  'Just heard about', 'Can someone explain', 'Big news on', 'Finally some movement on',
  'Not convinced by', 'Really encouraged by', 'My community is asking about',
  'Attended a briefing on', 'Reading mixed reports about', 'Sharing for visibility:',
] as const;

export const POST_CLOSERS = [
  'Who else has applied?', 'Details would help.', 'This could change things for our ward.',
  'Waiting to see the follow-through.', 'Spread the word.', 'Asking for a friend.',
  'Our forum is discussing this tonight.', 'Hope the deadline is extended.',
  'The helpline actually answered today.', 'Still no clarity on documents.',
] as const;

export const HEADLINE_PATTERNS = [
  'What the {topic} conversation reveals about delivery',
  '{province} residents weigh in on {topic}',
  'Analysis: the numbers behind {topic}',
  'Officials respond to {topic} questions',
  'Community groups mobilise around {topic}',
  '{topic}: progress, gaps and what comes next',
  'Editorial: getting {topic} communication right',
  'Five questions about {topic} answered',
] as const;

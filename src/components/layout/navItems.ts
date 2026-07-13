import {
  Activity,
  BarChart3,
  BellRing,
  FileText,
  FlaskConical,
  Gauge,
  Info,
  Megaphone,
  MessagesSquare,
  Newspaper,
  Radio,
  ScrollText,
  Search,
  Settings,
  ShieldCheck,
  Sparkles,
  UserRound,
  Users,
  UsersRound,
} from 'lucide-react';

/**
 * Primary navigation. Baseline items keep their original order; the
 * Enterprise Simulation Layer adds the intelligence and workflow routes.
 */
export const navItems = [
  { to: '/overview', label: 'Overview', icon: Gauge },
  { to: '/assistant', label: 'Assistant', icon: Sparkles },
  { to: '/search', label: 'Search Centre', icon: Search },
  { to: '/listening', label: 'Social Listening', icon: MessagesSquare },
  { to: '/media', label: 'Media Monitoring', icon: Newspaper },
  { to: '/broadcast', label: 'Broadcast Monitor', icon: Radio },
  { to: '/alerts', label: 'Alerts', icon: BellRing },
  { to: '/stakeholders', label: 'Stakeholders', icon: Users },
  { to: '/influencers', label: 'Influencers', icon: UserRound },
  { to: '/campaigns', label: 'Campaign Centre', icon: Megaphone },
  { to: '/message-lab', label: 'Message Lab', icon: FlaskConical },
  { to: '/decision-brief', label: 'Decision Brief', icon: ScrollText },
  { to: '/personas', label: 'Personas', icon: UsersRound },
  { to: '/monitoring', label: 'Monitoring', icon: Activity },
  { to: '/reports', label: 'Reports Centre', icon: FileText },
  { to: '/executive', label: 'Executive Centre', icon: BarChart3 },
  { to: '/governance', label: 'Governance', icon: ShieldCheck },
  { to: '/settings', label: 'Settings', icon: Settings },
  { to: '/about', label: 'How It Works', icon: Info },
] as const;

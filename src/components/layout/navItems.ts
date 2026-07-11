import {
  Activity,
  FlaskConical,
  Gauge,
  Info,
  ScrollText,
  ShieldCheck,
  Users,
} from 'lucide-react';

export const navItems = [
  { to: '/overview', label: 'Overview', icon: Gauge },
  { to: '/message-lab', label: 'Message Lab', icon: FlaskConical },
  { to: '/decision-brief', label: 'Decision Brief', icon: ScrollText },
  { to: '/personas', label: 'Personas', icon: Users },
  { to: '/monitoring', label: 'Monitoring', icon: Activity },
  { to: '/governance', label: 'Governance', icon: ShieldCheck },
  { to: '/about', label: 'How It Works', icon: Info },
] as const;

import { lazy, Suspense } from 'react';
import { Navigate, Route, Routes } from 'react-router-dom';
import { AppShell } from '../components/layout/AppShell';
import { LoadingState } from '../components/ui/states';
import { OverviewPage } from '../pages/OverviewPage';
import { MessageLabPage } from '../pages/MessageLabPage';
import { DecisionBriefPage } from '../pages/DecisionBriefPage';
import { PersonasPage } from '../pages/PersonasPage';
import { MonitoringPage } from '../pages/MonitoringPage';
import { GovernancePage } from '../pages/GovernancePage';
import { AboutPage } from '../pages/AboutPage';

// Enterprise Simulation Layer routes are lazy-loaded so the baseline
// experience keeps its original bundle profile.
const AssistantPage = lazy(() => import('../pages/AssistantPage'));
const SearchPage = lazy(() => import('../pages/SearchPage'));
const ListeningPage = lazy(() => import('../pages/ListeningPage'));
const MediaPage = lazy(() => import('../pages/MediaPage'));
const BroadcastPage = lazy(() => import('../pages/BroadcastPage'));
const AlertsPage = lazy(() => import('../pages/AlertsPage'));
const StakeholdersPage = lazy(() => import('../pages/StakeholdersPage'));
const InfluencersPage = lazy(() => import('../pages/InfluencersPage'));
const CampaignsPage = lazy(() => import('../pages/CampaignsPage'));
const ReportsPage = lazy(() => import('../pages/ReportsPage'));
const ExecutivePage = lazy(() => import('../pages/ExecutivePage'));
const SettingsPage = lazy(() => import('../pages/SettingsPage'));

function Lazy({ children }: { children: React.ReactNode }) {
  return <Suspense fallback={<LoadingState label="Loading workspace module…" />}>{children}</Suspense>;
}

export default function App() {
  return (
    <Routes>
      <Route element={<AppShell />}>
        <Route index element={<Navigate to="/overview" replace />} />
        <Route path="/overview" element={<OverviewPage />} />
        <Route path="/message-lab" element={<MessageLabPage />} />
        <Route path="/decision-brief" element={<DecisionBriefPage />} />
        <Route path="/personas" element={<PersonasPage />} />
        <Route path="/monitoring" element={<MonitoringPage />} />
        <Route path="/governance" element={<GovernancePage />} />
        <Route path="/about" element={<AboutPage />} />
        <Route path="/assistant" element={<Lazy><AssistantPage /></Lazy>} />
        <Route path="/search" element={<Lazy><SearchPage /></Lazy>} />
        <Route path="/listening" element={<Lazy><ListeningPage /></Lazy>} />
        <Route path="/media" element={<Lazy><MediaPage /></Lazy>} />
        <Route path="/broadcast" element={<Lazy><BroadcastPage /></Lazy>} />
        <Route path="/alerts" element={<Lazy><AlertsPage /></Lazy>} />
        <Route path="/stakeholders" element={<Lazy><StakeholdersPage /></Lazy>} />
        <Route path="/influencers" element={<Lazy><InfluencersPage /></Lazy>} />
        <Route path="/campaigns" element={<Lazy><CampaignsPage /></Lazy>} />
        <Route path="/reports" element={<Lazy><ReportsPage /></Lazy>} />
        <Route path="/executive" element={<Lazy><ExecutivePage /></Lazy>} />
        <Route path="/settings" element={<Lazy><SettingsPage /></Lazy>} />
        <Route path="*" element={<Navigate to="/overview" replace />} />
      </Route>
    </Routes>
  );
}

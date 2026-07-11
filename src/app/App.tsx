import { Navigate, Route, Routes } from 'react-router-dom';
import { AppShell } from '../components/layout/AppShell';
import { OverviewPage } from '../pages/OverviewPage';
import { MessageLabPage } from '../pages/MessageLabPage';
import { DecisionBriefPage } from '../pages/DecisionBriefPage';
import { PersonasPage } from '../pages/PersonasPage';
import { MonitoringPage } from '../pages/MonitoringPage';
import { GovernancePage } from '../pages/GovernancePage';
import { AboutPage } from '../pages/AboutPage';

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
        <Route path="*" element={<Navigate to="/overview" replace />} />
      </Route>
    </Routes>
  );
}

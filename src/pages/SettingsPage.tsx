import { useState } from 'react';
import { KeyRound, MonitorCog, Presentation, RotateCcw, Settings2, Users2 } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { GlassPanel } from '../components/ui/GlassPanel';
import { Button } from '../components/ui/Button';
import { DemoDisclaimer } from '../components/ui/DemoDisclaimer';
import { PageHeader, fieldClass } from '../components/enterprise/common';
import { useDemo, type EnterpriseSettings } from '../app/store';

const FICTIONAL_USERS = [
  { name: 'Communications Analyst (you)', role: 'Analyst', dept: 'Communications' },
  { name: 'Naledi M.', role: 'Communications Manager', dept: 'Communications' },
  { name: 'Policy & Legal Desk', role: 'Reviewer', dept: 'Governance' },
  { name: 'Provincial Liaison', role: 'Viewer', dept: 'Operations' },
];

export default function SettingsPage() {
  const { state, dispatch } = useDemo();
  const navigate = useNavigate();
  const s = state.enterprise.settings;
  const [confirmReset, setConfirmReset] = useState(false);

  const update = (patch: Partial<EnterpriseSettings>) => dispatch({ type: 'update-settings', patch });

  return (
    <div className="flex flex-col gap-6 pb-12">
      <DemoDisclaimer />
      <PageHeader
        title="Settings"
        description="Functional demo settings persisted locally. No real accounts, keys or external services are involved."
      />

      <div className="grid gap-6 xl:grid-cols-2">
        {/* Appearance */}
        <GlassPanel level="panel" className="!p-5">
          <h2 className="flex items-center gap-2 text-[11px] font-bold uppercase tracking-widest text-text-secondary mb-4">
            <MonitorCog size={13} aria-hidden="true" />
            Appearance
          </h2>
          <div className="flex flex-wrap gap-2" role="group" aria-label="Appearance mode">
            {(['dark', 'light', 'system'] as const).map((mode) => (
              <button
                key={mode}
                type="button"
                aria-pressed={s.appearance === mode}
                onClick={() => update({ appearance: mode })}
                className={`transition-soft rounded-full border px-4 py-1.5 text-xs font-medium capitalize ${
                  s.appearance === mode
                    ? 'border-brand-orange-primary/50 bg-brand-orange-ambient text-text-primary'
                    : 'border-white/10 bg-white/5 text-text-secondary hover:bg-white/10'
                }`}
              >
                {mode === 'dark' ? 'Premium dark' : mode === 'light' ? 'Professional light' : 'System'}
              </button>
            ))}
          </div>
          <p className="mt-3 text-xs text-text-muted">
            The demo ships its premium dark theme; the light theme is recorded as a preference and
            noted as a production roadmap item, so no half-styled light mode is shown.
          </p>
          <label className="mt-4 flex items-center gap-2 text-[13px] text-text-secondary cursor-pointer">
            <input
              type="checkbox"
              checked={s.reducedMotionOverride}
              onChange={(e) => update({ reducedMotionOverride: e.target.checked })}
              className="accent-[#EA580C]"
            />
            Reduce motion regardless of system preference
          </label>
        </GlassPanel>

        {/* Notifications */}
        <GlassPanel level="panel" className="!p-5">
          <h2 className="flex items-center gap-2 text-[11px] font-bold uppercase tracking-widest text-text-secondary mb-4">
            <Settings2 size={13} aria-hidden="true" />
            Notifications
          </h2>
          <label className="flex items-center gap-2 text-[13px] text-text-secondary cursor-pointer">
            <input
              type="checkbox"
              checked={s.notificationsEnabled}
              onChange={(e) => update({ notificationsEnabled: e.target.checked })}
              className="accent-[#EA580C]"
            />
            In-app alert notifications
          </label>
          <label className="mt-3 flex items-center gap-2 text-xs text-text-muted">
            Rule
            <select
              className={fieldClass}
              value={s.notificationRule}
              onChange={(e) => update({ notificationRule: e.target.value as EnterpriseSettings['notificationRule'] })}
              disabled={!s.notificationsEnabled}
            >
              <option value="all">All alerts</option>
              <option value="risk-only">Risk and critical only</option>
              <option value="digest">Daily digest</option>
            </select>
          </label>
          <label className="mt-3 flex items-center gap-2 text-xs text-text-muted">
            Default export format
            <select
              className={fieldClass}
              value={s.exportFormat}
              onChange={(e) => update({ exportFormat: e.target.value as EnterpriseSettings['exportFormat'] })}
            >
              <option value="csv">CSV</option>
              <option value="json">JSON</option>
              <option value="print">Print / PDF</option>
            </select>
          </label>
        </GlassPanel>

        {/* Workspace & users */}
        <GlassPanel level="panel" className="!p-5">
          <h2 className="flex items-center gap-2 text-[11px] font-bold uppercase tracking-widest text-text-secondary mb-4">
            <Users2 size={13} aria-hidden="true" />
            Workspace, users & permissions
          </h2>
          <p className="text-xs text-text-muted mb-3">
            Lefokisi Demo Workspace · fictional team for permission illustration.
          </p>
          <ul className="space-y-2">
            {FICTIONAL_USERS.map((u) => (
              <li key={u.name} className="flex items-center justify-between gap-3 rounded-xl border border-white/5 bg-ink-900/50 p-3 text-[13px]">
                <div>
                  <p className="font-medium text-white/90">{u.name}</p>
                  <p className="text-xs text-text-muted">{u.dept}</p>
                </div>
                <span className="rounded-full border border-white/10 bg-white/5 px-2.5 py-0.5 text-[11px] text-text-secondary">
                  {u.role}
                </span>
              </li>
            ))}
          </ul>
        </GlassPanel>

        {/* Integrations */}
        <GlassPanel level="panel" className="!p-5">
          <h2 className="flex items-center gap-2 text-[11px] font-bold uppercase tracking-widest text-text-secondary mb-4">
            <KeyRound size={13} aria-hidden="true" />
            Integrations (simulated)
          </h2>
          <ul className="space-y-2 text-[13px]">
            {[
              ['Listening provider', 'SIM-KEY •••• 4d2f', 'connected (simulated)'],
              ['Broadcast transcription', 'SIM-KEY •••• 91ac', 'connected (simulated)'],
              ['LLM gateway', 'not configured', 'production roadmap'],
            ].map(([name, key, status]) => (
              <li key={name} className="flex items-center justify-between gap-3 rounded-xl border border-white/5 bg-ink-900/50 p-3">
                <div>
                  <p className="font-medium text-white/90">{name}</p>
                  <p className="text-xs text-text-muted font-mono">{key}</p>
                </div>
                <span className="text-[11px] text-text-secondary">{status}</span>
              </li>
            ))}
          </ul>
          <p className="mt-3 text-xs text-text-muted">
            These are illustrative placeholders. The demo never requests, stores or transmits real
            API keys or credentials.
          </p>
        </GlassPanel>

        {/* Simulation & reset */}
        <GlassPanel level="panel" className="!p-5 xl:col-span-2">
          <h2 className="flex items-center gap-2 text-[11px] font-bold uppercase tracking-widest text-text-secondary mb-4">
            <Presentation size={13} aria-hidden="true" />
            Simulation & presentation
          </h2>
          <div className="flex flex-wrap items-center gap-3">
            <Button
              variant={state.enterprise.presentationMode ? 'secondary' : 'primary'}
              onClick={() => {
                dispatch({ type: 'presentation-mode', on: !state.enterprise.presentationMode });
                if (!state.enterprise.presentationMode) navigate('/overview');
              }}
            >
              {state.enterprise.presentationMode ? 'End Presentation Mode' : 'Start Presentation Mode'}
            </Button>
            <p className="text-xs text-text-muted max-w-md">
              Presentation Mode locks a stable seeded scenario, accelerates the simulation clock and
              starts the guided walkthrough path from the Overview.
            </p>
          </div>
          <div className="mt-5 border-t border-white/5 pt-4 flex flex-wrap items-center gap-3">
            {!confirmReset ? (
              <Button variant="danger" onClick={() => setConfirmReset(true)} icon={<RotateCcw size={14} aria-hidden="true" />}>
                Reset all demo data
              </Button>
            ) : (
              <>
                <span className="text-[13px] text-text-secondary">
                  Restore the exact seeded baseline? Saved searches, campaigns, reports and audit
                  history from this session will be cleared.
                </span>
                <Button
                  variant="danger"
                  onClick={() => {
                    dispatch({ type: 'reset' });
                    setConfirmReset(false);
                    navigate('/overview');
                  }}
                >
                  Confirm reset
                </Button>
                <Button variant="ghost" onClick={() => setConfirmReset(false)}>
                  Cancel
                </Button>
              </>
            )}
          </div>
        </GlassPanel>
      </div>

      <p className="text-[11px] text-text-muted">
        Audit note: every settings change, simulation-speed change and reset is recorded in the
        Governance audit trail.
      </p>
    </div>
  );
}

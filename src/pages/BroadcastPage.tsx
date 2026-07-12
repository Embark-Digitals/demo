import { useEffect, useMemo, useRef, useState } from 'react';
import { Flag, Pause, Play, Radio as RadioIcon, Search as SearchIcon } from 'lucide-react';
import { GlassPanel } from '../components/ui/GlassPanel';
import { Button } from '../components/ui/Button';
import { DemoDisclaimer } from '../components/ui/DemoDisclaimer';
import { PageHeader, StatChip, fieldClass } from '../components/enterprise/common';
import { RecordDrawer } from '../components/enterprise/records';
import { ExportMenu } from '../components/enterprise/ExportMenu';
import { AIInsightCard } from '../components/enterprise/AIInsightCard';
import { useDemo } from '../app/store';
import { getBroadcast, getTranscript, stations, topicLabel } from '../services/enterprise/demoDataEngine';
import type { SearchHit } from '../types/enterprise';

const LIVE_COUNT = 24;

export default function BroadcastPage() {
  const { dispatch } = useDemo();
  const [selected, setSelected] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [position, setPosition] = useState(0);
  const [transcriptQuery, setTranscriptQuery] = useState('');
  const [open, setOpen] = useState<SearchHit | null>(null);
  const [marked, setMarked] = useState<string[]>([]);
  const liveRegion = useRef<HTMLParagraphElement>(null);

  const broadcast = getBroadcast(selected);
  const station = stations.find((s) => s.id === broadcast.stationId)!;
  const transcript = useMemo(() => getTranscript(selected), [selected]);

  const recent = useMemo(() => Array.from({ length: LIVE_COUNT }, (_, i) => getBroadcast(i)), []);

  // Local playback timer (separate from the global clock, cleaned up properly).
  useEffect(() => {
    if (!playing) return;
    const id = window.setInterval(() => {
      setPosition((p) => {
        if (p + 1 >= broadcast.durationSec) {
          setPlaying(false);
          return broadcast.durationSec;
        }
        return p + 1;
      });
    }, 1000);
    return () => window.clearInterval(id);
  }, [playing, broadcast.durationSec]);

  useEffect(() => {
    setPosition(0);
    setPlaying(false);
  }, [selected]);

  const activeSegment = transcript.filter((s) => s.atSec <= position).length - 1;
  const matches = transcriptQuery.trim()
    ? transcript.filter((s) => s.text.toLowerCase().includes(transcriptQuery.toLowerCase()))
    : [];

  const jumpToKeyword = (kw: string) => {
    const seg = transcript.find((s) => s.keywords.includes(kw) || s.text.toLowerCase().includes(kw));
    if (seg) setPosition(seg.atSec);
  };

  const markMoment = () => {
    const seg = transcript[Math.max(0, activeSegment)];
    setMarked((m) => [...new Set([...m, seg.id])]);
    dispatch({
      type: 'create-report',
      report: {
        id: `rpt-user-${Date.now()}`,
        kind: 'report',
        type: 'broadcast',
        title: `Broadcast clip — ${station.name} ${new Date().toLocaleTimeString('en-ZA')}`,
        createdAt: new Date().toISOString(),
        periodLabel: 'Clip',
        campaignId: broadcast.campaignId,
        favourite: false,
        archived: false,
        schedule: 'none',
        supportingIds: [broadcast.id],
      },
    });
  };

  const fmt = (sec: number) =>
    `${Math.floor(sec / 60)}:${String(Math.floor(sec % 60)).padStart(2, '0')}`;

  return (
    <div className="flex flex-col gap-6 pb-12">
      <DemoDisclaimer />
      <PageHeader
        title="Live Broadcast Monitor"
        description="A fully simulated television and radio environment: programmes, speakers, rolling transcripts and keyword intelligence. No real broadcast is monitored."
        actions={
          <ExportMenu
            filename={`insight360-transcript-${broadcast.id}`}
            title={`Transcript — ${station.name} · ${broadcast.programme}`}
            rows={transcript.map((s) => ({
              at: fmt(s.atSec),
              speaker: s.speaker,
              text: s.text,
              sentiment: s.sentiment,
            }))}
          />
        }
      />

      <div className="flex flex-wrap items-center gap-2">
        <StatChip label="Logical universe" value="11 200 mentions" />
        <StatChip label="Stations" value={String(stations.length)} />
        <StatChip label="Segment" value={`${fmt(position)} / ${fmt(broadcast.durationSec)}`} />
      </div>

      <div className="flex flex-col xl:flex-row gap-6">
        {/* Player + transcript */}
        <div className="flex-1 min-w-0 flex flex-col gap-4">
          <GlassPanel level="panel" className="!p-5">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <p className="flex items-center gap-2 text-[11px] font-bold uppercase tracking-widest text-brand-orange-primary">
                  <span className="pulse-dot h-2 w-2 rounded-full bg-brand-orange-bright" aria-hidden="true" />
                  Simulated live · {station.medium}
                </p>
                <h2 className="mt-1 text-base font-bold text-white">
                  {station.name} — {broadcast.programme}
                </h2>
                <p className="mt-1 text-xs text-text-secondary">
                  Topic: {topicLabel(broadcast.topicId)} · Speaker on air:{' '}
                  {transcript[Math.max(0, activeSegment)]?.speaker ?? broadcast.speaker} · Audience{' '}
                  {Intl.NumberFormat('en-ZA').format(broadcast.audience)}
                </p>
              </div>
              <div className="flex items-center gap-2">
                <Button
                  variant="primary"
                  onClick={() => setPlaying((p) => !p)}
                  icon={playing ? <Pause size={14} aria-hidden="true" /> : <Play size={14} aria-hidden="true" />}
                >
                  {playing ? 'Pause' : 'Play'}
                </Button>
                <Button variant="ghost" onClick={markMoment} icon={<Flag size={14} aria-hidden="true" />}>
                  Mark moment
                </Button>
              </div>
            </div>

            {/* Seek */}
            <div className="mt-4">
              <label htmlFor="seek" className="sr-only">
                Seek within segment
              </label>
              <input
                id="seek"
                type="range"
                min={0}
                max={broadcast.durationSec}
                value={position}
                onChange={(e) => setPosition(Number(e.target.value))}
                className="w-full accent-[#EA580C]"
              />
              <div className="flex justify-between text-[11px] text-text-muted tabular-nums">
                <span>{fmt(position)}</span>
                <span>{fmt(broadcast.durationSec)}</span>
              </div>
            </div>

            {/* Transcript search */}
            <div className="mt-3 flex flex-wrap items-center gap-3">
              <div className="relative flex-1 min-w-[200px]">
                <SearchIcon size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-text-muted" aria-hidden="true" />
                <label htmlFor="transcript-search" className="sr-only">
                  Search transcript
                </label>
                <input
                  id="transcript-search"
                  value={transcriptQuery}
                  onChange={(e) => setTranscriptQuery(e.target.value)}
                  placeholder="Search transcript…"
                  className={`${fieldClass} w-full pl-9`}
                />
              </div>
              <span className="text-[11px] text-text-muted">Jump to keyword:</span>
              {['deadline', 'portal', 'documents', 'helpline'].map((kw) => (
                <button
                  key={kw}
                  type="button"
                  onClick={() => jumpToKeyword(kw)}
                  className="transition-soft rounded-full border border-white/10 bg-white/5 px-3 py-1 text-xs text-text-secondary hover:bg-white/10 hover:text-text-primary"
                >
                  {kw}
                </button>
              ))}
            </div>
            {transcriptQuery && (
              <p className="mt-2 text-xs text-text-muted" aria-live="polite">
                {matches.length} matching line{matches.length === 1 ? '' : 's'}
                {matches.length > 0 && (
                  <button
                    type="button"
                    className="ml-2 text-brand-teal hover:underline"
                    onClick={() => setPosition(matches[0].atSec)}
                  >
                    Jump to first match
                  </button>
                )}
              </p>
            )}

            {/* Rolling transcript */}
            <ol className="mt-4 max-h-[340px] space-y-2 overflow-y-auto pr-1" aria-label="Rolling transcript">
              {transcript.map((seg, idx) => {
                const isActive = idx === activeSegment;
                const isMatch = transcriptQuery.trim() && seg.text.toLowerCase().includes(transcriptQuery.toLowerCase());
                return (
                  <li key={seg.id}>
                    <button
                      type="button"
                      onClick={() => setPosition(seg.atSec)}
                      className={`transition-soft w-full rounded-xl border p-3 text-left ${
                        isActive
                          ? 'border-brand-orange-primary/40 bg-brand-orange-ambient'
                          : isMatch
                            ? 'border-brand-teal/40 bg-brand-teal/10'
                            : 'border-white/5 bg-ink-900/50 hover:bg-ink-900'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-3 text-[11px] text-text-muted">
                        <span className="font-semibold text-text-secondary">{seg.speaker}</span>
                        <span className="tabular-nums">
                          {fmt(seg.atSec)} · {seg.sentiment}
                          {marked.includes(seg.id) && ' · ⚑ marked'}
                        </span>
                      </div>
                      <p className="mt-1 text-[13px] leading-relaxed text-text-secondary">{seg.text}</p>
                    </button>
                  </li>
                );
              })}
            </ol>
            <p ref={liveRegion} className="sr-only" aria-live="polite">
              {playing ? `Playing, ${transcript[Math.max(0, activeSegment)]?.speaker} speaking` : 'Paused'}
            </p>
          </GlassPanel>
        </div>

        {/* Station rail */}
        <aside className="w-full xl:w-96 shrink-0 flex flex-col gap-4">
          <GlassPanel level="panel" className="!p-5">
            <h2 className="flex items-center gap-2 text-[11px] font-bold uppercase tracking-widest text-text-secondary mb-3">
              <RadioIcon size={13} aria-hidden="true" />
              Recent broadcast mentions
            </h2>
            <ul className="max-h-[380px] space-y-2 overflow-y-auto pr-1">
              {recent.map((b, i) => {
                const stn = stations.find((s) => s.id === b.stationId)!;
                return (
                  <li key={b.id}>
                    <button
                      type="button"
                      onClick={() => setSelected(i)}
                      aria-pressed={i === selected}
                      className={`transition-soft w-full rounded-xl border p-3 text-left ${
                        i === selected
                          ? 'border-brand-orange-primary/40 bg-brand-orange-ambient'
                          : 'border-white/5 bg-ink-900/50 hover:bg-ink-900'
                      }`}
                    >
                      <div className="flex items-center justify-between text-[11px] text-text-muted">
                        <span className="font-semibold text-text-secondary">{stn.name}</span>
                        <span>{b.medium}</span>
                      </div>
                      <p className="mt-1 text-[13px] text-white/90">{b.programme}</p>
                      <p className="mt-0.5 text-xs text-text-secondary line-clamp-1">
                        {topicLabel(b.topicId)} · {b.sentiment}
                      </p>
                    </button>
                  </li>
                );
              })}
            </ul>
          </GlassPanel>

          <Button variant="secondary" onClick={() => setOpen(broadcast)}>
            Open full record & evidence
          </Button>

          <AIInsightCard module="broadcast" topicId={broadcast.topicId} campaignId={broadcast.campaignId} />
        </aside>
      </div>

      <RecordDrawer hit={open} onClose={() => setOpen(null)} />
    </div>
  );
}

import { useEffect, useRef, useState, type KeyboardEvent } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, BrainCircuit, Send, Sparkles, Trash2 } from 'lucide-react';
import { GlassPanel } from '../components/ui/GlassPanel';
import { Button } from '../components/ui/Button';
import { DemoDisclaimer } from '../components/ui/DemoDisclaimer';
import { PageHeader } from '../components/enterprise/common';
import { AssistantCard } from '../components/enterprise/AssistantCard';
import { useDemo } from '../app/store';
import { ASSISTANT_SUGGESTIONS, buildTurn } from '../services/enterprise/assistant';
import type { AssistantConfidence, AssistantMessage } from '../types/assistant';

const CONFIDENCE_STYLE: Record<AssistantConfidence, string> = {
  high: 'border-brand-green/30 bg-brand-green/10 text-brand-green',
  moderate: 'border-brand-orange-primary/30 bg-brand-orange-primary/10 text-brand-orange-primary',
  low: 'border-brand-red/30 bg-brand-red/10 text-brand-red',
};

function UserBubble({ text }: { text: string[] }) {
  return (
    <div className="flex justify-end">
      <div className="max-w-[85%] rounded-2xl rounded-br-sm border border-brand-orange-primary/25 bg-brand-orange-primary/10 px-4 py-2.5 text-[13px] leading-relaxed text-text-primary">
        {text.map((p) => (
          <p key={p}>{p}</p>
        ))}
      </div>
    </div>
  );
}

function AssistantBubble({ message }: { message: AssistantMessage }) {
  return (
    <div className="flex justify-start">
      <GlassPanel level="card" className="!p-4 max-w-[92%]" aria-label="Assistant answer">
        <div className="mb-2 flex items-center justify-between gap-3">
          <p className="flex items-center gap-2 text-[11px] font-bold uppercase tracking-widest text-brand-teal">
            <BrainCircuit size={14} aria-hidden="true" />
            Synthetic AI output
          </p>
          {message.confidence && (
            <span
              className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider ${CONFIDENCE_STYLE[message.confidence]}`}
            >
              {message.confidence} confidence
            </span>
          )}
        </div>

        <div className="space-y-2.5 text-[13px] leading-relaxed text-text-secondary">
          {message.text.map((p) => (
            <p key={p}>{p}</p>
          ))}
        </div>

        {message.card && (
          <div className="mt-4">
            <AssistantCard card={message.card} />
          </div>
        )}

        {message.route && (
          <Link
            to={message.route.to}
            className="transition-soft mt-4 inline-flex items-center gap-1.5 rounded-full border border-white/10 bg-surface-raised px-4 py-1.5 text-[12px] font-semibold text-text-primary hover:border-white/20 hover:bg-white/10"
          >
            {message.route.label}
            <ArrowRight size={13} aria-hidden="true" />
          </Link>
        )}

        <p className="mt-3 border-t border-white/5 pt-2.5 text-[11px] text-text-muted">
          Assembled from deterministic demo rules over simulated records — not a model inference, and
          not a live measurement. Every figure traces to the linked module.
        </p>
      </GlassPanel>
    </div>
  );
}

export default function AssistantPage() {
  const { state, dispatch } = useDemo();
  const messages = state.enterprise.assistant;
  const simMinutes = state.enterprise.clock.simMinutes;
  const [input, setInput] = useState('');
  const endRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    endRef.current?.scrollIntoView?.({ block: 'end' });
  }, [messages.length]);

  const send = (raw: string) => {
    const query = raw.trim();
    if (!query) return;
    const { user, reply } = buildTurn(query, simMinutes);
    dispatch({ type: 'assistant-turn', user, reply });
    setInput('');
  };

  const onKeyDown = (e: KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      send(input);
    }
  };

  return (
    <div className="flex flex-col gap-6 pb-12">
      <DemoDisclaimer />
      <PageHeader
        title="Intelligence Assistant"
        description="Ask the platform in plain language. It reasons over the same simulated universe as the dashboards and answers with a labelled briefing, an inline chart and a deep link to the full module."
        actions={
          messages.length > 0 ? (
            <Button
              variant="ghost"
              onClick={() => dispatch({ type: 'assistant-clear' })}
              icon={<Trash2 size={14} aria-hidden="true" />}
            >
              Clear conversation
            </Button>
          ) : undefined
        }
      />

      <div className="flex flex-col gap-4" aria-live="polite" aria-label="Conversation">
        {messages.length === 0 ? (
          <GlassPanel level="card" className="flex flex-col items-center gap-4 py-12 text-center">
            <span className="flex h-12 w-12 items-center justify-center rounded-full bg-brand-teal/10 text-brand-teal">
              <Sparkles size={22} aria-hidden="true" />
            </span>
            <h2 className="text-base font-bold text-white">Ask the intelligence, don't hunt the menu</h2>
            <p className="max-w-md text-sm text-text-secondary">
              Type a question and the assistant routes it to the right capability, returns a synthetic
              briefing with confidence, and links you straight to the full view.
            </p>
            <div className="flex flex-wrap items-center justify-center gap-2">
              {ASSISTANT_SUGGESTIONS.map((s) => (
                <button
                  key={s}
                  type="button"
                  onClick={() => send(s)}
                  className="transition-soft rounded-full border border-white/10 bg-ink-900/50 px-3.5 py-1.5 text-[12px] text-text-secondary hover:border-brand-teal/40 hover:text-text-primary"
                >
                  {s}
                </button>
              ))}
            </div>
          </GlassPanel>
        ) : (
          messages.map((m) =>
            m.role === 'user' ? (
              <UserBubble key={m.id} text={m.text} />
            ) : (
              <AssistantBubble key={m.id} message={m} />
            ),
          )
        )}
        <div ref={endRef} />
      </div>

      {messages.length > 0 && (
        <div className="flex flex-wrap items-center gap-2">
          {ASSISTANT_SUGGESTIONS.slice(0, 4).map((s) => (
            <button
              key={s}
              type="button"
              onClick={() => send(s)}
              className="transition-soft rounded-full border border-white/10 bg-ink-900/50 px-3 py-1 text-[11px] text-text-muted hover:border-brand-teal/40 hover:text-text-primary"
            >
              {s}
            </button>
          ))}
        </div>
      )}

      <GlassPanel level="panel" className="!p-3">
        <div className="flex items-end gap-2">
          <label htmlFor="assistant-input" className="sr-only">
            Ask the intelligence assistant
          </label>
          <textarea
            id="assistant-input"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={onKeyDown}
            rows={2}
            placeholder="Ask anything — e.g. “What are people saying about us this week?”"
            className="min-h-[44px] flex-1 resize-none rounded-xl border border-white/10 bg-ink-900/50 px-3 py-2 text-[13px] text-text-primary outline-none transition-soft placeholder:text-text-muted focus:border-brand-orange-primary/50"
          />
          <Button
            variant="primary"
            onClick={() => send(input)}
            disabled={!input.trim()}
            icon={<Send size={14} aria-hidden="true" />}
          >
            Ask
          </Button>
        </div>
      </GlassPanel>
    </div>
  );
}

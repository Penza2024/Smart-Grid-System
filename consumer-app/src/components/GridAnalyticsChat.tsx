import { useState, useRef, useEffect, useCallback } from 'react';
import { supabase } from '../lib/supabaseClient';
import '../styles/analytics-chat.css';

interface Metric {
  label: string;
  value: string;
  status: 'good' | 'warning' | 'danger' | 'info';
}

interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  text: string;
  metrics?: Metric[];
  insight?: string;
  timestamp: Date;
}

const QUICK_QUESTIONS = [
  { label: 'Peak power usage',    q: 'What is the peak household power consumption and when does it occur?' },
  { label: 'Demand patterns',     q: 'Describe the grid-wide power demand patterns over the last 24 hours.' },
  { label: 'Voltage health',      q: 'Are there any voltage anomalies or frequency deviations I should know about?' },
  { label: 'Cost this week',      q: 'What is the estimated energy cost for this week and how does it compare to average?' },
  { label: 'Predict next 6 hrs',  q: 'Based on current patterns, predict power demand for the next 6 hours.' },
  { label: 'Power factor',        q: 'What is the current power factor and what does it mean for grid efficiency?' },
];

function MetricCard({ metric }: { metric: Metric }) {
  return (
    <div className={`gac-metric gac-metric--${metric.status}`}>
      <span className="gac-metric__label">{metric.label}</span>
      <span className="gac-metric__value">{metric.value}</span>
    </div>
  );
}

function TypingIndicator() {
  return (
    <div className="gac-bubble gac-bubble--assistant gac-bubble--typing">
      <span /><span /><span />
    </div>
  );
}

export function GridAnalyticsChat() {
  const [open, setOpen]       = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput]     = useState('');
  const [loading, setLoading] = useState(false);
  const bottomRef = useRef<HTMLDivElement>(null);
  const inputRef  = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, loading]);

  useEffect(() => {
    if (open && messages.length === 0) {
      setMessages([{
        id: 'welcome',
        role: 'assistant',
        text: 'Hello! I can analyse your grid data and answer questions about power usage, demand patterns, costs, and predictions. What would you like to know?',
        timestamp: new Date(),
      }]);
    }
  }, [open, messages.length]);

  const ask = useCallback(async (question: string) => {
    if (!question.trim() || loading) return;

    const userMsg: ChatMessage = {
      id: Date.now().toString(),
      role: 'user',
      text: question.trim(),
      timestamp: new Date(),
    };
    setMessages(prev => [...prev, userMsg]);
    setInput('');
    setLoading(true);

    try {
      const { data: { session } } = await supabase.auth.getSession();
      const anonKey    = import.meta.env.VITE_SUPABASE_ANON_KEY ?? '';
      const projectUrl = import.meta.env.VITE_SUPABASE_URL ?? '';
      const headers: Record<string, string> = {
        'Content-Type': 'application/json',
        apikey: anonKey,
      };
      if (session?.access_token) headers['Authorization'] = `Bearer ${session.access_token}`;

      const res = await fetch(`${projectUrl}/functions/v1/analytics-chat`, {
        method: 'POST',
        headers,
        body: JSON.stringify({ question: question.trim() }),
      });

      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const data = await res.json();

      const assistantMsg: ChatMessage = {
        id: (Date.now() + 1).toString(),
        role: 'assistant',
        text: data.answer ?? 'I could not retrieve an answer. Please try again.',
        metrics: data.metrics ?? [],
        insight: data.insight ?? '',
        timestamp: new Date(),
      };
      setMessages(prev => [...prev, assistantMsg]);
    } catch (err) {
      const errMsg = err instanceof Error ? err.message : 'Unknown error';
      setMessages(prev => [...prev, {
        id: (Date.now() + 1).toString(),
        role: 'assistant',
        text: `Sorry, I could not reach the analytics service. (${errMsg})`,
        timestamp: new Date(),
      }]);
    } finally {
      setLoading(false);
      inputRef.current?.focus();
    }
  }, [loading]);

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      ask(input);
    }
  };

  return (
    <>
      {/* Floating trigger button */}
      <button
        className={`gac-trigger ${open ? 'gac-trigger--active' : ''}`}
        onClick={() => setOpen(o => !o)}
        aria-label="Open analytics chat"
        title="Ask about your grid data"
      >
        <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
          <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm0 18c-4.41 0-8-3.59-8-8s3.59-8 8-8 8 3.59 8 8-3.59 8-8 8zm-1-13h2v6h-2zm0 8h2v2h-2z"
                fill="currentColor"/>
          <circle cx="17" cy="7" r="4" fill="var(--zesco-accent)" stroke="white" strokeWidth="1.5"/>
          <text x="17" y="10.5" textAnchor="middle" fontSize="5" fill="white" fontWeight="bold">AI</text>
        </svg>
        {!open && <span className="gac-trigger__pulse" />}
      </button>

      {/* Chat panel */}
      {open && (
        <div className="gac-panel">
          {/* Header */}
          <div className="gac-header">
            <div className="gac-header__info">
              <div className="gac-header__icon">⚡</div>
              <div>
                <div className="gac-header__title">Grid Analytics AI</div>
                <div className="gac-header__sub">Powered by live ESP32 data</div>
              </div>
            </div>
            <button className="gac-close" onClick={() => setOpen(false)} aria-label="Close">✕</button>
          </div>

          {/* Quick questions */}
          {messages.length <= 1 && (
            <div className="gac-quick">
              <p className="gac-quick__label">Quick questions</p>
              <div className="gac-quick__chips">
                {QUICK_QUESTIONS.map(q => (
                  <button
                    key={q.label}
                    className="gac-chip"
                    onClick={() => ask(q.q)}
                    disabled={loading}
                  >
                    {q.label}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Messages */}
          <div className="gac-messages">
            {messages.map(msg => (
              <div key={msg.id} className={`gac-message gac-message--${msg.role}`}>
                <div className={`gac-bubble gac-bubble--${msg.role}`}>
                  {msg.text}
                </div>
                {msg.metrics && msg.metrics.length > 0 && (
                  <div className="gac-metrics">
                    {msg.metrics.map((m, i) => <MetricCard key={i} metric={m} />)}
                  </div>
                )}
                {msg.insight && (
                  <div className="gac-insight">
                    <span className="gac-insight__icon">💡</span>
                    {msg.insight}
                  </div>
                )}
                <div className="gac-ts">
                  {msg.timestamp.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                </div>
              </div>
            ))}
            {loading && <div className="gac-message gac-message--assistant"><TypingIndicator /></div>}
            <div ref={bottomRef} />
          </div>

          {/* Input */}
          <div className="gac-input-row">
            <textarea
              ref={inputRef}
              className="gac-input"
              rows={1}
              placeholder="Ask about power, demand, cost, predictions…"
              value={input}
              onChange={e => setInput(e.target.value)}
              onKeyDown={handleKeyDown}
              disabled={loading}
            />
            <button
              className="gac-send"
              onClick={() => ask(input)}
              disabled={loading || !input.trim()}
              aria-label="Send"
            >
              <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
                <path d="M2 21l21-9L2 3v7l15 2-15 2v7z" fill="currentColor"/>
              </svg>
            </button>
          </div>
        </div>
      )}
    </>
  );
}

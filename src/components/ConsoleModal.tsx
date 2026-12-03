import React, { useEffect, useRef, useState } from 'react';
import { Terminal, X } from 'lucide-react';
import { GameState } from '../types/game';

export interface ConsoleLogEntry {
  id: string;
  command?: string;
  lines: string[];
  ok: boolean;
}

interface ConsoleModalProps {
  gameState: GameState;
  logs: ConsoleLogEntry[];
  onExecute: (command: string) => void;
  onClose: () => void;
}

export const ConsoleModal: React.FC<ConsoleModalProps> = ({
  gameState,
  logs,
  onExecute,
  onClose,
}) => {
  const [input, setInput] = useState('');
  const [history, setHistory] = useState<string[]>([]);
  const [historyIdx, setHistoryIdx] = useState<number>(-1);
  const inputRef = useRef<HTMLInputElement>(null);
  const logEndRef = useRef<HTMLDivElement>(null);

  const player = gameState.countries[gameState.playerCountryId];

  useEffect(() => {
    inputRef.current?.focus();
  }, []);

  useEffect(() => {
    logEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [logs]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const cmd = input.trim();
    if (!cmd) return;
    onExecute(cmd);
    setHistory((prev) => [cmd, ...prev].slice(0, 40));
    setHistoryIdx(-1);
    setInput('');
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'ArrowUp') {
      e.preventDefault();
      const nextIdx = Math.min(history.length - 1, historyIdx + 1);
      if (history[nextIdx] !== undefined) {
        setHistoryIdx(nextIdx);
        setInput(history[nextIdx]);
      }
    } else if (e.key === 'ArrowDown') {
      e.preventDefault();
      const nextIdx = historyIdx - 1;
      if (nextIdx < 0) {
        setHistoryIdx(-1);
        setInput('');
      } else if (history[nextIdx] !== undefined) {
        setHistoryIdx(nextIdx);
        setInput(history[nextIdx]);
      }
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/65 flex items-center justify-center p-4">
      <div
        role="dialog"
        aria-modal="true"
        aria-label="Command Console"
        className="w-full max-w-2xl bg-slate-950 border border-amber-500/70 rounded-xl shadow-2xl overflow-hidden flex flex-col max-h-[78vh]"
      >
        <div className="flex items-center justify-between px-4 py-2.5 bg-slate-900 border-b border-slate-800">
          <div className="flex items-center gap-2">
            <Terminal className="w-4 h-4 text-amber-400" />
            <h2 className="font-display text-sm font-bold text-amber-200">
              Developer & Scenario Console
            </h2>
            {player && (
              <span className="font-mono-nums text-[11px] px-1.5 py-0.5 rounded bg-slate-800 border border-slate-700 text-sky-300">
                Playing: [{player.tag}] {player.name}
              </span>
            )}
            {gameState.tdebugMode && (
              <span className="font-mono-nums text-[10px] px-1.5 py-0.5 rounded bg-emerald-950 border border-emerald-600 text-emerald-300">
                TDEBUG ON
              </span>
            )}
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close Console"
            className="p-1 rounded bg-slate-800 hover:bg-slate-700 text-slate-300"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="px-4 py-2 bg-slate-900/50 border-b border-slate-800/80 text-[11px] text-slate-400 font-mono-nums flex flex-wrap gap-x-4 gap-y-1">
          <span>
            <strong className="text-amber-300">Tdebug [TAG]</strong>: Toggle map debug & inspect country
          </span>
          <span>
            <strong className="text-amber-300">Annex &lt;TAG&gt;</strong>: Annex country
          </span>
          <span>
            <strong className="text-amber-300">Tag &lt;TAG&gt;</strong>: Switch nation
          </span>
          <span>
            <strong className="text-amber-300">tags</strong>: List all tags
          </span>
        </div>

        <div className="flex-1 overflow-y-auto p-3.5 space-y-2.5 font-mono-nums text-xs bg-black/55 min-h-[220px]">
          {logs.length === 0 ? (
            <div className="text-slate-500">
              Console ready. Type &quot;tags&quot; to inspect 3-letter country tags, or &quot;help&quot;.
            </div>
          ) : (
            logs.map((entry) => (
              <div key={entry.id} className="space-y-0.5">
                {entry.command && (
                  <div className="text-amber-300 font-semibold">&gt; {entry.command}</div>
                )}
                {entry.lines.map((line, i) => (
                  <div
                    key={i}
                    className={`whitespace-pre-wrap break-words ${
                      entry.ok ? 'text-slate-200' : 'text-red-400'
                    }`}
                  >
                    {line}
                  </div>
                ))}
              </div>
            ))
          )}
          <div ref={logEndRef} />
        </div>

        <form
          onSubmit={handleSubmit}
          className="flex items-center gap-2 px-3 py-2.5 bg-slate-900 border-t border-slate-800"
        >
          <span className="font-mono-nums text-amber-400 font-bold text-sm">&gt;</span>
          <input
            ref={inputRef}
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="Enter command (e.g. Tdebug PIE, Tag VEN, Annex LOM)..."
            aria-label="Console command input"
            className="flex-1 bg-slate-950 border border-slate-700 rounded px-2.5 py-1.5 font-mono-nums text-xs text-slate-100 focus:outline-none focus:border-amber-500"
          />
          <button
            type="submit"
            className="px-3 py-1.5 rounded bg-amber-600 hover:bg-amber-500 text-xs font-semibold text-white"
          >
            Run
          </button>
        </form>
      </div>
    </div>
  );
};

import React, { useState } from 'react';
import { GameState, PeaceDealAction } from '../types/game';
import { RegionFlag } from './FlagsAndIcons';

interface PeaceDealModalProps {
  gameState: GameState;
  onConfirmPeaceDeal: (actions: PeaceDealAction[]) => void;
}

export const PeaceDealModal: React.FC<PeaceDealModalProps> = ({
  gameState,
  onConfirmPeaceDeal,
}) => {
  const deal = gameState.pendingPeaceDeal;
  const [decisions, setDecisions] = useState<Record<string, PeaceDealAction['action']>>(() => {
    const init: Record<string, PeaceDealAction['action']> = {};
    if (deal) {
      for (const sid of deal.allLoserStateIds) {
        init[sid] = 'annex';
      }
    }
    return init;
  });

  if (!deal) return null;

  const loser = gameState.countries[deal.loserCountryId];
  const winner = gameState.countries[deal.winnerCountryId];
  if (!loser || !winner) return null;

  const setAll = (action: PeaceDealAction['action']) => {
    const next: Record<string, PeaceDealAction['action']> = {};
    for (const sid of deal.allLoserStateIds) next[sid] = action;
    setDecisions(next);
  };

  return (
    <div className="fixed inset-0 z-40 bg-slate-950/75 flex items-center justify-center p-4">
      <div
        role="dialog"
        aria-modal="true"
        aria-label="Peace Deal Conference"
        className="w-full max-w-2xl bg-slate-950 border border-amber-500/60 rounded-xl p-5 shadow-2xl space-y-4 max-h-[90vh] flex flex-col"
      >
        <div className="flex items-center justify-between border-b border-slate-800 pb-3">
          <div className="flex items-center gap-3">
            <RegionFlag flagId={winner.flagId} width={36} height={24} />
            <div>
              <h2 className="font-display text-lg font-bold text-amber-200">
                Peace Treaty of {loser.name}
              </h2>
              <p className="text-xs text-slate-400">
                {loser.name} capitulated (80%+ provinces occupied). Choose the fate of each state.
              </p>
            </div>
          </div>
          <RegionFlag flagId={loser.flagId} width={36} height={24} />
        </div>

        {/* Presets */}
        <div className="flex flex-wrap items-center gap-2 text-xs">
          <span className="text-slate-400">Quick Treaty:</span>
          <button
            type="button"
            onClick={() => setAll('annex')}
            className="px-2.5 py-1 rounded bg-red-900/70 hover:bg-red-800 text-red-100 border border-red-700"
          >
            Annex All States
          </button>
          <button
            type="button"
            onClick={() => setAll('puppet_state')}
            className="px-2.5 py-1 rounded bg-sky-900/70 hover:bg-sky-800 text-sky-100 border border-sky-700"
          >
            Puppet Country / States
          </button>
          <button
            type="button"
            onClick={() => setAll('release')}
            className="px-2.5 py-1 rounded bg-emerald-900/70 hover:bg-emerald-800 text-emerald-100 border border-emerald-700"
          >
            Release Nations
          </button>
        </div>

        {/* Per-State Choices */}
        <div className="overflow-y-auto space-y-2 pr-1 flex-1">
          {deal.allLoserStateIds.map((sid) => {
            const st = gameState.states[sid];
            if (!st) return null;
            const current = decisions[sid] || 'annex';
            return (
              <div
                key={sid}
                className="flex flex-wrap items-center justify-between gap-2 bg-slate-900 border border-slate-800 rounded-lg px-3 py-2 text-xs"
              >
                <div>
                  <div className="font-semibold text-slate-100">{st.name}</div>
                  <div className="text-[11px] text-slate-400 font-mono-nums">
                    €{st.gdpBillions}B GDP · {st.civs}C / {st.mils}M / {st.docks}D
                  </div>
                </div>
                <div className="flex items-center gap-1">
                  {(
                    [
                      { id: 'annex', label: 'Annex State' },
                      { id: 'puppet_state', label: 'Puppet' },
                      { id: 'release', label: 'Release' },
                    ] as const
                  ).map((opt) => (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() =>
                        setDecisions((prev) => ({ ...prev, [sid]: opt.id }))
                      }
                      className={`px-2.5 py-1 rounded font-semibold transition-colors ${
                        current === opt.id
                          ? 'bg-amber-600 text-white'
                          : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
                      }`}
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>
              </div>
            );
          })}
        </div>

        <div className="pt-2 border-t border-slate-800 flex justify-end">
          <button
            type="button"
            onClick={() =>
              onConfirmPeaceDeal(
                deal.allLoserStateIds.map((stateId) => ({
                  stateId,
                  action: decisions[stateId] || 'annex',
                }))
              )
            }
            className="px-5 py-2 rounded-lg bg-amber-600 hover:bg-amber-500 text-white font-semibold text-sm"
          >
            Sign Peace Treaty
          </button>
        </div>
      </div>
    </div>
  );
};

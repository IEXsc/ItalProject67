import React from 'react';
import { CountryRankingEntry } from '../types/game';
import { IdeologyIcon32, RegionFlag } from './FlagsAndIcons';

interface RankingModalProps {
  rankings: CountryRankingEntry[];
  onPlayAgain: () => void;
}

export const RankingModal: React.FC<RankingModalProps> = ({ rankings, onPlayAgain }) => {
  const playerRank = rankings.findIndex((r) => r.isPlayer) + 1;

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/85 flex items-center justify-center p-4">
      <div
        role="dialog"
        aria-modal="true"
        aria-label="2031 Final Regional Rankings"
        className="w-full max-w-3xl bg-slate-950 border border-amber-500/70 rounded-xl p-6 shadow-2xl space-y-4 max-h-[90vh] flex flex-col"
      >
        <div className="flex items-center justify-between border-b border-slate-800 pb-3">
          <div>
            <h2 className="font-display text-2xl font-bold text-amber-200">
              2031 Campaign Conclusion
            </h2>
            <p className="text-xs text-slate-300">
              Final Standing of All Italian Regions · Your Placement: #{playerRank}
            </p>
          </div>
          <button
            type="button"
            data-start="true"
            onClick={onPlayAgain}
            className="px-4 py-2 rounded-lg bg-amber-600 hover:bg-amber-500 text-white font-semibold text-sm"
          >
            Play Again
          </button>
        </div>

        <div className="overflow-y-auto flex-1 pr-1">
          <table className="w-full text-left text-xs border-collapse">
            <thead className="sticky top-0 bg-slate-950 border-b border-slate-800 text-slate-400">
              <tr>
                <th className="py-2 px-2">#</th>
                <th className="py-2 px-2">Region / Nation</th>
                <th className="py-2 px-2">Ideology</th>
                <th className="py-2 px-2 text-right">States</th>
                <th className="py-2 px-2 text-right">GDP (€B)</th>
                <th className="py-2 px-2 text-right">Military</th>
                <th className="py-2 px-2 text-right">Score</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/70">
              {rankings.map((entry, idx) => (
                <tr
                  key={entry.countryId}
                  className={
                    entry.isPlayer ? 'bg-amber-950/40 text-amber-100' : 'text-slate-200'
                  }
                >
                  <td className="py-2 px-2 font-mono-nums font-bold">{idx + 1}</td>
                  <td className="py-2 px-2">
                    <div className="flex items-center gap-2">
                      <RegionFlag flagId={entry.flagId} width={26} height={17} />
                      <span className="font-semibold">
                        {entry.name} {entry.isPlayer ? '(You)' : ''}
                      </span>
                    </div>
                  </td>
                  <td className="py-2 px-2">
                    <div className="flex items-center gap-1.5">
                      <IdeologyIcon32 ideology={entry.ideology} className="scale-75 -mx-1" />
                      <span>{entry.ideology}</span>
                    </div>
                  </td>
                  <td className="py-2 px-2 text-right font-mono-nums">{entry.statesOwned}</td>
                  <td className="py-2 px-2 text-right font-mono-nums">
                    €{entry.totalGdp.toFixed(1)}B
                  </td>
                  <td className="py-2 px-2 text-right font-mono-nums">{entry.militaryPower}</td>
                  <td className="py-2 px-2 text-right font-mono-nums font-bold text-amber-300">
                    {entry.score.toLocaleString()}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

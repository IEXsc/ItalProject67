import React from 'react';
import { getFormables, REGION_SEEDS } from '../data/italyMapData';
import { GameState } from '../types/game';
import { IdeologyIcon32, RegionFlag } from './FlagsAndIcons';

interface TitleScreenProps {
  gameState: GameState;
  selectedRegionId: string;
  onSelectRegion: (regionId: string) => void;
  onStartCampaign: () => void;
}

export const TitleScreen: React.FC<TitleScreenProps> = ({
  gameState,
  selectedRegionId,
  onSelectRegion,
  onStartCampaign,
}) => {
  const selectedRegion =
    REGION_SEEDS.find((r) => r.id === selectedRegionId) || REGION_SEEDS[2]; // Lombardy default
  const formables = getFormables().filter((f) =>
    f.eligibleRegions.includes(selectedRegion.id)
  );
  const regionStates = Object.values(gameState.states).filter(
    (s) => s.regionId === selectedRegion.id
  );
  const regionProvincesCount = regionStates.reduce(
    (acc, s) => acc + s.provinceIds.length,
    0
  );
  const selectedIdeology =
    gameState.countries[selectedRegion.id]?.ideology || selectedRegion.ideology;

  return (
    <div className="fixed inset-0 z-30 flex items-center justify-between p-6 md:p-10 pointer-events-none bg-gradient-to-r from-slate-950/75 via-transparent to-slate-950/70">
      {/* Left: Title Lockup & Region List */}
      <div className="pointer-events-auto w-full max-w-md bg-slate-950/92 border border-slate-700/80 rounded-xl p-5 shadow-2xl flex flex-col max-h-[calc(100vh-48px)]">
        <div className="pb-4 border-b border-slate-800">
          <svg
            viewBox="0 0 280 48"
            className="w-60 h-11 mb-1"
            aria-label="Italia 2031 Emblem"
          >
            <rect x="0" y="6" width="5" height="34" fill="#16a34a" />
            <rect x="5" y="6" width="5" height="34" fill="#f8fafc" />
            <rect x="10" y="6" width="5" height="34" fill="#dc2626" />
            <text
              x="24"
              y="31"
              fill="#fef3c7"
              fontFamily="Cinzel, Georgia, serif"
              fontSize="24"
              fontWeight="700"
              letterSpacing="1.5"
            >
              ITALIA 2031
            </text>
          </svg>
          <p className="text-xs text-slate-300">
            Select one of the 20 Italian regions to lead from 2026 to 2031.
          </p>
        </div>

        <div className="overflow-y-auto py-3 pr-1 space-y-1.5 flex-1">
          {REGION_SEEDS.map((r) => {
            const active = r.id === selectedRegion.id;
            const liveIdeology = gameState.countries[r.id]?.ideology || r.ideology;
            return (
              <button
                key={r.id}
                type="button"
                onClick={() => onSelectRegion(r.id)}
                className={`w-full flex items-center justify-between px-3 py-2 rounded-lg border text-left transition-colors ${
                  active
                    ? 'bg-amber-950/60 border-amber-500 text-amber-100'
                    : 'bg-slate-900/75 border-slate-800 text-slate-200 hover:bg-slate-800/80'
                }`}
              >
                <div className="flex items-center gap-2.5 min-w-0">
                  <RegionFlag flagId={r.flagId} width={30} height={20} />
                  <div className="min-w-0">
                    <div className="text-xs font-semibold truncate">{r.name}</div>
                    <div className="text-[11px] text-slate-400">
                      {liveIdeology} · €{r.gdpBillions}B GDP
                    </div>
                  </div>
                </div>
                <IdeologyIcon32 ideology={liveIdeology} className="scale-75" />
              </button>
            );
          })}
        </div>

        <div className="pt-3 border-t border-slate-800 space-y-2">
          <button
            type="button"
            data-start="true"
            onClick={onStartCampaign}
            className="w-full py-2.5 px-4 rounded-lg bg-amber-600 hover:bg-amber-500 text-white font-semibold text-sm shadow-lg transition-colors"
          >
            Start Campaign as {selectedRegion.name}
          </button>
          <div className="text-[11px] text-slate-400 text-center whitespace-nowrap">
            Click province to select · S selects half · Right-click moves
          </div>
        </div>
      </div>

      {/* Right: Selected Region Briefing Card */}
      <div className="hidden lg:flex pointer-events-auto w-80 bg-slate-950/92 border border-slate-700/80 rounded-xl p-5 shadow-2xl flex-col gap-4">
        <div className="flex items-center gap-3 pb-3 border-b border-slate-800">
          <RegionFlag flagId={selectedRegion.flagId} width={48} height={32} />
          <div className="min-w-0">
            <h2 className="font-display text-lg font-bold text-slate-100 truncate">
              {selectedRegion.name}
            </h2>
            <div className="text-xs text-slate-400">
              Capital: {selectedRegion.capitalName}
            </div>
          </div>
        </div>

        <div className="flex items-center justify-between bg-slate-900 rounded-lg p-2.5 border border-slate-800">
          <div className="text-xs">
            <div className="text-slate-400">Ruling Ideology</div>
            <div className="font-semibold text-slate-100">{selectedIdeology}</div>
          </div>
          <IdeologyIcon32 ideology={selectedIdeology} />
        </div>

        <div className="grid grid-cols-2 gap-2 text-xs">
          <div className="bg-slate-900 rounded p-2 border border-slate-800">
            <div className="text-slate-400 text-[11px]">Regional GDP</div>
            <div className="font-mono-nums font-bold text-amber-200">
              €{selectedRegion.gdpBillions}B
            </div>
          </div>
          <div className="bg-slate-900 rounded p-2 border border-slate-800">
            <div className="text-slate-400 text-[11px]">States / Provinces</div>
            <div className="font-mono-nums font-bold text-slate-100">
              {regionStates.length} / {regionProvincesCount}
            </div>
          </div>
        </div>

        <div className="space-y-1.5">
          <div className="text-xs font-semibold text-amber-300">Available Formables</div>
          <div className="space-y-1.5">
            {formables.map((f) => (
              <div
                key={f.id}
                className="flex items-center gap-2 bg-slate-900/80 border border-slate-800 rounded px-2.5 py-1.5"
              >
                <RegionFlag flagId={f.flagId} width={26} height={17} />
                <span className="text-xs text-slate-200">{f.name}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

import React from 'react';
import { GameState, PlanDrawMode } from '../types/game';
import { UnitTypeIcon } from './FlagsAndIcons';

interface GeneralArmyBarProps {
  gameState: GameState;
  planDrawMode: PlanDrawMode;
  onSelectHalfDivisions: () => void;
  onClearDivisionSelection: () => void;
  onAssignSelectedToGeneral: (generalId: string) => void;
  onCreateGeneral: () => void;
  onSelectGeneral: (generalId: string) => void;
  onSetPlanDrawMode: (mode: PlanDrawMode) => void;
  onToggleOffensive: (generalId: string) => void;
  onClearBackline: (generalId: string) => void;
}

export const GeneralArmyBar: React.FC<GeneralArmyBarProps> = ({
  gameState,
  planDrawMode,
  onSelectHalfDivisions,
  onClearDivisionSelection,
  onAssignSelectedToGeneral,
  onCreateGeneral,
  onSelectGeneral,
  onSetPlanDrawMode,
  onToggleOffensive,
  onClearBackline,
}) => {
  const playerGenerals = Object.values(gameState.generals).filter(
    (g) => g.countryId === gameState.playerCountryId
  );
  const selectedDivs = gameState.selectedDivisionIds
    .map((id) => gameState.divisions[id])
    .filter(Boolean);

  const activeGen =
    (gameState.selectedGeneralId && gameState.generals[gameState.selectedGeneralId]) ||
    playerGenerals[0] ||
    null;

  return (
    <div className="fixed bottom-4 left-1/2 -translate-x-1/2 z-20 flex flex-col items-center gap-1.5 max-w-[calc(100vw-360px)] select-none">
      {/* Plan drawing prompt banner */}
      {planDrawMode && (
        <div className="bg-amber-950/95 border border-amber-500/80 text-amber-100 px-3 py-1.5 rounded-lg text-xs flex items-center gap-3 shadow-lg">
          <span>
            {planDrawMode.type === 'frontline'
              ? 'Click a foreign province to draw a colored Frontline along your shared border.'
              : planDrawMode.type === 'offensive'
                ? 'Click an enemy province to set the Offensive Plan arrow.'
                : 'Click provinces to add to your fixed Backline (never auto-changes).'}
          </span>
          <button
            type="button"
            onClick={() => onSetPlanDrawMode(null)}
            className="px-2 py-0.5 rounded bg-amber-700 hover:bg-amber-600 text-white font-semibold"
          >
            Done
          </button>
        </div>
      )}

      {/* Selected Divisions Strip */}
      {selectedDivs.length > 0 && (
        <div className="bg-slate-950/94 border border-slate-700 rounded-lg px-3 py-2 flex items-center gap-3 shadow-xl">
          <div className="flex items-center gap-2">
            <span className="text-xs font-semibold text-amber-200 font-mono-nums">
              {selectedDivs.length} Selected
            </span>
            <button
              type="button"
              onClick={onSelectHalfDivisions}
              className="px-2 py-0.5 rounded bg-slate-800 hover:bg-slate-700 border border-slate-600 text-[11px] font-medium text-slate-100"
              title="Shortcut: Press S"
            >
              Half [S]
            </button>
            <button
              type="button"
              onClick={onClearDivisionSelection}
              className="px-1.5 py-0.5 rounded bg-slate-900 hover:bg-slate-800 text-[11px] text-slate-400"
            >
              Clear
            </button>
          </div>

          <div className="flex items-center gap-1.5 max-w-md overflow-x-auto">
            {selectedDivs.slice(0, 6).map((d) => (
              <div
                key={d.id}
                className="flex items-center gap-1.5 bg-slate-900 border border-slate-700 rounded px-2 py-1 text-[11px]"
              >
                <UnitTypeIcon unitType={d.majorityUnit} size={13} />
                <span className="text-slate-200 whitespace-nowrap">{d.name}</span>
                <span className="font-mono-nums text-emerald-300">
                  {Math.round(d.organization)}/{d.maxOrganization}
                </span>
                {d.isEncircled && (
                  <span className="text-red-400 font-bold" title="Encircled: No supply to capital">
                    [!]
                  </span>
                )}
              </div>
            ))}
          </div>

          {activeGen && (
            <button
              type="button"
              onClick={() => onAssignSelectedToGeneral(activeGen.id)}
              className="px-2.5 py-1 rounded bg-sky-700 hover:bg-sky-600 text-[11px] font-semibold text-white whitespace-nowrap"
            >
              Assign to {activeGen.name.split(' ')[1]}
            </button>
          )}
        </div>
      )}

      {/* Battle Plans Bar ABOVE Generals */}
      {activeGen && (
        <div
          data-testid="battle-plans-bar"
          className="bg-slate-950/94 border border-slate-700/90 rounded-lg px-2.5 py-1.5 flex items-center gap-1.5 shadow-xl"
        >
          <button
            type="button"
            onClick={() =>
              onSetPlanDrawMode({ type: 'frontline', generalId: activeGen.id })
            }
            className={`px-2.5 py-1 rounded text-[11px] font-semibold whitespace-nowrap flex items-center gap-1.5 ${
              planDrawMode?.type === 'frontline'
                ? 'bg-sky-600 text-white'
                : 'bg-slate-800 hover:bg-slate-700 text-sky-200'
            }`}
          >
            {activeGen.frontlineTargetCountryId && (
              <span
                className="w-2.5 h-2.5 rounded-full border border-white/60 inline-block shrink-0"
                style={{ backgroundColor: activeGen.frontlineColor || '#38bdf8' }}
              />
            )}
            <span>Frontline ({activeGen.frontlineProvinces.length})</span>
          </button>
          <button
            type="button"
            onClick={() =>
              onSetPlanDrawMode({ type: 'offensive', generalId: activeGen.id })
            }
            className={`px-2.5 py-1 rounded text-[11px] font-semibold whitespace-nowrap ${
              planDrawMode?.type === 'offensive'
                ? 'bg-orange-600 text-white'
                : 'bg-slate-800 hover:bg-slate-700 text-orange-200'
            }`}
          >
            Offensive Plan
          </button>
          <button
            type="button"
            onClick={() => onToggleOffensive(activeGen.id)}
            disabled={!activeGen.frontlineTargetCountryId}
            className={`px-2.5 py-1 rounded text-[11px] font-bold whitespace-nowrap disabled:opacity-35 ${
              activeGen.offensiveActive
                ? 'bg-emerald-600 hover:bg-emerald-500 text-white'
                : 'bg-slate-700 hover:bg-slate-600 text-slate-100'
            }`}
          >
            {activeGen.offensiveActive ? 'Executing' : 'Execute'}
          </button>
          <button
            type="button"
            onClick={() =>
              onSetPlanDrawMode({ type: 'backline', generalId: activeGen.id })
            }
            className={`px-2.5 py-1 rounded text-[11px] font-semibold whitespace-nowrap ${
              planDrawMode?.type === 'backline'
                ? 'bg-indigo-600 text-white'
                : 'bg-slate-800 hover:bg-slate-700 text-indigo-200'
            }`}
          >
            Backline ({activeGen.backlineProvinces.length})
          </button>
          {activeGen.backlineProvinces.length > 0 && (
            <button
              type="button"
              onClick={() => onClearBackline(activeGen.id)}
              className="px-1.5 py-1 rounded bg-slate-900 hover:bg-slate-800 text-[10px] text-slate-400"
              title="Clear backline"
            >
              Clr
            </button>
          )}
        </div>
      )}

      {/* Generals Selector Row BELOW Battle Plans */}
      <div
        data-testid="generals-bar"
        className="bg-slate-950/94 border border-slate-700/90 rounded-lg px-3 py-1.5 flex items-center gap-1.5 shadow-2xl"
      >
        {playerGenerals.map((g) => {
          const count = Object.values(gameState.divisions).filter(
            (d) => d.generalId === g.id
          ).length;
          const isSelected = activeGen?.id === g.id;
          return (
            <button
              key={g.id}
              type="button"
              onClick={() => onSelectGeneral(g.id)}
              className={`px-2.5 py-1 rounded text-xs font-medium border transition-colors whitespace-nowrap ${
                isSelected
                  ? 'bg-slate-800 border-amber-500 text-amber-200'
                  : 'bg-slate-900 border-slate-800 text-slate-300 hover:bg-slate-800'
              }`}
            >
              {g.name} ({count})
            </button>
          );
        })}
        <button
          type="button"
          onClick={onCreateGeneral}
          className="px-2 py-1 rounded bg-slate-900 hover:bg-slate-800 border border-slate-700 text-xs text-slate-300"
          title="Appoint New General"
        >
          +Gen
        </button>
      </div>
    </div>
  );
};

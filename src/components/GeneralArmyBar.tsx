import React from 'react';
import { Trash2 } from 'lucide-react';
import { GameState, PlanDrawMode } from '../types/game';
import { ExecuteArrowIcon32 } from './FlagsAndIcons';

interface GeneralArmyBarProps {
  gameState: GameState;
  planDrawMode: PlanDrawMode;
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

      {/* Battle Plans Bar ABOVE Generals */}
      {activeGen && (
        <div
          data-testid="battle-plans-bar"
          className="bg-slate-950/94 border border-slate-700/90 rounded-lg px-2.5 py-1.5 flex items-center gap-1.5 shadow-xl"
        >
          <button
            type="button"
            onClick={() => onAssignSelectedToGeneral(activeGen.id)}
            disabled={selectedDivs.length === 0}
            title={
              selectedDivs.length > 0
                ? `Assign ${selectedDivs.length} selected unit(s) to ${activeGen.name}`
                : 'Select division(s) first, then assign here or right-click a general below'
            }
            className="px-2.5 py-1 rounded text-[11px] font-semibold whitespace-nowrap bg-sky-700 hover:bg-sky-600 disabled:bg-slate-800 disabled:text-slate-500 disabled:opacity-60 text-white transition-colors"
          >
            Assign units
          </button>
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
            aria-label={
              activeGen.offensiveActive
                ? 'Executing offensive plan (click to halt)'
                : 'Execute offensive plan'
            }
            title={
              activeGen.offensiveActive
                ? 'Executing offensive plan — Click to halt'
                : 'Execute offensive plan'
            }
            className={`p-0.5 rounded border transition-colors disabled:opacity-35 ${
              activeGen.offensiveActive
                ? 'bg-emerald-600 hover:bg-emerald-500 border-emerald-400'
                : 'bg-slate-800 hover:bg-slate-700 border-slate-600'
            }`}
          >
            <ExecuteArrowIcon32 active={activeGen.offensiveActive} />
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
          <button
            type="button"
            onClick={onClearDivisionSelection}
            disabled={selectedDivs.length === 0}
            aria-label="Clear"
            title={
              selectedDivs.length > 0
                ? `Clear ${selectedDivs.length} selected unit(s)`
                : 'No units selected'
            }
            className="p-1.5 rounded bg-slate-800 hover:bg-slate-700 border border-slate-600/80 disabled:bg-slate-900 disabled:border-slate-800 disabled:opacity-35 transition-colors flex items-center justify-center"
          >
            <Trash2 className="w-4 h-4 text-red-500" />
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
              onContextMenu={(e) => {
                e.preventDefault();
                onAssignSelectedToGeneral(g.id);
              }}
              title="Left-click: select all units assigned · Right-click: assign selected units to this general"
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


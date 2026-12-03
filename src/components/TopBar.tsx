import React from 'react';
import { Pause, Play, FastForward, Users, Factory, Terminal } from 'lucide-react';
import {
  formatGameDate,
  getEffectiveCountryIndustry,
  getIdeologyModifiers,
  TOTAL_CAMPAIGN_DAYS,
} from '../engine/rules';
import { GameState } from '../types/game';
import { IdeologyIcon32, RegionFlag } from './FlagsAndIcons';

interface TopBarProps {
  gameState: GameState;
  onSetSpeed: (speed: 0 | 1 | 2 | 3 | 4 | 5) => void;
  onTogglePauseModal: () => void;
  onOpenConsole: () => void;
}

export const TopBar: React.FC<TopBarProps> = ({
  gameState,
  onSetSpeed,
  onTogglePauseModal,
  onOpenConsole,
}) => {
  const player = gameState.countries[gameState.playerCountryId];
  if (!player) return null;

  const mods = getIdeologyModifiers(player.ideology);
  const eff = getEffectiveCountryIndustry(gameState, player.id);

  return (
    <header className="fixed top-0 left-0 right-0 h-13 bg-slate-950/92 border-b border-slate-800 px-3 flex items-center justify-between gap-4 z-20 select-none">
      {/* Left: Country Flag, Name, Ideology 32x32, Manpower & Industry */}
      <div className="flex items-center gap-3 min-w-0">
        <RegionFlag flagId={player.flagId} width={38} height={25} />
        <div className="min-w-0">
          <div className="font-display text-sm font-bold text-slate-100 truncate">
            {player.name}{' '}
            <span className="font-mono-nums text-xs text-amber-300 font-semibold">
              [{player.tag}]
            </span>
          </div>
          <div className="text-[11px] text-slate-400 truncate">
            {player.ideology} · Ind {Math.round(mods.factoryOutputMult * 100)}% · Army{' '}
            {Math.round(mods.armyAttackMult * 100)}%
          </div>
        </div>
        <IdeologyIcon32 ideology={player.ideology} />

        <div className="hidden md:flex items-center gap-4 ml-3 pl-3 border-l border-slate-800 text-xs">
          <div className="flex items-center gap-1.5 text-slate-200" title="Available Manpower">
            <Users className="w-3.5 h-3.5 text-amber-400" />
            <span className="font-mono-nums font-semibold">
              {player.manpower.toLocaleString()}
            </span>
          </div>
          <div
            className="flex items-center gap-1.5 text-slate-300"
            title="Effective Factories (Civ / Mil / Dock)"
          >
            <Factory className="w-3.5 h-3.5 text-orange-400" />
            <span className="font-mono-nums">
              {eff.civs}C / {eff.mils}M / {eff.docks}D
            </span>
          </div>
          <div className="text-slate-400 font-mono-nums" title="National Industry Index">
            NII {(player.nationalIndustryIndex * 100).toFixed(0)}
          </div>
        </div>
      </div>

      {/* Right: Console Button, Date, Speed Controls & Menu */}
      <div className="flex items-center gap-2 shrink-0">
        <button
          type="button"
          onClick={onOpenConsole}
          aria-label="Open Console"
          title="Open Command Console (Tdebug, Annex, Tag)"
          className={`px-2 py-1 rounded border text-xs font-medium flex items-center gap-1 whitespace-nowrap shrink-0 transition-colors ${
            gameState.tdebugMode
              ? 'bg-emerald-950/90 border-emerald-600 text-emerald-200'
              : 'bg-slate-900 hover:bg-slate-800 border-slate-700 text-slate-200'
          }`}
        >
          <Terminal className="w-3.5 h-3.5 text-amber-400" />
          <span>Console</span>
        </button>

        <div className="text-right mr-2">
          <div className="font-mono-nums text-xs font-semibold text-amber-200">
            {formatGameDate(gameState.day)}
          </div>
          <div className="font-mono-nums text-[10px] text-slate-400">
            {Math.round((gameState.day / TOTAL_CAMPAIGN_DAYS) * 100)}% to 2031
          </div>
        </div>

        <div className="flex items-center bg-slate-900 border border-slate-800 rounded p-0.5 gap-0.5">
          <button
            type="button"
            onClick={(e) => {
              e.currentTarget.blur();
              onSetSpeed(0);
            }}
            className={`px-2 py-1 rounded text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
              gameState.speed === 0
                ? 'bg-red-600 text-white'
                : 'text-slate-300 hover:bg-slate-800'
            }`}
            aria-label="Pause time"
          >
            <Pause className="w-3.5 h-3.5" />
          </button>
          {([1, 2, 3, 5] as const).map((sp) => (
            <button
              key={sp}
              type="button"
              onClick={(e) => {
                e.currentTarget.blur();
                onSetSpeed(sp);
              }}
              className={`px-2 py-1 rounded text-xs font-mono-nums font-semibold transition-colors whitespace-nowrap shrink-0 flex items-center gap-0.5 ${
                gameState.speed === sp
                  ? sp === 5
                    ? 'bg-emerald-600 text-white'
                    : 'bg-amber-600 text-white'
                  : 'text-slate-300 hover:bg-slate-800'
              }`}
              aria-label={`Speed ${sp}x`}
            >
              {sp === 1 ? <Play className="w-3 h-3" /> : <FastForward className="w-3 h-3" />}
              <span>{sp}x</span>
            </button>
          ))}
        </div>

        <button
          type="button"
          onClick={onTogglePauseModal}
          className="px-3 py-1.5 rounded bg-slate-800 hover:bg-slate-700 border border-slate-700 text-xs font-medium text-slate-200 whitespace-nowrap shrink-0"
        >
          Menu
        </button>
      </div>
    </header>
  );
};


import React from 'react';
import {
  AlertTriangle,
  Anchor,
  Factory,
  Hammer,
  PackageX,
  ShieldAlert,
  Swords,
  Users,
  X,
} from 'lucide-react';
import { getPlayerAlerts, getWarOverviewSummary } from '../engine/rules';
import { GameState, HubTab } from '../types/game';
import { RegionFlag } from './FlagsAndIcons';

interface TopAlertsBarProps {
  gameState: GameState;
  onOpenTab: (tab: HubTab) => void;
  onOpenWarModal: () => void;
}

export const TopAlertsBar: React.FC<TopAlertsBarProps> = ({
  gameState,
  onOpenTab,
  onOpenWarModal,
}) => {
  const alerts = getPlayerAlerts(gameState);

  const items: {
    id: string;
    show: boolean;
    label: string;
    tone: 'warn' | 'danger' | 'war';
    icon: React.ReactNode;
    onClick: () => void;
  }[] = [
    {
      id: 'at_war',
      show: alerts.atWar,
      label: 'We are at war — Click for Capitulation & Faction Overview',
      tone: 'war',
      icon: <Swords className="w-4 h-4" />,
      onClick: onOpenWarModal,
    },
    ...alerts.incomingWarGoals.map((wg) => {
      const attacker = gameState.countries[wg.attackerId];
      return {
        id: `war_prep_${wg.id}`,
        show: !!attacker,
        label: `${attacker?.name || wg.attackerId} preparing war against us (${wg.daysRemaining}d)`,
        tone: 'war' as const,
        icon: (
          <span className="relative flex items-center gap-0.5">
            {attacker && <RegionFlag flagId={attacker.flagId} width={20} height={13} />}
            <Swords className="w-3.5 h-3.5 text-red-300" />
          </span>
        ),
        onClick: () => onOpenTab('diplo'),
      };
    }),
    ...alerts.outgoingWarGoals.map((wg) => {
      const target = gameState.countries[wg.targetId];
      return {
        id: `war_out_${wg.id}`,
        show: !!target,
        label: `Justifying war on ${target?.name || wg.targetId} (${wg.daysRemaining}d left)`,
        tone: 'warn' as const,
        icon: (
          <span className="relative flex items-center gap-0.5">
            <Swords className="w-3.5 h-3.5 text-amber-300" />
            {target && <RegionFlag flagId={target.flagId} width={20} height={13} />}
          </span>
        ),
        onClick: () => onOpenTab('decisions'),
      };
    }),
    {
      id: 'not_training',
      show: alerts.notTraining,
      label: 'Not training anybody',
      tone: 'warn',
      icon: <ShieldAlert className="w-4 h-4" />,
      onClick: () => onOpenTab('forces'),
    },
    {
      id: 'low_manpower',
      show: alerts.lowManpower,
      label: 'Low Manpower',
      tone: 'danger',
      icon: <Users className="w-4 h-4" />,
      onClick: () => onOpenTab('forces'),
    },
    {
      id: 'low_supply',
      show: alerts.lowSupply,
      label: 'Low Supply (Logistic Equipment)',
      tone: 'danger',
      icon: <PackageX className="w-4 h-4" />,
      onClick: () => onOpenTab('production'),
    },
    {
      id: 'encircled',
      show: alerts.encircledCount > 0,
      label: `Encircled Divisions (${alerts.encircledCount})`,
      tone: 'danger',
      icon: <AlertTriangle className="w-4 h-4" />,
      onClick: () => onOpenTab('forces'),
    },
    {
      id: 'unused_civs',
      show: alerts.unusedCivs > 0,
      label: `Unused Civilian Industries (${alerts.unusedCivs})`,
      tone: 'warn',
      icon: <Hammer className="w-4 h-4" />,
      onClick: () => onOpenTab('build'),
    },
    {
      id: 'unused_mils',
      show: alerts.unusedMils > 0,
      label: `Unused Military Industries (${alerts.unusedMils})`,
      tone: 'warn',
      icon: <Factory className="w-4 h-4" />,
      onClick: () => onOpenTab('production'),
    },
    {
      id: 'unused_docks',
      show: alerts.unusedDocks > 0,
      label: `Unused Dockyards (${alerts.unusedDocks})`,
      tone: 'warn',
      icon: <Anchor className="w-4 h-4" />,
      onClick: () => onOpenTab('production'),
    },
  ];

  const visible = items.filter((it) => it.show);
  if (visible.length === 0) return null;

  return (
    <div
      data-testid="top-alerts-bar"
      className="fixed top-14 left-1/2 -translate-x-1/2 z-20 flex flex-wrap items-center justify-center gap-1.5 max-w-[calc(100vw-460px)] pointer-events-auto"
    >
      {visible.map((it) => (
        <div key={it.id} className="relative group">
          <button
            type="button"
            data-alert={it.id}
            aria-label={it.label}
            title={it.label}
            onClick={it.onClick}
            className={`flex items-center justify-center min-w-8 h-8 px-1.5 rounded-md border shadow-lg transition-transform hover:scale-105 ${
              it.tone === 'war'
                ? 'bg-red-950/95 border-red-500 text-red-100 animate-pulse'
                : it.tone === 'danger'
                  ? 'bg-rose-950/92 border-rose-600/80 text-rose-100'
                  : 'bg-amber-950/92 border-amber-500/80 text-amber-100'
            }`}
          >
            {it.icon}
          </button>
          <div
            role="tooltip"
            className="pointer-events-none opacity-0 group-hover:opacity-100 group-focus-within:opacity-100 transition-opacity absolute left-1/2 -translate-x-1/2 top-full mt-1.5 z-40 whitespace-nowrap rounded bg-slate-950/95 border border-slate-700 px-2.5 py-1 text-[11px] font-medium text-slate-100 shadow-xl"
          >
            {it.label}
          </div>
        </div>
      ))}
    </div>
  );
};

interface WarOverviewModalProps {
  gameState: GameState;
  onClose: () => void;
}

export const WarOverviewModal: React.FC<WarOverviewModalProps> = ({ gameState, onClose }) => {
  const { friendlyGroups, enemyGroups } = getWarOverviewSummary(
    gameState,
    gameState.playerCountryId
  );

  return (
    <div className="fixed inset-0 z-40 bg-slate-950/75 flex items-center justify-center p-4">
      <div
        role="dialog"
        aria-modal="true"
        aria-label="War Overview"
        className="w-full max-w-3xl bg-slate-950 border border-red-500/70 rounded-xl p-5 shadow-2xl space-y-4 max-h-[85vh] flex flex-col"
      >
        <div className="flex items-center justify-between border-b border-slate-800 pb-3">
          <div className="flex items-center gap-2.5">
            <Swords className="w-5 h-5 text-red-400" />
            <div>
              <h2 className="font-display text-lg font-bold text-amber-200">
                Active Conflict & Faction Overview
              </h2>
              <p className="text-xs text-slate-400">
                Capitulation triggers at 80% Victory Points lost (0.5 Province · 2 Small City · 5 Big City / Capital)
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded bg-slate-900 hover:bg-slate-800 text-slate-300"
            aria-label="Close War Overview"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 overflow-y-auto flex-1 pr-1">
          {/* Friendly Side */}
          <div className="space-y-3">
            <div className="text-xs font-bold uppercase tracking-wider text-sky-300">
              Your Side
            </div>
            {friendlyGroups.map((grp) => (
              <div
                key={grp.factionName}
                className="bg-slate-900/90 border border-sky-800/60 rounded-lg p-3 space-y-2.5"
              >
                <div className="flex items-center justify-between border-b border-slate-800 pb-1.5">
                  <span className="font-display font-bold text-sm text-sky-200">
                    {grp.factionName}
                  </span>
                  <span className="font-mono-nums text-xs text-slate-300">
                    {grp.combinedCapitulationPct}% Cap
                  </span>
                </div>
                {grp.members.map((m) => (
                  <div key={m.countryId} className="space-y-1">
                    <div className="flex items-center justify-between text-xs">
                      <div className="flex items-center gap-2">
                        <RegionFlag flagId={m.flagId} width={24} height={16} />
                        <span className="font-semibold text-slate-100">{m.name}</span>
                      </div>
                      <span className="font-mono-nums text-[11px] text-amber-200">
                        {m.capitulationPct}% ({m.occupiedVP}/{m.totalVP} VP)
                      </span>
                    </div>
                    <div className="w-full h-2 bg-slate-800 rounded overflow-hidden">
                      <div
                        className="h-full bg-sky-500 transition-all"
                        style={{ width: `${Math.min(100, m.capitulationPct)}%` }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            ))}
          </div>

          {/* Enemy Side */}
          <div className="space-y-3">
            <div className="text-xs font-bold uppercase tracking-wider text-red-300">
              Enemy Side
            </div>
            {enemyGroups.length === 0 ? (
              <div className="text-xs text-slate-400 bg-slate-900/70 border border-slate-800 rounded p-3">
                No active enemies.
              </div>
            ) : (
              enemyGroups.map((grp) => (
                <div
                  key={grp.factionName}
                  className="bg-slate-900/90 border border-red-800/60 rounded-lg p-3 space-y-2.5"
                >
                  <div className="flex items-center justify-between border-b border-slate-800 pb-1.5">
                    <span className="font-display font-bold text-sm text-red-200">
                      {grp.factionName}
                    </span>
                    <span className="font-mono-nums text-xs text-slate-300">
                      {grp.combinedCapitulationPct}% Cap
                    </span>
                  </div>
                  {grp.members.map((m) => (
                    <div key={m.countryId} className="space-y-1">
                      <div className="flex items-center justify-between text-xs">
                        <div className="flex items-center gap-2">
                          <RegionFlag flagId={m.flagId} width={24} height={16} />
                          <span className="font-semibold text-slate-100">{m.name}</span>
                        </div>
                        <span className="font-mono-nums text-[11px] text-red-200">
                          {m.capitulationPct}% ({m.occupiedVP}/{m.totalVP} VP)
                        </span>
                      </div>
                      <div className="w-full h-2 bg-slate-800 rounded overflow-hidden">
                        <div
                          className="h-full bg-red-500 transition-all"
                          style={{ width: `${Math.min(100, m.capitulationPct)}%` }}
                        />
                      </div>
                    </div>
                  ))}
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

import React, { useState } from 'react';
import {
  AlertTriangle,
  Anchor,
  Factory,
  Flag,
  Hammer,
  PackageX,
  ShieldAlert,
  Swords,
  Users,
  X,
} from 'lucide-react';
import {
  getAllCurrentWars,
  getPlayerAlerts,
  getWarOverviewSummary,
  getWillingFactionCandidates,
} from '../engine/rules';
import { GameState, HubTab } from '../types/game';
import { IdeologyIcon32, RegionFlag } from './FlagsAndIcons';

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
        onClick: () => onOpenTab('decisions'),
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

interface CurrentWarsModalProps {
  gameState: GameState;
  onClose: () => void;
}

export const CurrentWarsModal: React.FC<CurrentWarsModalProps> = ({ gameState, onClose }) => {
  const wars = getAllCurrentWars(gameState);

  return (
    <div className="fixed inset-0 z-40 bg-slate-950/75 flex items-center justify-center p-4">
      <div
        role="dialog"
        aria-modal="true"
        aria-label="Current Wars"
        className="w-full max-w-3xl bg-slate-950 border border-slate-700 rounded-xl p-5 shadow-2xl space-y-4 max-h-[85vh] flex flex-col"
      >
        <div className="flex items-center justify-between border-b border-slate-800 pb-3">
          <div className="flex items-center gap-2.5">
            <Swords className="w-5 h-5 text-red-400" />
            <div>
              <h2 className="font-display text-lg font-bold text-amber-200">
                Current Wars Across Italy
              </h2>
              <p className="text-xs text-slate-400">
                {wars.length === 0
                  ? 'All Italian nations are currently at peace.'
                  : `${wars.length} active war${wars.length > 1 ? 's' : ''} underway`}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded bg-slate-900 hover:bg-slate-800 text-slate-300"
            aria-label="Close Current Wars"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="space-y-3 overflow-y-auto flex-1 pr-1">
          {wars.length === 0 ? (
            <div className="bg-slate-900/70 border border-slate-800 rounded-lg p-6 text-center text-sm text-slate-400">
              No active wars right now. Use Decisions to justify a War Goal on bordering states.
            </div>
          ) : (
            wars.map((w) => (
              <div
                key={w.id}
                className="bg-slate-900/90 border border-slate-800 rounded-lg p-3.5 grid grid-cols-[1fr_auto_1fr] gap-3 items-center"
              >
                <div className="space-y-1.5">
                  {w.sideAFaction && (
                    <div className="text-[10px] font-bold uppercase tracking-wider text-sky-300">
                      {w.sideAFaction}
                    </div>
                  )}
                  {w.sideA.map((m) => (
                    <div key={m.countryId} className="flex items-center justify-between text-xs gap-2">
                      <div className="flex items-center gap-1.5 min-w-0">
                        <RegionFlag flagId={m.flagId} width={22} height={15} />
                        <span className="font-mono-nums text-[10px] text-amber-300 font-semibold">
                          [{m.tag}]
                        </span>
                        <span className="font-semibold text-slate-100 truncate">{m.name}</span>
                      </div>
                      <span className="font-mono-nums text-[11px] text-slate-300 shrink-0">
                        {m.capitulationPct}% cap
                      </span>
                    </div>
                  ))}
                </div>

                <div className="text-xs font-bold text-red-400 px-2">VS</div>

                <div className="space-y-1.5">
                  {w.sideBFaction && (
                    <div className="text-[10px] font-bold uppercase tracking-wider text-red-300">
                      {w.sideBFaction}
                    </div>
                  )}
                  {w.sideB.map((m) => (
                    <div key={m.countryId} className="flex items-center justify-between text-xs gap-2">
                      <div className="flex items-center gap-1.5 min-w-0">
                        <RegionFlag flagId={m.flagId} width={22} height={15} />
                        <span className="font-mono-nums text-[10px] text-amber-300 font-semibold">
                          [{m.tag}]
                        </span>
                        <span className="font-semibold text-slate-100 truncate">{m.name}</span>
                      </div>
                      <span className="font-mono-nums text-[11px] text-slate-300 shrink-0">
                        {m.capitulationPct}% cap
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
};

interface CreateFactionModalProps {
  gameState: GameState;
  onCreateFaction: (customName?: string) => void;
  onAllyCountry: (targetCountryId: string) => void;
  onLeaveFaction: () => void;
  onClose: () => void;
}

export const CreateFactionModal: React.FC<CreateFactionModalProps> = ({
  gameState,
  onCreateFaction,
  onAllyCountry,
  onLeaveFaction,
  onClose,
}) => {
  const player = gameState.countries[gameState.playerCountryId];
  const [factionName, setFactionName] = useState('');
  if (!player) return null;

  const existingFaction = player.factionId ? gameState.factions[player.factionId] : null;
  const willing = getWillingFactionCandidates(gameState, player.id);

  return (
    <div className="fixed inset-0 z-40 bg-slate-950/75 flex items-center justify-center p-4">
      <div
        role="dialog"
        aria-modal="true"
        aria-label="Faction Management"
        className="w-full max-w-xl bg-slate-950 border border-sky-600/60 rounded-xl p-5 shadow-2xl space-y-4 max-h-[85vh] flex flex-col"
      >
        <div className="flex items-center justify-between border-b border-slate-800 pb-3">
          <div className="flex items-center gap-2.5">
            <Flag className="w-5 h-5 text-sky-400" />
            <div>
              <h2 className="font-display text-lg font-bold text-amber-200">
                {existingFaction ? existingFaction.name : 'Create Faction'}
              </h2>
              <p className="text-xs text-slate-400">
                {existingFaction
                  ? 'Manage faction members or leave alliance when at peace.'
                  : 'At least one Italian nation must be willing to join your pact.'}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded bg-slate-900 hover:bg-slate-800 text-slate-300"
            aria-label="Close Create Faction"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="space-y-3 overflow-y-auto flex-1 pr-1">
          {existingFaction ? (
            <>
              <div className="space-y-1.5">
                <div className="text-xs font-semibold text-sky-300">
                  Faction Members ({existingFaction.memberIds.length})
                </div>
                {existingFaction.memberIds.map((mid) => {
                  const m = gameState.countries[mid];
                  if (!m) return null;
                  return (
                    <div
                      key={mid}
                      className="flex items-center justify-between bg-slate-900 border border-slate-800 rounded px-3 py-2 text-xs"
                    >
                      <div className="flex items-center gap-2">
                        <RegionFlag flagId={m.flagId} width={24} height={16} />
                        <span className="font-mono-nums text-amber-300">[{m.tag}]</span>
                        <span className="font-semibold text-slate-100">{m.name}</span>
                      </div>
                      <span className="text-[11px] text-slate-400">
                        {mid === existingFaction.leaderId ? 'Leader' : 'Member'}
                      </span>
                    </div>
                  );
                })}
              </div>

              {willing.length > 0 && (
                <div className="space-y-1.5">
                  <div className="text-xs font-semibold text-emerald-300">
                    Nations Willing to Join
                  </div>
                  {willing.map((cand) => (
                    <div
                      key={cand.countryId}
                      className="flex items-center justify-between bg-slate-900 border border-slate-800 rounded px-3 py-2 text-xs"
                    >
                      <div className="flex items-center gap-2">
                        <RegionFlag flagId={cand.flagId} width={22} height={15} />
                        <span className="font-mono-nums text-amber-300">[{cand.tag}]</span>
                        <span className="text-slate-100 font-medium">{cand.name}</span>
                      </div>
                      <button
                        type="button"
                        onClick={() => onAllyCountry(cand.countryId)}
                        className="px-2.5 py-1 rounded bg-sky-700 hover:bg-sky-600 text-white text-[11px] font-semibold"
                      >
                        Invite
                      </button>
                    </div>
                  ))}
                </div>
              )}

              <div className="flex justify-end pt-2 border-t border-slate-800">
                <button
                  type="button"
                  disabled={player.atWarWith.length > 0}
                  onClick={() => {
                    onLeaveFaction();
                    onClose();
                  }}
                  className="px-3 py-1.5 rounded bg-rose-800 hover:bg-rose-700 disabled:opacity-45 text-xs font-semibold text-white"
                >
                  {player.atWarWith.length > 0 ? 'Cannot Leave While at War' : 'Leave Faction'}
                </button>
              </div>
            </>
          ) : (
            <>
              <div className="space-y-1.5">
                <label className="block text-xs font-semibold text-slate-300" htmlFor="faction-name-input">
                  Faction Name (optional)
                </label>
                <input
                  id="faction-name-input"
                  type="text"
                  value={factionName}
                  onChange={(e) => setFactionName(e.target.value)}
                  placeholder="e.g. Northern League Pact"
                  className="w-full bg-slate-900 border border-slate-700 rounded px-3 py-2 text-xs text-slate-100 focus:outline-none focus:border-sky-500"
                />
              </div>

              <div className="space-y-1.5">
                <div className="text-xs font-semibold text-sky-300">
                  Willing Nations ({willing.length})
                </div>
                {willing.length === 0 ? (
                  <div className="bg-slate-900/70 border border-slate-800 rounded p-3 text-xs text-slate-400">
                    No nation currently wants to join a faction with you. Shared ideology or mutual border threats increase willingness.
                  </div>
                ) : (
                  willing.map((cand) => {
                    const mc = gameState.countries[cand.countryId];
                    return (
                      <div
                        key={cand.countryId}
                        className="flex items-center justify-between bg-slate-900 border border-slate-800 rounded px-3 py-2 text-xs"
                      >
                        <div className="flex items-center gap-2 min-w-0">
                          <RegionFlag flagId={cand.flagId} width={22} height={15} />
                          {mc && <IdeologyIcon32 ideology={mc.ideology} className="scale-75 -mx-1" />}
                          <div className="min-w-0">
                            <div className="font-semibold text-slate-100 truncate">
                              <span className="font-mono-nums text-amber-300 mr-1">[{cand.tag}]</span>
                              {cand.name}
                            </div>
                            <div className="text-[10px] text-slate-400 truncate">{cand.reason}</div>
                          </div>
                        </div>
                        <span className="font-mono-nums text-emerald-300 text-[11px] shrink-0">
                          +{cand.score}
                        </span>
                      </div>
                    );
                  })
                )}
              </div>

              <div className="flex justify-end gap-2 pt-2 border-t border-slate-800">
                <button
                  type="button"
                  onClick={onClose}
                  className="px-3 py-1.5 rounded bg-slate-800 hover:bg-slate-700 text-xs text-slate-300"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  disabled={willing.length === 0}
                  onClick={() => {
                    onCreateFaction(factionName);
                    onClose();
                  }}
                  className="px-4 py-1.5 rounded bg-sky-700 hover:bg-sky-600 disabled:opacity-40 text-xs font-semibold text-white"
                >
                  Create Faction
                </button>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
};


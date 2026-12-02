import React from 'react';
import {
  DISPATCH_DURATION_DAYS,
  getStateEffectiveMultipliers,
  MAX_INFRASTRUCTURE_TIER,
} from '../engine/rules';
import { GameState } from '../types/game';
import {
  BlueDocksIcon,
  GreenMilsIcon,
  MoneyGdpIcon,
  OrangeCivsIcon,
  RegionFlag,
  RoadInfraIcon,
} from './FlagsAndIcons';

interface TacticalInspectorProps {
  gameState: GameState;
}

export const TacticalInspector: React.FC<TacticalInspectorProps> = ({
  gameState,
}) => {
  const prov = gameState.selectedProvinceId
    ? gameState.provinces[gameState.selectedProvinceId]
    : null;

  const activeDispatches = gameState.notifications
    .filter((n) => gameState.day < n.day + (n.durationDays || DISPATCH_DURATION_DAYS))
    .slice(0, 4);

  const dispatchesPanel =
    activeDispatches.length > 0 ? (
      <div
        data-testid="political-changes-popup"
        className="fixed right-4 bottom-4 z-20 w-80 flex flex-col gap-2 pointer-events-none"
      >
        {activeDispatches.map((n) => {
          const totalDur = n.durationDays || DISPATCH_DURATION_DAYS;
          const remaining = Math.max(0, n.day + totalDur - gameState.day);
          const ratio = Math.max(0, Math.min(1, remaining / totalDur));
          const pct = Math.round(ratio * 100);
          const barColor =
            n.tone === 'war'
              ? 'bg-red-500'
              : n.tone === 'ally'
                ? 'bg-sky-400'
                : n.tone === 'peace'
                  ? 'bg-emerald-400'
                  : 'bg-amber-400';

          return (
            <div
              key={n.id}
              data-testid="dispatch-item"
              className="pointer-events-auto bg-slate-950/94 border border-slate-700/90 rounded-lg px-3 py-2 text-xs shadow-2xl space-y-1.5"
            >
              <div className="flex items-center gap-2">
                <div className="h-1.5 flex-1 bg-slate-800 rounded-full overflow-hidden">
                  <div
                    className={`h-full rounded-full transition-all duration-300 ${barColor}`}
                    style={{ width: `${pct}%` }}
                  />
                </div>
                <span className="font-mono-nums text-[10px] text-slate-400 shrink-0">
                  {remaining}d
                </span>
              </div>
              {n.actorFlagId && n.targetFlagId ? (
                <div className="flex items-center gap-1.5 text-[11px] font-medium text-slate-100 flex-wrap">
                  <RegionFlag flagId={n.actorFlagId} width={22} height={15} />
                  <span className="truncate max-w-[85px]">{n.actorName}</span>
                  <span
                    className={
                      n.tone === 'war'
                        ? 'text-red-300 font-semibold'
                        : n.tone === 'ally'
                          ? 'text-sky-300 font-semibold'
                          : 'text-slate-300'
                    }
                  >
                    {n.actionText || 'acted on'}
                  </span>
                  <RegionFlag flagId={n.targetFlagId} width={22} height={15} />
                  <span className="truncate max-w-[85px]">{n.targetName}</span>
                </div>
              ) : (
                <div className="flex items-center gap-1.5 text-[11px] text-slate-200 leading-snug">
                  {n.actorFlagId && <RegionFlag flagId={n.actorFlagId} width={20} height={14} />}
                  <span>{n.text}</span>
                </div>
              )}
            </div>
          );
        })}
      </div>
    ) : null;

  if (!prov) {
    return (
      <>
        <aside
          data-testid="tactical-inspector"
          className="fixed left-3 bottom-4 z-20 w-80 bg-slate-950/92 border border-slate-800 rounded-lg p-3 text-xs text-slate-400 shadow-xl"
        >
          Click any province on the map to inspect its Owner, Controller, and Cores.
        </aside>
        {dispatchesPanel}
      </>
    );
  }

  const st = gameState.states[prov.stateId];
  const controller = gameState.countries[prov.controllerId];
  const owner = st ? gameState.countries[st.ownerId] : gameState.countries[prov.ownerId];
  const mult = st ? getStateEffectiveMultipliers(st, st.ownerId) : null;

  const coreCountries = st
    ? st.coreOwnerIds
        .map((cid) => gameState.countries[cid])
        .filter((c): c is NonNullable<typeof c> => !!c)
    : [];

  const terrainEffect =
    prov.terrain === 'Mountains'
      ? '+35% Defender Defense · Mountaineers 2x'
      : prov.terrain === 'City'
        ? '-30% Attacker Soft Attack'
        : prov.terrain === 'Forest'
          ? '-35% Tank Attack'
          : prov.terrain === 'Beach'
            ? 'Marines 2x Attack'
            : 'Standard Combat Stats';

  return (
    <>
      {/* Bottom-Left Province / Owner / Controller / Cores Inspector */}
      <aside
        data-testid="tactical-inspector"
        className="fixed left-3 bottom-4 z-20 w-80 bg-slate-950/94 border border-slate-700/90 rounded-lg p-3 text-xs shadow-2xl space-y-2.5"
      >
        {/* Owner, Controller & Cores */}
        <div className="space-y-1.5 pb-2 border-b border-slate-800">
          <div className="flex items-center justify-between gap-2">
            <span className="text-[10px] text-slate-400 uppercase tracking-wider w-16 shrink-0">
              Owner
            </span>
            {owner ? (
              <div className="flex items-center gap-1.5 min-w-0 flex-1">
                <RegionFlag flagId={owner.flagId} width={22} height={15} />
                <span className="font-semibold text-slate-100 truncate">{owner.name}</span>
              </div>
            ) : (
              <span className="text-slate-400">—</span>
            )}
          </div>

          <div className="flex items-center justify-between gap-2">
            <span className="text-[10px] text-slate-400 uppercase tracking-wider w-16 shrink-0">
              Controller
            </span>
            {controller ? (
              <div className="flex items-center gap-1.5 min-w-0 flex-1">
                <RegionFlag flagId={controller.flagId} width={22} height={15} />
                <span className="font-semibold text-amber-200 truncate">{controller.name}</span>
              </div>
            ) : (
              <span className="text-slate-400">—</span>
            )}
          </div>

          <div className="flex items-center justify-between gap-2">
            <span className="text-[10px] text-slate-400 uppercase tracking-wider w-16 shrink-0">
              Cores
            </span>
            <div className="flex flex-wrap items-center gap-1.5 flex-1 min-w-0">
              {coreCountries.length === 0 ? (
                <span className="text-slate-500 text-[11px]">None</span>
              ) : (
                coreCountries.map((cc) => (
                  <div
                    key={cc.id}
                    className="flex items-center gap-1 bg-slate-900 border border-slate-800 rounded px-1.5 py-0.5"
                    title={cc.name}
                  >
                    <RegionFlag flagId={cc.flagId} width={18} height={12} />
                    <span className="text-[10px] text-slate-200 truncate max-w-[95px]">
                      {cc.name}
                    </span>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>

        {/* Province */}
        <div className="pb-2 border-b border-slate-800">
          <div className="flex items-center justify-between">
            <div>
              <div className="text-[10px] text-slate-400 uppercase tracking-wider">Province</div>
              <div className="font-semibold text-sm text-slate-100">
                {prov.name}{' '}
                <span className="text-[10px] font-mono-nums text-amber-300">
                  ({prov.victoryPoints} VP)
                </span>
              </div>
            </div>
            <div className="text-right">
              <div className="font-medium text-amber-300">{prov.terrain}</div>
              <div className="text-[10px] text-slate-400">{terrainEffect}</div>
            </div>
          </div>
        </div>

        {/* State Info */}
        {st && mult && (
          <div className="space-y-2">
            <div className="flex items-baseline justify-between">
              <div>
                <div className="text-[10px] text-slate-400 uppercase tracking-wider flex items-center gap-1.5">
                  <span>State</span>
                  <span
                    className={`px-1.5 py-0.5 rounded text-[9px] font-bold ${
                      mult.isCore
                        ? 'bg-emerald-950 text-emerald-300 border border-emerald-700/60'
                        : 'bg-amber-950 text-amber-300 border border-amber-700/60'
                    }`}
                  >
                    {mult.isCore ? 'Core' : 'Non-Core'}
                  </span>
                </div>
                <div className="font-semibold text-slate-100">{st.name}</div>
              </div>
              <div className="text-right font-mono-nums text-[11px] text-slate-300">
                Pop {(st.population / 1000000).toFixed(2)}M
              </div>
            </div>

            {!mult.isCore && (
              <div className="bg-slate-900/90 border border-amber-800/50 rounded px-2 py-1.5 text-[10px] space-y-0.5 font-mono-nums">
                <div className="flex justify-between text-amber-200">
                  <span>Compliance: {Math.round(st.compliance)}%</span>
                  <span>Resistance: {Math.round(st.resistance)}%</span>
                </div>
                <div className="text-slate-400">
                  Yield: {Math.round(mult.manpowerMult * 100)}% MP ·{' '}
                  {Math.round(mult.industryMult * 100)}% Ind
                </div>
              </div>
            )}

            <div className="grid grid-cols-2 gap-x-2 gap-y-1 pt-0.5">
              <div className="flex items-center justify-between bg-slate-900/80 px-2 py-1 rounded">
                <span className="flex items-center gap-1.5 text-slate-300">
                  <MoneyGdpIcon />
                  <span>GDP</span>
                </span>
                <span className="font-mono-nums font-semibold text-amber-200">
                  €{st.gdpBillions}B
                </span>
              </div>

              <div className="flex items-center justify-between bg-slate-900/80 px-2 py-1 rounded">
                <span className="flex items-center gap-1.5 text-slate-300">
                  <RoadInfraIcon />
                  <span>Infra</span>
                </span>
                <span className="font-mono-nums font-semibold text-slate-100">
                  {st.infrastructure}/{MAX_INFRASTRUCTURE_TIER}
                </span>
              </div>

              <div className="flex items-center justify-between bg-slate-900/80 px-2 py-1 rounded">
                <span className="flex items-center gap-1.5 text-slate-300">
                  <OrangeCivsIcon />
                  <span>Civs</span>
                </span>
                <span className="font-mono-nums font-semibold text-orange-300">{st.civs}</span>
              </div>

              <div className="flex items-center justify-between bg-slate-900/80 px-2 py-1 rounded">
                <span className="flex items-center gap-1.5 text-slate-300">
                  <GreenMilsIcon />
                  <span>Mils</span>
                </span>
                <span className="font-mono-nums font-semibold text-emerald-300">{st.mils}</span>
              </div>

              <div className="flex items-center justify-between bg-slate-900/80 px-2 py-1 rounded col-span-2">
                <span className="flex items-center gap-1.5 text-slate-300">
                  <BlueDocksIcon />
                  <span>Docks</span>
                </span>
                <span className="font-mono-nums font-semibold text-sky-300">{st.docks}</span>
              </div>
            </div>
          </div>
        )}
      </aside>

      {/* Bottom-Right Political & Diplomatic Dispatches */}
      {dispatchesPanel}
    </>
  );
};


import React, { useState } from 'react';
import { getFormables } from '../data/italyMapData';
import {
  calculateTrainingDays,
  canFormNation,
  canQueueBuilding,
  computeDestroyerScreening,
  computeDivisionStats,
  EQUIPMENT_LABELS,
  evaluateAllianceScore,
  getEffectiveCountryIndustry,
  getQueuedBuildingCount,
  gridSlotsToUnits,
  MAX_CIVS_PER_BUILDING,
  MAX_INFRASTRUCTURE_TIER,
  UNIT_SPECS,
  unitsToGridSlots,
  WAR_JUSTIFICATION_DAYS,
} from '../engine/rules';
import {
  BuildingType,
  DivisionTemplate,
  EquipmentType,
  FormableDefinition,
  GameState,
  HubTab,
  ShipType,
  UnitComposition,
  UnitType,
} from '../types/game';
import {
  BlueDocksIcon,
  EquipmentIllustration,
  GreenMilsIcon,
  IdeologyIcon32,
  OrangeCivsIcon,
  RegionFlag,
  RoadInfraIcon,
  UnitTypeIcon,
} from './FlagsAndIcons';

interface TopLeftHubProps {
  gameState: GameState;
  activeTab: HubTab | null;
  onToggleTab: (tab: HubTab) => void;
  onQueueBuilding: (stateId: string, buildingType: BuildingType) => void;
  onSetProductionFactories: (
    itemType: EquipmentType | ShipType,
    kind: 'equipment' | 'ship',
    targetCount: number
  ) => void;
  onTrainDivision: (units: UnitComposition, name: string, templateId: string) => void;
  onSaveTemplate: (
    name: string,
    units: UnitComposition,
    gridSlots?: (UnitType | null)[]
  ) => void;
  onDeleteTemplate: (templateId: string) => void;
  onEnactFormable: (formable: FormableDefinition) => void;
  onHoverFormable: (stateIds: string[]) => void;
  onDeclareWar: (targetCountryId: string) => void;
  onAllyCountry: (targetCountryId: string) => void;
  onLeaveFaction: () => void;
  onMoveNavy: (navyId: string, seaZoneId: string) => void;
  onLoadCarrierAir: (navyId: string, fightersDelta: number, dronesDelta: number) => void;
}

export const TopLeftHub: React.FC<TopLeftHubProps> = ({
  gameState,
  activeTab,
  onToggleTab,
  onQueueBuilding,
  onSetProductionFactories,
  onTrainDivision,
  onSaveTemplate,
  onDeleteTemplate,
  onEnactFormable,
  onHoverFormable,
  onDeclareWar,
  onAllyCountry,
  onLeaveFaction,
  onMoveNavy,
  onLoadCarrierAir,
}) => {
  const player = gameState.countries[gameState.playerCountryId];
  const [gridSlots, setGridSlots] = useState<(UnitType | null)[]>(() =>
    unitsToGridSlots({
      Infantry: 3,
      MBT: 0,
      Motorized: 0,
      Marine: 0,
      Mountaineer: 0,
    })
  );
  const [selectedBrushUnit, setSelectedBrushUnit] = useState<UnitType>('Infantry');
  const [templateName, setTemplateName] = useState<string>('Custom Division');
  const [selectedTemplateId, setSelectedTemplateId] = useState<string>('');
  const [factoryMultiplier, setFactoryMultiplier] = useState<1 | 5 | 10>(1);

  if (!player) return null;

  const composerUnits = gridSlotsToUnits(gridSlots);
  const selectedProv = gameState.selectedProvinceId
    ? gameState.provinces[gameState.selectedProvinceId]
    : null;
  const selectedState = selectedProv ? gameState.states[selectedProv.stateId] : null;
  const isSelectedStateOwned = selectedState && selectedState.ownerId === player.id;

  const effIndustry = getEffectiveCountryIndustry(gameState, player.id);
  const totalCivs = effIndustry.civs;
  const totalMils = effIndustry.mils;
  const totalDocks = effIndustry.docks;

  const usedMils = player.productionQueue
    .filter((p) => p.kind === 'equipment')
    .reduce((a, p) => a + p.factoriesAssigned, 0);
  const usedDocks = player.productionQueue
    .filter((p) => p.kind === 'ship')
    .reduce((a, p) => a + p.factoriesAssigned, 0);

  const composerStats = computeDivisionStats(composerUnits);
  const trainDays = calculateTrainingDays(composerUnits);
  const formables = getFormables().filter((f) =>
    f.eligibleRegions.includes(player.originalRegionId)
  );

  const neighborCountryIds = new Set<string>();
  for (const p of Object.values(gameState.provinces)) {
    if (p.controllerId !== player.id) continue;
    for (const nid of p.neighbors) {
      const np = gameState.provinces[nid];
      if (np && np.controllerId !== player.id) {
        neighborCountryIds.add(np.controllerId);
      }
    }
  }

  const tabs: { id: HubTab; label: string }[] = [
    { id: 'build', label: 'Build' },
    { id: 'production', label: 'Production' },
    { id: 'forces', label: 'Forces' },
    { id: 'decisions', label: 'Decisions' },
    { id: 'diplo', label: 'Diplo' },
    { id: 'equipment', label: 'Equipment' },
  ];

  const playerNavies = Object.values(gameState.navies).filter((n) => n.countryId === player.id);
  const playerFaction = player.factionId ? gameState.factions[player.factionId] : null;

  const loadTemplate = (tpl: DivisionTemplate) => {
    setSelectedTemplateId(tpl.id);
    setTemplateName(tpl.name);
    setGridSlots(
      tpl.gridSlots && tpl.gridSlots.length === 12
        ? [...tpl.gridSlots]
        : unitsToGridSlots(tpl.units)
    );
  };

  // Top-to-bottom per column (4 cols x 3 rows -> index = col * 3 + row)
  const handleGridCellClick = (col: number, row: number) => {
    const idx = col * 3 + row;
    setGridSlots((prev) => {
      const next = [...prev];
      if (next[idx] !== null) {
        for (let r = row; r < 2; r++) {
          next[col * 3 + r] = next[col * 3 + r + 1];
        }
        next[col * 3 + 2] = null;
      } else {
        for (let r = 0; r < 3; r++) {
          const targetIdx = col * 3 + r;
          if (next[targetIdx] === null) {
            next[targetIdx] = selectedBrushUnit;
            break;
          }
        }
      }
      return next;
    });
  };

  const hasEnoughEquipment = (
    Object.entries(composerStats.equipmentCost) as [EquipmentType, number][]
  ).every(([eq, needed]) => player.equipment[eq] >= needed);

  const canBuildInfraSelected =
    isSelectedStateOwned && selectedState
      ? canQueueBuilding(gameState, player.id, selectedState.id, 'infrastructure')
      : false;
  const queuedInfraSelected =
    isSelectedStateOwned && selectedState
      ? getQueuedBuildingCount(player, selectedState.id, 'infrastructure')
      : 0;

  return (
    <div className="fixed left-3 top-16 z-30 flex flex-col items-start gap-2 select-none">
      {/* Top-Left Command Hub Buttons */}
      <nav
        aria-label="Command Hub"
        className="flex items-center gap-1 bg-slate-950/94 border border-slate-700/90 rounded-lg p-1 shadow-xl"
      >
        {tabs.map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => onToggleTab(t.id)}
            className={`px-2.5 py-1.5 rounded text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
              activeTab === t.id
                ? 'bg-amber-600 text-white shadow'
                : 'text-slate-200 hover:bg-slate-800'
            }`}
          >
            {t.label}
          </button>
        ))}
      </nav>

      {/* Active Drawer */}
      {activeTab && (
        <section
          className={`${
            activeTab === 'forces'
              ? 'w-[720px]'
              : activeTab === 'production'
                ? 'w-[540px]'
                : 'w-[405px]'
          } max-w-[calc(100vw-24px)] max-h-[calc(100vh-445px)] min-h-[220px] overflow-y-auto bg-slate-950/95 border border-slate-700/90 rounded-lg p-3.5 shadow-2xl text-xs space-y-3`}
        >
          {/* BUILD TAB */}
          {activeTab === 'build' && (
            <div className="space-y-3">
              <div className="flex items-center justify-between border-b border-slate-800 pb-2">
                <h2 className="font-display text-sm font-bold text-amber-200">
                  State Construction
                </h2>
                <span className="font-mono-nums text-[11px] text-slate-400">
                  {totalCivs} Effective Civs (max {MAX_CIVS_PER_BUILDING}/project)
                </span>
              </div>

              {isSelectedStateOwned && selectedState ? (
                <div className="bg-slate-900/90 border border-slate-800 rounded p-2.5 space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="font-semibold text-slate-100">{selectedState.name}</span>
                    <span className="text-[11px] text-amber-300 font-mono-nums">
                      Infra {selectedState.infrastructure}
                      {queuedInfraSelected > 0 ? `+${queuedInfraSelected}` : ''}/
                      {MAX_INFRASTRUCTURE_TIER} (+{selectedState.infrastructure * 5}% spd, +
                      {selectedState.infrastructure * 10}% res)
                    </span>
                  </div>

                  <div className="grid grid-cols-2 gap-1.5">
                    <button
                      type="button"
                      disabled={!canBuildInfraSelected}
                      onClick={() => onQueueBuilding(selectedState.id, 'infrastructure')}
                      className="flex items-center justify-between gap-2 px-2.5 py-2 rounded bg-slate-800 hover:bg-slate-700 disabled:opacity-40 border border-slate-700 text-left"
                    >
                      <span className="flex items-center gap-1.5 font-medium text-slate-100 truncate">
                        <RoadInfraIcon />
                        <span>Infra</span>
                      </span>
                      <span className="text-[10px] text-slate-400 shrink-0">
                        {canBuildInfraSelected ? '+1 Tier' : 'Max/Queued'}
                      </span>
                    </button>

                    <button
                      type="button"
                      onClick={() => onQueueBuilding(selectedState.id, 'civs')}
                      className="flex items-center justify-between px-2.5 py-2 rounded bg-slate-800 hover:bg-slate-700 border border-slate-700 text-left"
                    >
                      <span className="flex items-center gap-1.5 font-medium text-orange-200">
                        <OrangeCivsIcon />
                        <span>Civilian Factory</span>
                      </span>
                      <span className="text-[10px] text-slate-400">+1</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => onQueueBuilding(selectedState.id, 'mils')}
                      className="flex items-center justify-between px-2.5 py-2 rounded bg-slate-800 hover:bg-slate-700 border border-slate-700 text-left"
                    >
                      <span className="flex items-center gap-1.5 font-medium text-emerald-200">
                        <GreenMilsIcon />
                        <span>Military Factory</span>
                      </span>
                      <span className="text-[10px] text-slate-400">+1</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => onQueueBuilding(selectedState.id, 'docks')}
                      className="flex items-center justify-between px-2.5 py-2 rounded bg-slate-800 hover:bg-slate-700 border border-slate-700 text-left"
                    >
                      <span className="flex items-center gap-1.5 font-medium text-sky-200">
                        <BlueDocksIcon />
                        <span>Dockyard</span>
                      </span>
                      <span className="text-[10px] text-slate-400">+1</span>
                    </button>
                  </div>
                </div>
              ) : (
                <div className="p-2.5 rounded bg-slate-900/70 border border-slate-800 text-slate-400">
                  Select one of your own states on the map to construct buildings there.
                </div>
              )}

              <div className="space-y-1.5">
                <div className="text-[11px] font-semibold text-slate-300">
                  Construction Queue ({player.constructionQueue.length})
                </div>
                {player.constructionQueue.length === 0 ? (
                  <div className="text-slate-500 text-[11px]">No active construction projects.</div>
                ) : (
                  player.constructionQueue.map((item) => {
                    const st = gameState.states[item.stateId];
                    const pct = Math.min(100, Math.round((item.progress / item.cost) * 100));
                    return (
                      <div
                        key={item.id}
                        data-testid="construction-queue-item"
                        className="bg-slate-900 border border-slate-800 rounded px-2.5 py-1.5 space-y-1"
                      >
                        <div className="flex justify-between items-center gap-2">
                          <span className="font-medium text-slate-200 capitalize truncate">
                            {item.buildingType} · {st?.name || item.stateId}
                          </span>
                          <div className="flex items-center gap-2 shrink-0 font-mono-nums">
                            <span className="px-1.5 py-0.5 rounded bg-orange-950/80 border border-orange-700/50 text-orange-300 text-[10px]">
                              {item.civsAssigned} / {MAX_CIVS_PER_BUILDING} Civs
                            </span>
                            <span className="text-amber-300">{pct}%</span>
                          </div>
                        </div>
                        <div className="w-full h-1.5 bg-slate-800 rounded overflow-hidden">
                          <div
                            className="h-full bg-amber-500 transition-all"
                            style={{ width: `${pct}%` }}
                          />
                        </div>
                      </div>
                    );
                  })
                )}
              </div>
            </div>
          )}

          {/* PRODUCTION TAB: Hardware Illustration below equipment name + Clickable Factory Grid with 1x / x5 / x10 */}
          {activeTab === 'production' && (
            <div className="space-y-3">
              <div className="flex items-center justify-between border-b border-slate-800 pb-2 gap-2">
                <div>
                  <h2 className="font-display text-sm font-bold text-amber-200">
                    Military & Naval Production
                  </h2>
                  <span className="font-mono-nums text-[11px] text-slate-400">
                    Mils {usedMils}/{totalMils} · Docks {usedDocks}/{totalDocks}
                  </span>
                </div>
                <div
                  className="flex items-center gap-1"
                  role="group"
                  aria-label="Factory grid multiplier"
                >
                  {([1, 5, 10] as const).map((mult) => (
                    <button
                      key={mult}
                      type="button"
                      data-testid={`prod-mult-${mult}`}
                      onClick={() => setFactoryMultiplier(mult)}
                      className={`px-2 py-1 rounded text-[11px] font-mono-nums font-bold border ${
                        factoryMultiplier === mult
                          ? 'bg-amber-600 border-amber-400 text-white'
                          : 'bg-slate-900 border-slate-700 text-slate-300 hover:bg-slate-800'
                      }`}
                    >
                      {mult === 1 ? '1x' : `x${mult}`}
                    </button>
                  ))}
                </div>
              </div>

              <div className="space-y-2">
                <div className="text-[11px] font-semibold text-emerald-300">
                  Equipment (Click grid · 1 cell = {factoryMultiplier} Mil
                  {factoryMultiplier > 1 ? 's' : ''})
                </div>
                {(Object.keys(EQUIPMENT_LABELS) as EquipmentType[]).map((eq) => {
                  const order = player.productionQueue.find(
                    (o) => o.kind === 'equipment' && o.itemType === eq
                  );
                  const assigned = order?.factoriesAssigned || 0;
                  const maxForThisRow = Math.max(0, totalMils - (usedMils - assigned));
                  const gridCellCount = 10;

                  return (
                    <div
                      key={eq}
                      data-testid={`prod-row-${eq}`}
                      className="grid grid-cols-[135px_1fr] gap-3 items-center bg-slate-900 border border-slate-800 rounded p-2.5"
                    >
                      <div className="space-y-1.5">
                        <div className="font-semibold text-slate-100 leading-tight">
                          {EQUIPMENT_LABELS[eq]}
                        </div>
                        <EquipmentIllustration itemType={eq} />
                        <div className="text-[10px] text-slate-400 font-mono-nums flex justify-between">
                          <span>Stock: {Math.floor(player.equipment[eq])}</span>
                          <span className="text-emerald-300 font-bold">{assigned} Mils</span>
                        </div>
                      </div>

                      <div className="space-y-1.5">
                        <div className="grid grid-cols-5 gap-1">
                          {Array.from({ length: gridCellCount }).map((_, idx) => {
                            const cellTarget = (idx + 1) * factoryMultiplier;
                            const prevThreshold = idx * factoryMultiplier;
                            const isFull = assigned >= cellTarget;
                            const isPartial = !isFull && assigned > prevThreshold;
                            const canClick =
                              isFull || isPartial || maxForThisRow > prevThreshold;

                            return (
                              <button
                                key={idx}
                                type="button"
                                disabled={!canClick}
                                title={`Assign ${Math.min(maxForThisRow, cellTarget)} Military Factories`}
                                onClick={() => {
                                  if (isFull && assigned <= cellTarget) {
                                    onSetProductionFactories(eq, 'equipment', prevThreshold);
                                  } else {
                                    onSetProductionFactories(
                                      eq,
                                      'equipment',
                                      Math.min(maxForThisRow, cellTarget)
                                    );
                                  }
                                }}
                                className={`h-7 rounded border flex items-center justify-center transition-colors ${
                                  isFull
                                    ? 'bg-emerald-700/80 border-emerald-400 text-white'
                                    : isPartial
                                      ? 'bg-emerald-950/90 border-emerald-500 text-emerald-200'
                                      : 'bg-slate-950 border-slate-800 hover:border-slate-600 text-slate-600 disabled:opacity-30'
                                }`}
                              >
                                <GreenMilsIcon />
                              </button>
                            );
                          })}
                        </div>
                        <div className="flex justify-between items-center text-[10px] text-slate-400 font-mono-nums">
                          <span>Each slot = {factoryMultiplier} Mil</span>
                          {assigned > 0 && (
                            <button
                              type="button"
                              onClick={() => onSetProductionFactories(eq, 'equipment', 0)}
                              className="text-red-300 hover:text-red-200 underline"
                            >
                              Clear
                            </button>
                          )}
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>

              <div className="space-y-2 pt-1">
                <div className="text-[11px] font-semibold text-sky-300">
                  Naval Vessels (Click grid · 1 cell = {factoryMultiplier} Dock
                  {factoryMultiplier > 1 ? 's' : ''})
                </div>
                {(
                  [
                    { id: 'destroyer', label: 'Destroyers (5:1 Screen)' },
                    { id: 'battleship', label: 'Battleships (Backrow)' },
                    { id: 'carrier', label: 'Aircraft Carriers' },
                  ] as { id: ShipType; label: string }[]
                ).map((ship) => {
                  const order = player.productionQueue.find(
                    (o) => o.kind === 'ship' && o.itemType === ship.id
                  );
                  const assigned = order?.factoriesAssigned || 0;
                  const maxForThisRow = Math.max(0, totalDocks - (usedDocks - assigned));
                  const gridCellCount = 10;

                  return (
                    <div
                      key={ship.id}
                      data-testid={`prod-row-${ship.id}`}
                      className="grid grid-cols-[135px_1fr] gap-3 items-center bg-slate-900 border border-slate-800 rounded p-2.5"
                    >
                      <div className="space-y-1.5">
                        <div className="font-semibold text-slate-100 leading-tight">
                          {ship.label}
                        </div>
                        <EquipmentIllustration itemType={ship.id} />
                        <div className="text-[10px] text-sky-300 font-mono-nums font-bold">
                          {assigned} Dockyards
                        </div>
                      </div>

                      <div className="space-y-1.5">
                        <div className="grid grid-cols-5 gap-1">
                          {Array.from({ length: gridCellCount }).map((_, idx) => {
                            const cellTarget = (idx + 1) * factoryMultiplier;
                            const prevThreshold = idx * factoryMultiplier;
                            const isFull = assigned >= cellTarget;
                            const isPartial = !isFull && assigned > prevThreshold;
                            const canClick =
                              isFull || isPartial || maxForThisRow > prevThreshold;

                            return (
                              <button
                                key={idx}
                                type="button"
                                disabled={!canClick}
                                title={`Assign ${Math.min(maxForThisRow, cellTarget)} Dockyards`}
                                onClick={() => {
                                  if (isFull && assigned <= cellTarget) {
                                    onSetProductionFactories(ship.id, 'ship', prevThreshold);
                                  } else {
                                    onSetProductionFactories(
                                      ship.id,
                                      'ship',
                                      Math.min(maxForThisRow, cellTarget)
                                    );
                                  }
                                }}
                                className={`h-7 rounded border flex items-center justify-center transition-colors ${
                                  isFull
                                    ? 'bg-sky-700/80 border-sky-400 text-white'
                                    : isPartial
                                      ? 'bg-sky-950/90 border-sky-500 text-sky-200'
                                      : 'bg-slate-950 border-slate-800 hover:border-slate-600 text-slate-600 disabled:opacity-30'
                                }`}
                              >
                                <BlueDocksIcon />
                              </button>
                            );
                          })}
                        </div>
                        <div className="flex justify-between items-center text-[10px] text-slate-400 font-mono-nums">
                          <span>Each slot = {factoryMultiplier} Dock</span>
                          {assigned > 0 && (
                            <button
                              type="button"
                              onClick={() => onSetProductionFactories(ship.id, 'ship', 0)}
                              className="text-red-300 hover:text-red-200 underline"
                            >
                              Clear
                            </button>
                          )}
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* FORCES TAB: Saved Templates + 4x3 Top-to-Bottom Gridbox + Spreadsheet with Speed & Train Time */}
          {activeTab === 'forces' && (
            <div className="space-y-3">
              <div className="flex items-center justify-between border-b border-slate-800 pb-2">
                <h2 className="font-display text-sm font-bold text-amber-200">
                  Division Templates, Training & Navy
                </h2>
                <span className="font-mono-nums text-[11px] text-slate-400">
                  Manpower: {player.manpower.toLocaleString()}
                </span>
              </div>

              {/* Saved Templates Bar */}
              <div className="space-y-1.5">
                <div className="text-[11px] font-semibold text-amber-300">
                  Saved Unit Templates ({player.templates.length})
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {player.templates.map((tpl) => {
                    const st = computeDivisionStats(tpl.units);
                    const active = selectedTemplateId === tpl.id;
                    return (
                      <div
                        key={tpl.id}
                        className={`flex items-center gap-1 rounded border px-2 py-1 ${
                          active
                            ? 'bg-amber-950/60 border-amber-500 text-amber-100'
                            : 'bg-slate-900 border-slate-800 text-slate-200'
                        }`}
                      >
                        <button
                          type="button"
                          onClick={() => loadTemplate(tpl)}
                          className="flex items-center gap-1.5 text-[11px] font-medium"
                        >
                          <UnitTypeIcon unitType={st.majorityUnit} size={13} />
                          <span>{tpl.name}</span>
                        </button>
                        {player.templates.length > 1 && (
                          <button
                            type="button"
                            onClick={() => onDeleteTemplate(tpl.id)}
                            className="text-slate-500 hover:text-red-400 ml-1 text-[10px]"
                            title="Delete template"
                          >
                            ×
                          </button>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* 4x3 Gridbox Builder (Left) + Spreadsheet Stats Table (Right) */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {/* 4x3 Gridbox Builder */}
                <div className="bg-slate-900 border border-slate-800 rounded p-2.5 space-y-2.5">
                  <div className="flex items-center gap-2">
                    <div className="w-6 h-6 rounded bg-slate-800 flex items-center justify-center shrink-0">
                      <UnitTypeIcon unitType={composerStats.majorityUnit} size={16} />
                    </div>
                    <input
                      type="text"
                      value={templateName}
                      onChange={(e) => setTemplateName(e.target.value)}
                      placeholder="Template name"
                      aria-label="Template name"
                      className="w-full bg-slate-950 border border-slate-700 rounded px-2 py-1 text-xs text-slate-100 focus:outline-none focus:border-amber-500"
                    />
                  </div>

                  {/* Unit Palette */}
                  <div className="space-y-1">
                    <div className="text-[10px] text-slate-400 uppercase tracking-wider">
                      Select Unit Type, then Click Grid (fills top-to-bottom)
                    </div>
                    <div className="grid grid-cols-5 gap-1">
                      {(
                        ['Infantry', 'MBT', 'Motorized', 'Marine', 'Mountaineer'] as UnitType[]
                      ).map((uType) => {
                        const spec = UNIT_SPECS[uType];
                        const active = selectedBrushUnit === uType;
                        return (
                          <button
                            key={uType}
                            type="button"
                            data-testid={`brush-${uType}`}
                            onClick={() => setSelectedBrushUnit(uType)}
                            title={`${spec.label} (Spd ${spec.speed})`}
                            className={`flex flex-col items-center py-1 px-1 rounded border text-[9px] font-medium ${
                              active
                                ? 'bg-amber-600/30 border-amber-400 text-amber-100'
                                : 'bg-slate-950 border-slate-800 text-slate-300 hover:bg-slate-800'
                            }`}
                          >
                            <UnitTypeIcon unitType={uType} size={14} />
                            <span className="w-full text-center mt-0.5 text-[8.5px] tracking-tight">
                              {uType === 'Mountaineer' ? 'Alpino' : uType}
                            </span>
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {/* 4 columns x 3 rows Gridbox */}
                  <div
                    data-testid="division-gridbox"
                    className="grid grid-cols-4 gap-1.5 bg-slate-950/80 border border-slate-800 rounded p-2"
                  >
                    {[0, 1, 2].map((row) =>
                      [0, 1, 2, 3].map((col) => {
                        const unit = gridSlots[col * 3 + row];
                        return (
                          <button
                            key={`${col}_${row}`}
                            type="button"
                            data-testid={`grid-cell-${col}-${row}`}
                            onClick={() => handleGridCellClick(col, row)}
                            title={
                              unit
                                ? `${unit} (click to remove)`
                                : `Add ${selectedBrushUnit} (top-to-bottom)`
                            }
                            className={`h-10 rounded border flex items-center justify-center transition-colors ${
                              unit
                                ? 'bg-slate-800 border-amber-500/60 hover:border-red-400'
                                : 'bg-slate-900/60 border-slate-800 hover:border-slate-600'
                            }`}
                          >
                            {unit ? (
                              <UnitTypeIcon unitType={unit} size={18} />
                            ) : (
                              <span className="text-[10px] text-slate-600">+</span>
                            )}
                          </button>
                        );
                      })
                    )}
                  </div>

                  <div className="flex gap-1.5 pt-0.5">
                    <button
                      type="button"
                      onClick={() => setGridSlots(Array(12).fill(null))}
                      className="px-2 py-1.5 rounded bg-slate-800 hover:bg-slate-700 text-slate-300 text-[11px] font-medium"
                    >
                      Clear
                    </button>
                    <button
                      type="button"
                      disabled={composerStats.totalUnits === 0 || !templateName.trim()}
                      onClick={() =>
                        onSaveTemplate(templateName.trim(), composerUnits, gridSlots)
                      }
                      className="flex-1 py-1.5 rounded bg-sky-700 hover:bg-sky-600 disabled:opacity-40 text-white font-semibold"
                    >
                      Save Template
                    </button>
                    <button
                      type="button"
                      disabled={
                        composerStats.totalUnits === 0 ||
                        player.manpower < composerStats.manpower ||
                        !hasEnoughEquipment
                      }
                      onClick={() =>
                        onTrainDivision(
                          composerUnits,
                          templateName.trim() || `Div. ${composerStats.majorityUnit}`,
                          selectedTemplateId || `tpl_custom`
                        )
                      }
                      className="flex-1 py-1.5 rounded bg-emerald-700 hover:bg-emerald-600 disabled:opacity-40 text-white font-semibold"
                    >
                      Train ({trainDays}d)
                    </button>
                  </div>
                </div>

                {/* Spreadsheet-style Template Specification Sheet */}
                <div
                  data-testid="template-spreadsheet"
                  className="bg-slate-900 border border-slate-700 rounded overflow-hidden flex flex-col"
                >
                  <div className="bg-slate-800/90 px-2.5 py-1.5 text-[11px] font-bold text-amber-200 border-b border-slate-700 flex justify-between">
                    <span>Template Spec Sheet</span>
                    <span className="font-mono-nums text-slate-300">
                      {composerStats.totalUnits}/12 Battalions
                    </span>
                  </div>
                  <table className="w-full text-[11px] border-collapse font-mono-nums">
                    <thead>
                      <tr className="bg-slate-950/80 text-slate-400 border-b border-slate-800">
                        <th className="text-left px-2 py-1 border-r border-slate-800 font-semibold">
                          Metric / Requirement
                        </th>
                        <th className="text-right px-2 py-1 border-r border-slate-800 font-semibold">
                          Value
                        </th>
                        <th className="text-right px-2 py-1 font-semibold">Stock</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-800">
                      <tr>
                        <td className="px-2 py-1 border-r border-slate-800 text-slate-200 font-sans">
                          Soft Attack
                        </td>
                        <td className="px-2 py-1 border-r border-slate-800 text-right text-amber-300 font-semibold">
                          {composerStats.softAttack}
                        </td>
                        <td className="px-2 py-1 text-right text-slate-500">—</td>
                      </tr>
                      <tr>
                        <td className="px-2 py-1 border-r border-slate-800 text-slate-200 font-sans">
                          Hard Attack
                        </td>
                        <td className="px-2 py-1 border-r border-slate-800 text-right text-orange-300 font-semibold">
                          {composerStats.hardAttack}
                        </td>
                        <td className="px-2 py-1 text-right text-slate-500">—</td>
                      </tr>
                      <tr>
                        <td className="px-2 py-1 border-r border-slate-800 text-slate-200 font-sans">
                          Defense
                        </td>
                        <td className="px-2 py-1 border-r border-slate-800 text-right text-sky-300 font-semibold">
                          {composerStats.defense}
                        </td>
                        <td className="px-2 py-1 text-right text-slate-500">—</td>
                      </tr>
                      <tr>
                        <td className="px-2 py-1 border-r border-slate-800 text-slate-200 font-sans">
                          Organization
                        </td>
                        <td className="px-2 py-1 border-r border-slate-800 text-right text-emerald-300 font-semibold">
                          {composerStats.maxOrganization}
                        </td>
                        <td className="px-2 py-1 text-right text-slate-500">—</td>
                      </tr>
                      <tr>
                        <td className="px-2 py-1 border-r border-slate-800 text-slate-200 font-sans">
                          Speed (Slowest Unit)
                        </td>
                        <td
                          data-testid="spec-speed-value"
                          className="px-2 py-1 border-r border-slate-800 text-right text-cyan-300 font-semibold"
                        >
                          {composerStats.speed.toFixed(1)}
                        </td>
                        <td className="px-2 py-1 text-right text-slate-500">km/h</td>
                      </tr>
                      <tr>
                        <td className="px-2 py-1 border-r border-slate-800 text-slate-200 font-sans">
                          Training Time
                        </td>
                        <td
                          data-testid="spec-train-days"
                          className="px-2 py-1 border-r border-slate-800 text-right text-purple-300 font-semibold"
                        >
                          {trainDays}d
                        </td>
                        <td className="px-2 py-1 text-right text-slate-500">—</td>
                      </tr>
                      <tr>
                        <td className="px-2 py-1 border-r border-slate-800 text-slate-200 font-sans">
                          Needed Manpower
                        </td>
                        <td className="px-2 py-1 border-r border-slate-800 text-right text-slate-100 font-semibold">
                          {composerStats.manpower.toLocaleString()}
                        </td>
                        <td
                          className={`px-2 py-1 text-right ${
                            player.manpower >= composerStats.manpower
                              ? 'text-emerald-400'
                              : 'text-red-400'
                          }`}
                        >
                          {player.manpower.toLocaleString()}
                        </td>
                      </tr>
                      {(Object.keys(EQUIPMENT_LABELS) as EquipmentType[])
                        .filter((eq) => composerStats.equipmentCost[eq] > 0)
                        .map((eq) => {
                          const need = composerStats.equipmentCost[eq];
                          const stock = Math.floor(player.equipment[eq]);
                          return (
                            <tr key={eq}>
                              <td className="px-2 py-1 border-r border-slate-800 text-slate-300 font-sans">
                                {EQUIPMENT_LABELS[eq]}
                              </td>
                              <td className="px-2 py-1 border-r border-slate-800 text-right text-slate-100">
                                {need}
                              </td>
                              <td
                                className={`px-2 py-1 text-right ${
                                  stock >= need ? 'text-emerald-400' : 'text-red-400'
                                }`}
                              >
                                {stock}
                              </td>
                            </tr>
                          );
                        })}
                    </tbody>
                  </table>
                </div>
              </div>

              {/* Active Division Training Queue */}
              <div className="space-y-1.5">
                <div className="text-[11px] font-semibold text-emerald-300">
                  Training Queue ({player.trainingQueue.length})
                </div>
                {player.trainingQueue.length === 0 ? (
                  <div className="text-slate-500 text-[11px]">
                    No divisions currently in training.
                  </div>
                ) : (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-1.5">
                    {player.trainingQueue.map((ord) => {
                      const pct = Math.min(
                        100,
                        Math.round(((ord.totalDays - ord.daysRemaining) / ord.totalDays) * 100)
                      );
                      return (
                        <div
                          key={ord.id}
                          className="bg-slate-900 border border-slate-800 rounded px-2.5 py-1.5 space-y-1"
                        >
                          <div className="flex justify-between">
                            <span className="font-medium text-slate-100">{ord.name}</span>
                            <span className="font-mono-nums text-emerald-300">
                              {ord.daysRemaining}d left
                            </span>
                          </div>
                          <div className="w-full h-1.5 bg-slate-800 rounded overflow-hidden">
                            <div
                              className="h-full bg-emerald-500"
                              style={{ width: `${pct}%` }}
                            />
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>

              {/* Naval Task Forces */}
              <div className="space-y-2">
                <div className="text-[11px] font-semibold text-sky-300">
                  Naval Fleets ({playerNavies.length})
                </div>
                {playerNavies.length === 0 ? (
                  <div className="text-slate-500 text-[11px]">
                    Build Dockyards & Destroyers to launch a fleet.
                  </div>
                ) : (
                  playerNavies.map((navy) => {
                    const screenPct = Math.round(
                      computeDestroyerScreening(navy.destroyers, navy.battleships, navy.carriers) *
                        100
                    );
                    const currZone = gameState.seaZones[navy.seaZoneId];
                    return (
                      <div
                        key={navy.id}
                        className="bg-slate-900 border border-slate-800 rounded p-2 space-y-1.5"
                      >
                        <div className="flex justify-between font-semibold text-slate-100">
                          <span>{navy.name}</span>
                          <span className="text-sky-300 font-mono-nums">
                            {currZone?.name || navy.seaZoneId}
                          </span>
                        </div>
                        <div className="text-[11px] text-slate-300 font-mono-nums">
                          CV: {navy.carriers} · BB: {navy.battleships} · DD: {navy.destroyers} ·
                          Screen {screenPct}%
                        </div>
                        {navy.carriers > 0 && (
                          <div className="flex items-center justify-between text-[11px] bg-slate-950/60 px-2 py-1 rounded">
                            <span>
                              Carrier Air: {navy.embarkedFighters}F / {navy.embarkedDrones}D
                            </span>
                            <div className="flex gap-1">
                              <button
                                type="button"
                                onClick={() => onLoadCarrierAir(navy.id, 4, 0)}
                                className="px-1.5 py-0.5 bg-sky-900 hover:bg-sky-800 rounded text-[10px]"
                              >
                                +4 Fighters
                              </button>
                              <button
                                type="button"
                                onClick={() => onLoadCarrierAir(navy.id, 0, 6)}
                                className="px-1.5 py-0.5 bg-sky-900 hover:bg-sky-800 rounded text-[10px]"
                              >
                                +6 Drones
                              </button>
                            </div>
                          </div>
                        )}
                        <div className="flex flex-wrap gap-1">
                          {(currZone?.neighbors || []).map((zid) => (
                            <button
                              key={zid}
                              type="button"
                              onClick={() => onMoveNavy(navy.id, zid)}
                              className="px-1.5 py-0.5 rounded bg-slate-800 hover:bg-slate-700 text-[10px] text-sky-200"
                            >
                              Sail → {gameState.seaZones[zid]?.name.replace(' Sea', '')}
                            </button>
                          ))}
                        </div>
                      </div>
                    );
                  })
                )}
              </div>
            </div>
          )}

          {/* DECISIONS TAB */}
          {activeTab === 'decisions' && (
            <div className="space-y-3">
              <div className="border-b border-slate-800 pb-2">
                <h2 className="font-display text-sm font-bold text-amber-200">
                  Regional Decisions & Formables
                </h2>
              </div>

              <div className="space-y-1.5">
                <div className="text-[11px] font-semibold text-red-300">
                  Border Expansion Decisions ({WAR_JUSTIFICATION_DAYS}d War Goal)
                </div>
                {Array.from(neighborCountryIds).map((cid) => {
                  const target = gameState.countries[cid];
                  if (!target || target.isEliminated) return null;
                  const atWar = player.atWarWith.includes(cid);
                  const allied = player.allies.includes(cid);
                  const pendingGoal = gameState.pendingWarGoals.find(
                    (wg) => wg.attackerId === player.id && wg.targetId === cid
                  );

                  return (
                    <div
                      key={cid}
                      className="flex items-center justify-between bg-slate-900 border border-slate-800 rounded px-2.5 py-1.5"
                    >
                      <div className="flex items-center gap-2">
                        <RegionFlag flagId={target.flagId} width={26} height={17} />
                        <span className="font-medium text-slate-100">
                          Claim {target.name}
                        </span>
                      </div>
                      <button
                        type="button"
                        disabled={atWar || allied || !!pendingGoal}
                        onClick={() => onDeclareWar(cid)}
                        className="px-2 py-1 rounded bg-red-700 hover:bg-red-600 disabled:opacity-45 text-[11px] font-semibold text-white font-mono-nums"
                      >
                        {atWar
                          ? 'At War'
                          : allied
                            ? 'Allied'
                            : pendingGoal
                              ? `Justifying (${pendingGoal.daysRemaining}d)`
                              : `War Goal (${WAR_JUSTIFICATION_DAYS}d)`}
                      </button>
                    </div>
                  );
                })}
              </div>

              <div className="space-y-1.5 pt-1">
                <div className="text-[11px] font-semibold text-amber-300">
                  Formable Nations (Hover to highlight required states)
                </div>
                {formables.map((f) => {
                  const eligible = canFormNation(gameState, player.id, f);
                  const ownedCount = f.requiredStateIds.filter(
                    (sid) => gameState.states[sid]?.ownerId === player.id
                  ).length;
                  return (
                    <div
                      key={f.id}
                      data-testid={`formable-card-${f.id}`}
                      onMouseEnter={() => onHoverFormable(f.requiredStateIds)}
                      onMouseLeave={() => onHoverFormable([])}
                      className="bg-slate-900 border border-slate-800 hover:border-amber-500/70 rounded p-2 space-y-1.5 transition-colors"
                    >
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          <RegionFlag flagId={f.flagId} width={28} height={19} />
                          <span className="font-semibold text-slate-100">{f.name}</span>
                        </div>
                        <span className="font-mono-nums text-[10px] text-slate-400">
                          {ownedCount}/{f.requiredStateIds.length} States
                        </span>
                      </div>
                      <p className="text-[11px] text-slate-400">{f.description}</p>
                      <button
                        type="button"
                        disabled={!eligible}
                        onClick={() => onEnactFormable(f)}
                        className="w-full py-1 rounded bg-amber-600 hover:bg-amber-500 disabled:opacity-35 text-white font-semibold text-[11px]"
                      >
                        {player.formedId === f.id ? 'Formed' : `Form ${f.name}`}
                      </button>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* DIPLO TAB */}
          {activeTab === 'diplo' && (
            <div className="space-y-2">
              <div className="border-b border-slate-800 pb-2 flex items-center justify-between gap-2">
                <h2 className="font-display text-sm font-bold text-amber-200">
                  Italian Diplomacy
                </h2>
                {playerFaction && (
                  <div className="flex items-center gap-2">
                    <span className="text-[11px] text-sky-300 font-semibold truncate max-w-[140px]">
                      {playerFaction.name}
                    </span>
                    <button
                      type="button"
                      disabled={player.atWarWith.length > 0}
                      title={
                        player.atWarWith.length > 0
                          ? 'Cannot leave faction while at war'
                          : 'Leave faction / alliance'
                      }
                      onClick={onLeaveFaction}
                      className="px-2 py-0.5 rounded bg-rose-900/80 hover:bg-rose-800 disabled:opacity-40 text-[10px] font-semibold text-rose-100"
                    >
                      Leave
                    </button>
                  </div>
                )}
              </div>
              <div className="space-y-1.5">
                {Object.values(gameState.countries)
                  .filter((c) => c.id !== player.id && !c.isEliminated)
                  .map((c) => {
                    const atWar = player.atWarWith.includes(c.id);
                    const allied = player.allies.includes(c.id);
                    const pendingGoal = gameState.pendingWarGoals.find(
                      (wg) => wg.attackerId === player.id && wg.targetId === c.id
                    );
                    const evalRes = evaluateAllianceScore(gameState, player.id, c.id);
                    return (
                      <div
                        key={c.id}
                        className="flex items-center justify-between bg-slate-900 border border-slate-800 rounded px-2 py-1.5 gap-2"
                      >
                        <div className="flex items-center gap-2 min-w-0">
                          <RegionFlag flagId={c.flagId} width={24} height={16} />
                          <IdeologyIcon32 ideology={c.ideology} className="scale-75 -mx-1" />
                          <div className="min-w-0">
                            <div className="font-medium text-slate-100 truncate">{c.name}</div>
                            <div className="text-[10px] text-slate-400 truncate">
                              {c.puppetOf === player.id
                                ? 'Your Puppet'
                                : allied
                                  ? 'Allied'
                                  : atWar
                                    ? 'At War'
                                    : pendingGoal
                                      ? `Justifying war (${pendingGoal.daysRemaining}d)`
                                      : `${c.ideology} · ${evalRes.willing ? 'Open to Pact' : evalRes.reason}`}
                            </div>
                          </div>
                        </div>
                        <div className="flex gap-1 shrink-0">
                          {!atWar && !allied && (
                            <>
                              <button
                                type="button"
                                disabled={!evalRes.willing}
                                title={evalRes.reason}
                                onClick={() => onAllyCountry(c.id)}
                                className="px-2 py-1 rounded bg-sky-800 hover:bg-sky-700 disabled:opacity-35 text-[10px] font-semibold"
                              >
                                Ally
                              </button>
                              <button
                                type="button"
                                disabled={!!pendingGoal}
                                onClick={() => onDeclareWar(c.id)}
                                className="px-2 py-1 rounded bg-red-800 hover:bg-red-700 disabled:opacity-40 text-[10px] font-semibold"
                              >
                                {pendingGoal ? `${pendingGoal.daysRemaining}d` : 'War (180d)'}
                              </button>
                            </>
                          )}
                        </div>
                      </div>
                    );
                  })}
              </div>
            </div>
          )}

          {/* EQUIPMENT TAB */}
          {activeTab === 'equipment' && (
            <div className="space-y-3">
              <div className="border-b border-slate-800 pb-2">
                <h2 className="font-display text-sm font-bold text-amber-200">
                  Equipment Stockpile & Logistics
                </h2>
              </div>

              <div className="space-y-1.5">
                {(Object.keys(EQUIPMENT_LABELS) as EquipmentType[]).map((eq) => {
                  const qty = Math.floor(player.equipment[eq]);
                  return (
                    <div
                      key={eq}
                      className="flex items-center justify-between bg-slate-900 border border-slate-800 rounded px-2.5 py-2"
                    >
                      <div>
                        <div className="font-medium text-slate-100">{EQUIPMENT_LABELS[eq]}</div>
                        {eq === 'logisticEquipment' && (
                          <div className="text-[10px] text-amber-300">
                            Required for division supply & reinforcement
                          </div>
                        )}
                      </div>
                      <span className="font-mono-nums text-sm font-bold text-slate-100">
                        {qty.toLocaleString()}
                      </span>
                    </div>
                  );
                })}
              </div>

              <div className="bg-slate-900 border border-slate-800 rounded p-2.5 flex justify-between text-[11px]">
                <span className="text-slate-300">Active Fleet Ships</span>
                <span className="font-mono-nums text-sky-300 font-semibold">
                  {playerNavies.reduce((a, n) => a + n.carriers, 0)} CV ·{' '}
                  {playerNavies.reduce((a, n) => a + n.battleships, 0)} BB ·{' '}
                  {playerNavies.reduce((a, n) => a + n.destroyers, 0)} DD
                </span>
              </div>
            </div>
          )}
        </section>
      )}
    </div>
  );
};

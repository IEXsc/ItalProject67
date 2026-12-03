import { useCallback, useEffect, useRef, useState } from 'react';
import { ConsoleLogEntry, ConsoleModal } from './components/ConsoleModal';
import { GeneralArmyBar } from './components/GeneralArmyBar';
import { ItalyMapCanvas } from './components/ItalyMapCanvas';
import { PeaceDealModal } from './components/PeaceDealModal';
import { RankingModal } from './components/RankingModal';
import { TacticalInspector } from './components/TacticalInspector';
import { TitleScreen } from './components/TitleScreen';
import {
  CreateFactionModal,
  CurrentWarsModal,
  TopAlertsBar,
  WarOverviewModal,
} from './components/TopAlertsAndWarModal';
import { TopBar } from './components/TopBar';
import { TopLeftHub } from './components/TopLeftHub';
import {
  applyPeaceDeal,
  BUILDING_COSTS,
  calculateTrainingDays,
  canQueueBuilding,
  computeDivisionStats,
  computeFrontlineProvinces,
  createInitialGameState,
  createPlayerFaction,
  DISPATCH_DURATION_DAYS,
  enactFormable,
  evaluateAllianceScore,
  executeConsoleCommand,
  formOrJoinAlliance,
  getEffectiveCountryIndustry,
  leaveAllianceOrFaction,
  pickRandomFrontlineColor,
  startWarJustification,
  stepSimulationDay,
  syncConstructionCivs,
} from './engine/rules';
import {
  BuildingType,
  EquipmentType,
  FormableDefinition,
  GameState,
  HubTab,
  PeaceDealAction,
  PlanDrawMode,
  ShipType,
  UnitComposition,
  UnitType,
} from './types/game';

function cloneState(s: GameState): GameState {
  const countries: GameState['countries'] = {};
  for (const [k, c] of Object.entries(s.countries)) {
    countries[k] = {
      ...c,
      equipment: { ...c.equipment },
      constructionQueue: c.constructionQueue.map((item) => ({ ...item })),
      productionQueue: c.productionQueue.map((item) => ({ ...item })),
    templates: c.templates.map((t) => ({
        ...t,
        units: { ...t.units },
        gridSlots: t.gridSlots ? [...t.gridSlots] : undefined,
      })),
      trainingQueue: c.trainingQueue.map((tr) => ({ ...tr, units: { ...tr.units } })),
      atWarWith: [...c.atWarWith],
      allies: [...c.allies],
      puppets: [...c.puppets],
    };
  }

  const states: GameState['states'] = {};
  for (const [k, st] of Object.entries(s.states)) {
    states[k] = { ...st, coreOwnerIds: [...st.coreOwnerIds] };
  }

  const provinces: GameState['provinces'] = {};
  for (const [k, p] of Object.entries(s.provinces)) {
    provinces[k] = { ...p };
  }

  const divisions: GameState['divisions'] = {};
  for (const [k, d] of Object.entries(s.divisions)) {
    divisions[k] = { ...d, units: { ...d.units } };
  }

  const generals: GameState['generals'] = {};
  for (const [k, g] of Object.entries(s.generals)) {
    generals[k] = {
      ...g,
      frontlineProvinces: [...g.frontlineProvinces],
      offensiveTargetProvinces: [...g.offensiveTargetProvinces],
      backlineProvinces: [...g.backlineProvinces],
    };
  }

  const navies: GameState['navies'] = {};
  for (const [k, n] of Object.entries(s.navies)) {
    navies[k] = { ...n };
  }

  const factions: GameState['factions'] = {};
  for (const [k, f] of Object.entries(s.factions)) {
    factions[k] = { ...f, memberIds: [...f.memberIds] };
  }

  const landBattles: GameState['landBattles'] = {};
  for (const [k, b] of Object.entries(s.landBattles)) {
    landBattles[k] = { ...b };
  }

  const navalBattles: GameState['navalBattles'] = {};
  for (const [k, b] of Object.entries(s.navalBattles)) {
    navalBattles[k] = { ...b };
  }

  return {
    ...s,
    countries,
    states,
    provinces,
    divisions,
    generals,
    navies,
    factions,
    pendingWarGoals: s.pendingWarGoals.map((wg) => ({ ...wg })),
    landBattles,
    navalBattles,
    selectedDivisionIds: [...s.selectedDivisionIds],
    notifications: [...s.notifications],
  };
}

function findNextStepAny(
  state: GameState,
  fromId: string,
  toId: string,
  countryId: string
): string | null {
  if (fromId === toId) return null;
  const country = state.countries[countryId];
  const allowed = new Set<string>([
    countryId,
    ...(country?.allies || []),
    ...(country?.puppets || []),
    ...(country?.atWarWith || []),
  ]);

  const queue: { id: string; firstStep: string | null }[] = [{ id: fromId, firstStep: null }];
  const visited = new Set<string>([fromId]);

  while (queue.length > 0) {
    const curr = queue.shift()!;
    if (curr.id === toId) return curr.firstStep;
    const prov = state.provinces[curr.id];
    if (!prov) continue;
    for (const nid of prov.neighbors) {
      if (visited.has(nid)) continue;
      const np = state.provinces[nid];
      if (!np || !allowed.has(np.controllerId)) continue;
      visited.add(nid);
      queue.push({ id: nid, firstStep: curr.firstStep || nid });
    }
  }
  return null;
}

export default function App() {
  const [selectedRegionId, setSelectedRegionId] = useState<string>('lombardy');
  const [gameState, setGameState] = useState<GameState>(() => {
    const params = new URLSearchParams(window.location.search);
    const regionParam = params.get('region') || 'lombardy';
    const initial = createInitialGameState(regionParam);
    if (params.get('autostart') === '1') {
      initial.phase = 'playing';
    }
    return initial;
  });

  const [activeHubTab, setActiveHubTab] = useState<HubTab | null>(null);
  const [planDrawMode, setPlanDrawMode] = useState<PlanDrawMode>(null);
  const [showWarModal, setShowWarModal] = useState<boolean>(false);
  const [showCurrentWarsModal, setShowCurrentWarsModal] = useState<boolean>(false);
  const [showCreateFactionModal, setShowCreateFactionModal] = useState<boolean>(false);
  const [showConsoleModal, setShowConsoleModal] = useState<boolean>(false);
  const [consoleLogs, setConsoleLogs] = useState<ConsoleLogEntry[]>([]);
  const [hoveredFormableStateIds, setHoveredFormableStateIds] = useState<string[]>([]);
  const previousSpeedRef = useRef<1 | 2 | 3 | 4 | 5>(1);

  const handleSetSpeed = useCallback((speed: 0 | 1 | 2 | 3 | 4 | 5) => {
    setGameState((prev) => {
      if (speed !== 0) {
        previousSpeedRef.current = speed;
      } else if (prev.speed !== 0) {
        previousSpeedRef.current = prev.speed;
      }
      return { ...prev, speed };
    });
  }, []);

  useEffect(() => {
    document.body.dataset.state = gameState.phase;
  }, [gameState.phase]);

  useEffect(() => {
    if (gameState.phase !== 'playing' || gameState.speed === 0 || gameState.pendingPeaceDeal) {
      return;
    }
    const intervalMs =
      gameState.speed === 1
        ? 1600
        : gameState.speed === 2
          ? 800
          : gameState.speed === 3
            ? 420
            : gameState.speed === 4
              ? 240
              : 130;

    const timer = window.setInterval(() => {
      setGameState((prev) => {
        if (prev.phase !== 'playing' || prev.speed === 0 || prev.pendingPeaceDeal) return prev;
        const next = cloneState(prev);
        stepSimulationDay(next);
        return next;
      });
    }, intervalMs);

    return () => window.clearInterval(timer);
  }, [gameState.phase, gameState.speed, gameState.pendingPeaceDeal]);

  const handleSelectRegion = (regionId: string) => {
    setSelectedRegionId(regionId);
    setGameState((prev) => ({
      ...prev,
      playerCountryId: regionId,
      selectedProvinceId: prev.countries[regionId]?.capitalProvinceId || null,
      selectedGeneralId: `gen_${regionId}_1`,
      selectedDivisionIds: [],
    }));
  };

  const handleStartCampaign = useCallback(() => {
    if (document.activeElement instanceof HTMLElement) {
      document.activeElement.blur();
    }
    setGameState((prev) => {
      const next = cloneState(prev);
      next.phase = 'playing';
      return next;
    });
  }, []);

  const handleSelectHalfDivisions = useCallback(() => {
    setGameState((prev) => {
      if (prev.selectedDivisionIds.length <= 1) return prev;
      const halfCount = Math.floor(prev.selectedDivisionIds.length / 2);
      return {
        ...prev,
        selectedDivisionIds: prev.selectedDivisionIds.slice(0, Math.max(1, halfCount)),
      };
    });
  }, []);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) return;

      if (gameState.phase === 'title') {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          handleStartCampaign();
        }
        return;
      }

      if (gameState.phase === 'playing') {
        if (e.key === 's' || e.key === 'S') {
          e.preventDefault();
          handleSelectHalfDivisions();
        } else if (e.key === '`' || e.key === '~') {
          e.preventDefault();
          setShowConsoleModal((cur) => !cur);
        } else if (e.key === 'Escape' || e.key === 'p' || e.key === 'P') {
          e.preventDefault();
          if (showConsoleModal) {
            setShowConsoleModal(false);
          } else if (showCreateFactionModal) {
            setShowCreateFactionModal(false);
          } else if (showCurrentWarsModal) {
            setShowCurrentWarsModal(false);
          } else if (showWarModal) {
            setShowWarModal(false);
          } else {
            setGameState((prev) => ({ ...prev, phase: 'paused' }));
          }
        } else if (e.code === 'Space' || e.key === ' ') {
          e.preventDefault();
          if (document.activeElement instanceof HTMLButtonElement) {
            document.activeElement.blur();
          }
          setGameState((prev) => {
            if (prev.speed === 0) {
              return { ...prev, speed: previousSpeedRef.current || 1 };
            }
            previousSpeedRef.current = prev.speed;
            return { ...prev, speed: 0 };
          });
        }
      } else if (gameState.phase === 'paused') {
        if (e.key === 'Escape' || e.key === 'p' || e.key === 'P') {
          e.preventDefault();
          setGameState((prev) => ({ ...prev, phase: 'playing' }));
        }
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [
    gameState.phase,
    handleSelectHalfDivisions,
    handleStartCampaign,
    showConsoleModal,
    showCreateFactionModal,
    showCurrentWarsModal,
    showWarModal,
  ]);

  const handleSelectProvince = (provinceId: string) => {
    if (gameState.phase === 'title') {
      const prov = gameState.provinces[provinceId];
      if (prov) handleSelectRegion(prov.regionId);
      return;
    }

    setGameState((prev) => {
      const unitsInProv = Object.values(prev.divisions)
        .filter((d) => d.provinceId === provinceId && d.countryId === prev.playerCountryId)
        .map((d) => d.id);

      return {
        ...prev,
        selectedProvinceId: provinceId,
        selectedDivisionIds: unitsInProv,
      };
    });
  };

  const handleMoveDivisionsTo = (targetProvId: string) => {
    setGameState((prev) => {
      if (prev.selectedDivisionIds.length === 0) return prev;
      const next = cloneState(prev);
      const targetProv = next.provinces[targetProvId];
      if (!targetProv) return prev;
      const player = next.countries[next.playerCountryId];

      for (const did of next.selectedDivisionIds) {
        const div = next.divisions[did];
        if (!div || div.countryId !== next.playerCountryId) continue;
        const currProv = next.provinces[div.provinceId];
        if (!currProv) continue;

        if (currProv.neighbors.includes(targetProvId)) {
          div.targetProvinceId = targetProvId;
          div.isNavalInvasion = false;
        } else if (
          currProv.isCoastal &&
          targetProv.isCoastal &&
          player.atWarWith.includes(targetProv.controllerId)
        ) {
          div.targetProvinceId = targetProvId;
          div.isNavalInvasion = true;
        } else {
          const step = findNextStepAny(next, div.provinceId, targetProvId, next.playerCountryId);
          if (step) {
            div.targetProvinceId = step;
            div.isNavalInvasion = false;
          }
        }
      }
      return next;
    });
  };

  const handlePlanProvinceClick = (provinceId: string) => {
    if (!planDrawMode) return;
    setGameState((prev) => {
      const next = cloneState(prev);
      const gen = next.generals[planDrawMode.generalId];
      const prov = next.provinces[provinceId];
      if (!gen || !prov) return prev;

      if (planDrawMode.type === 'frontline') {
        if (prov.controllerId !== next.playerCountryId) {
          gen.frontlineTargetCountryId = prov.controllerId;
          gen.frontlineColor = pickRandomFrontlineColor(gen.frontlineColor);
          gen.frontlineProvinces = computeFrontlineProvinces(
            next,
            next.playerCountryId,
            prov.controllerId
          );
        }
      } else if (planDrawMode.type === 'offensive') {
        if (prov.controllerId !== next.playerCountryId) {
          if (!gen.offensiveTargetProvinces.includes(provinceId)) {
            gen.offensiveTargetProvinces.push(provinceId);
          }
        }
      } else if (planDrawMode.type === 'backline') {
        if (prov.controllerId === next.playerCountryId) {
          if (gen.backlineProvinces.includes(provinceId)) {
            gen.backlineProvinces = gen.backlineProvinces.filter((id) => id !== provinceId);
          } else {
            gen.backlineProvinces.push(provinceId);
          }
        }
      }
      return next;
    });
  };

  const handleQueueBuilding = (stateId: string, buildingType: BuildingType) => {
    setGameState((prev) => {
      if (!canQueueBuilding(prev, prev.playerCountryId, stateId, buildingType)) {
        return prev;
      }
      const next = cloneState(prev);
      const player = next.countries[next.playerCountryId];
      player.constructionQueue.push({
        id: `c_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
        stateId,
        buildingType,
        progress: 0,
        cost: BUILDING_COSTS[buildingType],
        civsAssigned: 0,
      });
      syncConstructionCivs(next, player.id);
      return next;
    });
  };

  const handleSetProductionFactories = (
    itemType: EquipmentType | ShipType,
    kind: 'equipment' | 'ship',
    targetCount: number
  ) => {
    setGameState((prev) => {
      const next = cloneState(prev);
      const player = next.countries[next.playerCountryId];
      const eff = getEffectiveCountryIndustry(next, player.id);
      const maxBudget = kind === 'equipment' ? eff.mils : eff.docks;

      const otherUsed = player.productionQueue
        .filter((o) => o.kind === kind && o.itemType !== itemType)
        .reduce((a, o) => a + o.factoriesAssigned, 0);

      const clamped = Math.max(0, Math.min(targetCount, maxBudget - otherUsed));

      let order = player.productionQueue.find(
        (o) => o.kind === kind && o.itemType === itemType
      );
      if (!order && clamped > 0) {
        order = {
          id: `prod_${kind}_${itemType}_${Date.now()}`,
          kind,
          itemType,
          factoriesAssigned: 0,
          progress: 0,
        };
        player.productionQueue.push(order);
      }
      if (order) {
        order.factoriesAssigned = clamped;
      }
      return next;
    });
  };

  const handleSaveTemplate = (
    name: string,
    units: UnitComposition,
    gridSlots?: (UnitType | null)[]
  ) => {
    setGameState((prev) => {
      const next = cloneState(prev);
      const player = next.countries[next.playerCountryId];
      const existing = player.templates.find(
        (t) => t.name.toLowerCase() === name.toLowerCase()
      );
      if (existing) {
        existing.units = { ...units };
        existing.gridSlots = gridSlots ? [...gridSlots] : existing.gridSlots;
      } else {
        player.templates.push({
          id: `tpl_${Date.now()}_${Math.random().toString(36).slice(2, 5)}`,
          name,
          units: { ...units },
          gridSlots: gridSlots ? [...gridSlots] : undefined,
        });
      }
      return next;
    });
  };

  const handleDeleteTemplate = (templateId: string) => {
    setGameState((prev) => {
      const next = cloneState(prev);
      const player = next.countries[next.playerCountryId];
      if (player.templates.length <= 1) return prev;
      player.templates = player.templates.filter((t) => t.id !== templateId);
      return next;
    });
  };

  const handleTrainDivision = (
    units: UnitComposition,
    name: string,
    templateId: string
  ) => {
    setGameState((prev) => {
      const next = cloneState(prev);
      const player = next.countries[next.playerCountryId];
      const stats = computeDivisionStats(units);
      if (stats.totalUnits === 0 || player.manpower < stats.manpower) return prev;

      for (const [eq, amt] of Object.entries(stats.equipmentCost)) {
        const k = eq as EquipmentType;
        if (player.equipment[k] < (amt || 0)) return prev;
      }

      const selectedProv = next.selectedProvinceId ? next.provinces[next.selectedProvinceId] : null;
      const spawnProv =
        selectedProv && selectedProv.controllerId === player.id
          ? selectedProv
          : next.provinces[player.capitalProvinceId] ||
            Object.values(next.provinces).find((p) => p.controllerId === player.id);
      if (!spawnProv) return prev;

      player.manpower -= stats.manpower;
      for (const [eq, amt] of Object.entries(stats.equipmentCost)) {
        const k = eq as EquipmentType;
        player.equipment[k] = Math.max(0, player.equipment[k] - (amt || 0));
      }

      const totalDays = calculateTrainingDays(units);
      const divNumber =
        Object.values(next.divisions).filter((d) => d.countryId === player.id).length +
        player.trainingQueue.length +
        1;
      player.trainingQueue.push({
        id: `tr_${player.id}_${Date.now()}_${Math.random().toString(36).slice(2, 5)}`,
        templateId,
        name: `${divNumber}a ${name}`,
        units: { ...units },
        daysRemaining: totalDays,
        totalDays,
        targetProvinceId: spawnProv.id,
      });
      return next;
    });
  };

  const handleEnactFormable = (formable: FormableDefinition) => {
    setGameState((prev) => {
      const next = cloneState(prev);
      const oldName = next.countries[next.playerCountryId]?.name || 'Italy';
      if (enactFormable(next, next.playerCountryId, formable)) {
        next.notifications.unshift({
          id: `form_pl_${next.day}`,
          day: next.day,
          durationDays: DISPATCH_DURATION_DAYS,
          text: `${oldName} proclaimed ${formable.name}! Required states are now Core Territory.`,
          tone: 'info',
          actorFlagId: formable.flagId,
          actorName: oldName,
          actionText: `Proclaimed ${formable.name}`,
        });
        next.notifications = next.notifications.slice(0, 14);
      }
      return next;
    });
  };

  const handleDeclareWar = (targetCountryId: string) => {
    setGameState((prev) => {
      const next = cloneState(prev);
      startWarJustification(next, next.playerCountryId, targetCountryId);
      return next;
    });
  };

  const handleAllyCountry = (targetCountryId: string) => {
    setGameState((prev) => {
      const next = cloneState(prev);
      const evalRes = evaluateAllianceScore(next, next.playerCountryId, targetCountryId);
      if (!evalRes.willing) return prev;
      formOrJoinAlliance(next, next.playerCountryId, targetCountryId);
      return next;
    });
  };

  const handleLeaveFaction = () => {
    setGameState((prev) => {
      const next = cloneState(prev);
      if (!leaveAllianceOrFaction(next, next.playerCountryId)) return prev;
      return next;
    });
  };

  const handleMoveNavy = (navyId: string, seaZoneId: string) => {
    setGameState((prev) => {
      const next = cloneState(prev);
      const navy = next.navies[navyId];
      if (navy && navy.countryId === next.playerCountryId) {
        navy.targetSeaZoneId = seaZoneId;
      }
      return next;
    });
  };

  const handleLoadCarrierAir = (navyId: string, fightersDelta: number, dronesDelta: number) => {
    setGameState((prev) => {
      const next = cloneState(prev);
      const navy = next.navies[navyId];
      const player = next.countries[next.playerCountryId];
      if (!navy || navy.carriers <= 0) return prev;
      if (fightersDelta > 0 && player.equipment.fighterAircraft >= fightersDelta) {
        player.equipment.fighterAircraft -= fightersDelta;
        navy.embarkedFighters += fightersDelta;
      }
      if (dronesDelta > 0 && player.equipment.drones >= dronesDelta) {
        player.equipment.drones -= dronesDelta;
        navy.embarkedDrones += dronesDelta;
      }
      return next;
    });
  };

  const handleConfirmPeaceDeal = (actions: PeaceDealAction[]) => {
    setGameState((prev) => {
      if (!prev.pendingPeaceDeal) return prev;
      const next = cloneState(prev);
      applyPeaceDeal(
        next,
        next.pendingPeaceDeal!.winnerCountryId,
        next.pendingPeaceDeal!.loserCountryId,
        actions
      );
      return next;
    });
  };

  const handleCreateFaction = (customName?: string) => {
    setGameState((prev) => {
      const next = cloneState(prev);
      if (!createPlayerFaction(next, next.playerCountryId, customName)) return prev;
      return next;
    });
  };

  const handleRunConsoleCommand = (rawCommand: string) => {
    let capturedLines: string[] = [];
    let capturedOk = false;
    let switchedToRegion: string | null = null;

    setGameState((prev) => {
      const next = cloneState(prev);
      const res = executeConsoleCommand(next, rawCommand);
      capturedLines = res.lines;
      capturedOk = res.ok;
      if (res.switchedTag) {
        switchedToRegion = next.playerCountryId;
      }
      return res.ok ? next : prev;
    });

    if (switchedToRegion) {
      setSelectedRegionId(switchedToRegion);
      setPlanDrawMode(null);
      setHoveredFormableStateIds([]);
    }

    setConsoleLogs((prev) => [
      ...prev.slice(-40),
      {
        id: `log_${Date.now()}_${Math.random().toString(36).slice(2, 5)}`,
        command: rawCommand,
        lines: capturedLines,
        ok: capturedOk,
      },
    ]);
  };

  const handlePlayAgain = () => {
    setActiveHubTab(null);
    setPlanDrawMode(null);
    setShowWarModal(false);
    setShowCurrentWarsModal(false);
    setShowCreateFactionModal(false);
    setShowConsoleModal(false);
    setConsoleLogs([]);
    previousSpeedRef.current = 1;
    setGameState(createInitialGameState(selectedRegionId));
  };

  return (
    <main className="relative w-screen h-screen overflow-hidden bg-[#0a3a6b]">
      {/* Full-viewport Interactive Italy Map */}
      <ItalyMapCanvas
        gameState={gameState}
        planDrawMode={planDrawMode}
        hoveredFormableStateIds={hoveredFormableStateIds}
        onSetMapMode={(mode) => setGameState((p) => ({ ...p, mapMode: mode }))}
        onSelectProvince={handleSelectProvince}
        onMoveDivisionsTo={handleMoveDivisionsTo}
        onPlanProvinceClick={handlePlanProvinceClick}
      />

      {/* Title / Region Selection Screen */}
      {gameState.phase === 'title' && (
        <TitleScreen
          gameState={gameState}
          selectedRegionId={selectedRegionId}
          onSelectRegion={handleSelectRegion}
          onStartCampaign={handleStartCampaign}
        />
      )}

      {/* Playing HUD */}
      {gameState.phase !== 'title' && (
        <>
          <TopBar
            gameState={gameState}
            onSetSpeed={handleSetSpeed}
            onTogglePauseModal={() =>
              setGameState((p) => ({
                ...p,
                phase: p.phase === 'paused' ? 'playing' : 'paused',
              }))
            }
            onOpenConsole={() => setShowConsoleModal(true)}
          />

          <TopAlertsBar
            gameState={gameState}
            onOpenTab={(tab) => setActiveHubTab(tab)}
            onOpenWarModal={() => setShowWarModal(true)}
          />

          <TopLeftHub
            gameState={gameState}
            activeTab={activeHubTab}
            onToggleTab={(tab) => {
              setHoveredFormableStateIds([]);
              setActiveHubTab((cur) => (cur === tab ? null : tab));
            }}
            onQueueBuilding={handleQueueBuilding}
            onSetProductionFactories={handleSetProductionFactories}
            onTrainDivision={handleTrainDivision}
            onSaveTemplate={handleSaveTemplate}
            onDeleteTemplate={handleDeleteTemplate}
            onEnactFormable={handleEnactFormable}
            onHoverFormable={setHoveredFormableStateIds}
            onDeclareWar={handleDeclareWar}
            onOpenCreateFaction={() => setShowCreateFactionModal(true)}
            onOpenCurrentWars={() => setShowCurrentWarsModal(true)}
            onMoveNavy={handleMoveNavy}
            onLoadCarrierAir={handleLoadCarrierAir}
          />

          <TacticalInspector gameState={gameState} />

          <GeneralArmyBar
            gameState={gameState}
            planDrawMode={planDrawMode}
            onClearDivisionSelection={() =>
              setGameState((p) => ({ ...p, selectedDivisionIds: [] }))
            }
            onAssignSelectedToGeneral={(generalId) =>
              setGameState((p) => {
                const next = cloneState(p);
                for (const did of next.selectedDivisionIds) {
                  if (next.divisions[did]) next.divisions[did].generalId = generalId;
                }
                return next;
              })
            }
            onCreateGeneral={() =>
              setGameState((p) => {
                const next = cloneState(p);
                const count =
                  Object.values(next.generals).filter(
                    (g) => g.countryId === next.playerCountryId
                  ).length + 1;
                const gid = `gen_${next.playerCountryId}_${Date.now()}`;
                next.generals[gid] = {
                  id: gid,
                  name: `Gen. Comando ${count}`,
                  countryId: next.playerCountryId,
                  attackBonus: 0.08,
                  defenseBonus: 0.08,
                  color: next.countries[next.playerCountryId].color,
                  frontlineColor: pickRandomFrontlineColor(),
                  frontlineTargetCountryId: null,
                  frontlineProvinces: [],
                  offensiveTargetProvinces: [],
                  offensiveActive: false,
                  backlineProvinces: [],
                };
                for (const did of next.selectedDivisionIds) {
                  const div = next.divisions[did];
                  if (div && div.countryId === next.playerCountryId) {
                    div.generalId = gid;
                  }
                }
                next.selectedGeneralId = gid;
                return next;
              })
            }
            onSelectGeneral={(generalId) =>
              setGameState((p) => ({
                ...p,
                selectedGeneralId: generalId,
                selectedDivisionIds: Object.values(p.divisions)
                  .filter((d) => d.countryId === p.playerCountryId && d.generalId === generalId)
                  .map((d) => d.id),
              }))
            }
            onSetPlanDrawMode={setPlanDrawMode}
            onToggleOffensive={(generalId) =>
              setGameState((p) => {
                const next = cloneState(p);
                const g = next.generals[generalId];
                if (g) g.offensiveActive = !g.offensiveActive;
                return next;
              })
            }
            onClearBackline={(generalId) =>
              setGameState((p) => {
                const next = cloneState(p);
                const g = next.generals[generalId];
                if (g) g.backlineProvinces = [];
                return next;
              })
            }
          />
        </>
      )}

      {/* War Overview Modal */}
      {showWarModal && (
        <WarOverviewModal
          gameState={gameState}
          onClose={() => setShowWarModal(false)}
        />
      )}

      {/* Global Current Wars Modal */}
      {showCurrentWarsModal && (
        <CurrentWarsModal
          gameState={gameState}
          onClose={() => setShowCurrentWarsModal(false)}
        />
      )}

      {/* Create / Manage Faction Modal */}
      {showCreateFactionModal && (
        <CreateFactionModal
          gameState={gameState}
          onCreateFaction={handleCreateFaction}
          onAllyCountry={handleAllyCountry}
          onLeaveFaction={handleLeaveFaction}
          onClose={() => setShowCreateFactionModal(false)}
        />
      )}

      {/* Console Modal */}
      {showConsoleModal && (
        <ConsoleModal
          gameState={gameState}
          logs={consoleLogs}
          onExecute={handleRunConsoleCommand}
          onClose={() => setShowConsoleModal(false)}
        />
      )}

      {/* Pause Modal */}
      {gameState.phase === 'paused' && (
        <div className="fixed inset-0 z-40 bg-slate-950/70 flex items-center justify-center p-4">
          <div
            role="dialog"
            aria-modal="true"
            aria-label="Campaign Paused"
            className="w-80 bg-slate-950 border border-slate-700 rounded-xl p-5 shadow-2xl space-y-3 text-center"
          >
            <h2 className="font-display text-xl font-bold text-amber-200">Campaign Paused</h2>
            <p className="text-xs text-slate-400">
              Press Escape or Resume to return to command.
            </p>
            <div className="flex flex-col gap-2 pt-2">
              <button
                type="button"
                onClick={() => setGameState((p) => ({ ...p, phase: 'playing' }))}
                className="w-full py-2 rounded-lg bg-amber-600 hover:bg-amber-500 text-white font-semibold text-sm"
              >
                Resume
              </button>
              <button
                type="button"
                onClick={handlePlayAgain}
                className="w-full py-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 font-semibold text-sm"
              >
                Return to Region Select
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Peace Deal Conference */}
      {gameState.pendingPeaceDeal && (
        <PeaceDealModal
          gameState={gameState}
          onConfirmPeaceDeal={handleConfirmPeaceDeal}
        />
      )}

      {/* 2031 Final Ranking Modal */}
      {gameState.phase === 'gameover' && gameState.rankings && (
        <RankingModal rankings={gameState.rankings} onPlayAgain={handlePlayAgain} />
      )}
    </main>
  );
}

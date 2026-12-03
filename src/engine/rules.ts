import { buildItalyMap, getFormables, REGION_SEEDS } from '../data/italyMapData';
import {
  BuildingType,
  Country,
  CountryRankingEntry,
  Division,
  DivisionTemplate,
  EquipmentType,
  Faction,
  FormableDefinition,
  GameState,
  General,
  Ideology,
  NavalTaskForce,
  PeaceDealAction,
  PendingWarGoal,
  ShipType,
  State,
  TerrainType,
  UnitComposition,
  UnitType,
} from '../types/game';

export const TOTAL_CAMPAIGN_DAYS = 2190; // 2026-01-01 to 2031-12-31
export const MAX_CIVS_PER_BUILDING = 20;
export const MAX_INFRASTRUCTURE_TIER = 5;
export const WAR_JUSTIFICATION_DAYS = 180;
export const DISPATCH_DURATION_DAYS = 30;

export const BUILDING_COSTS: Record<BuildingType, number> = {
  infrastructure: 140,
  civs: 220,
  mils: 180,
  docks: 190,
};

export const FRONTLINE_COLORS = [
  '#38bdf8',
  '#f43f5e',
  '#a855f7',
  '#22c55e',
  '#f97316',
  '#ec4899',
  '#06b6d4',
  '#eab308',
];

export function pickRandomFrontlineColor(exclude?: string): string {
  const pool = exclude ? FRONTLINE_COLORS.filter((c) => c !== exclude) : FRONTLINE_COLORS;
  return pool[Math.floor(Math.random() * pool.length)];
}

export interface UnitSpec {
  type: UnitType;
  label: string;
  organization: number;
  softAttack: number;
  hardAttack: number;
  defense: number;
  manpower: number;
  speed: number;
  equipmentCost: Partial<Record<EquipmentType, number>>;
}

export const UNIT_SPECS: Record<UnitType, UnitSpec> = {
  Infantry: {
    type: 'Infantry',
    label: 'Infantry Fighting Unit',
    organization: 78,
    softAttack: 12,
    hardAttack: 3,
    defense: 26,
    manpower: 1000,
    speed: 4.0,
    equipmentCost: { infantryEquipment: 120, logisticEquipment: 12 },
  },
  MBT: {
    type: 'MBT',
    label: 'MBT Unit',
    organization: 28,
    softAttack: 24,
    hardAttack: 32,
    defense: 24,
    manpower: 600,
    speed: 8.0,
    equipmentCost: { mainBattleTanks: 36, motorizedVehicle: 12, logisticEquipment: 20 },
  },
  Motorized: {
    type: 'Motorized',
    label: 'Motorized Unit',
    organization: 46,
    softAttack: 22,
    hardAttack: 6,
    defense: 10,
    manpower: 900,
    speed: 12.0,
    equipmentCost: { motorizedVehicle: 32, infantryEquipment: 75, logisticEquipment: 16 },
  },
  Marine: {
    type: 'Marine',
    label: 'Marine Unit',
    organization: 68,
    softAttack: 18,
    hardAttack: 5,
    defense: 20,
    manpower: 1000,
    speed: 4.0,
    equipmentCost: { infantryEquipment: 130, motorizedVehicle: 6, logisticEquipment: 14 },
  },
  Mountaineer: {
    type: 'Mountaineer',
    label: 'Mountaineer Unit',
    organization: 74,
    softAttack: 16,
    hardAttack: 4,
    defense: 24,
    manpower: 1000,
    speed: 4.0,
    equipmentCost: { infantryEquipment: 125, logisticEquipment: 14 },
  },
};

export const EQUIPMENT_LABELS: Record<EquipmentType, string> = {
  infantryEquipment: 'Infantry Equipment',
  mainBattleTanks: 'Main Battle Tanks',
  fighterAircraft: 'Fighter Aircraft',
  drones: 'Drones',
  motorizedVehicle: 'Motorized Vehicle',
  logisticEquipment: 'Logistic Equipment',
};

export const EQUIPMENT_COSTS: Record<EquipmentType, number> = {
  infantryEquipment: 1.5,
  mainBattleTanks: 14,
  fighterAircraft: 22,
  drones: 7,
  motorizedVehicle: 5,
  logisticEquipment: 2.2,
};

export const SHIP_COSTS: Record<ShipType, number> = {
  destroyer: 260,
  battleship: 650,
  carrier: 880,
};

export interface IdeologyModifiers {
  factoryOutputMult: number;
  buildSpeedMult: number;
  armyAttackMult: number;
  armyOrgMult: number;
  manpowerMult: number;
  aiAggression: number;
}

export function getIdeologyModifiers(ideology: Ideology): IdeologyModifiers {
  switch (ideology) {
    case 'Far-Left':
      return {
        factoryOutputMult: 1.25,
        buildSpeedMult: 1.15,
        armyAttackMult: 0.85,
        armyOrgMult: 0.88,
        manpowerMult: 1.0,
        aiAggression: 0.55,
      };
    case 'Left':
      return {
        factoryOutputMult: 1.12,
        buildSpeedMult: 1.08,
        armyAttackMult: 0.94,
        armyOrgMult: 0.95,
        manpowerMult: 1.0,
        aiAggression: 0.35,
      };
    case 'Center':
      return {
        factoryOutputMult: 1.0,
        buildSpeedMult: 1.0,
        armyAttackMult: 1.0,
        armyOrgMult: 1.0,
        manpowerMult: 1.0,
        aiAggression: 0.28,
      };
    case 'Right':
      return {
        factoryOutputMult: 0.94,
        buildSpeedMult: 0.96,
        armyAttackMult: 1.08,
        armyOrgMult: 1.06,
        manpowerMult: 1.05,
        aiAggression: 0.5,
      };
    case 'Far-Right':
      return {
        factoryOutputMult: 0.85,
        buildSpeedMult: 0.9,
        armyAttackMult: 1.18,
        armyOrgMult: 1.12,
        manpowerMult: 1.15,
        aiAggression: 0.82,
      };
  }
}

export function calculateNationalIndustryIndex(regionGdp: number, highestRegionGdp: number): number {
  if (highestRegionGdp <= 0) return 0;
  return Math.round((regionGdp / highestRegionGdp) * 1000) / 1000;
}

export function calculateInitialInfrastructure(gdpRelativeToHighest: number, nationalIndustryIndex: number): number {
  const blended = gdpRelativeToHighest * 0.6 + nationalIndustryIndex * 0.4;
  return Math.max(1, Math.min(MAX_INFRASTRUCTURE_TIER, Math.round(1 + blended * 4)));
}

export function getInfrastructureResourceMult(tier: number): number {
  const clamped = Math.max(0, Math.min(MAX_INFRASTRUCTURE_TIER, tier));
  return 1 + clamped * 0.1;
}

export function getInfrastructureBuildSpeedMult(tier: number): number {
  const clamped = Math.max(0, Math.min(MAX_INFRASTRUCTURE_TIER, tier));
  return 1 + clamped * 0.05;
}

export function isCoreState(st: State, countryId: string): boolean {
  return st.coreOwnerIds.includes(countryId);
}

/**
 * Core states grant 100% manpower & 100% industry.
 * Non-core states grant 1% -> 20% manpower and 10% -> 80% industry as compliance grows 0% -> 100%.
 */
export function getStateEffectiveMultipliers(
  st: State,
  countryId: string
): { manpowerMult: number; industryMult: number; isCore: boolean } {
  if (isCoreState(st, countryId)) {
    return { manpowerMult: 1.0, industryMult: 1.0, isCore: true };
  }
  const c = Math.max(0, Math.min(100, st.compliance)) / 100;
  return {
    manpowerMult: 0.01 + 0.19 * c,
    industryMult: 0.10 + 0.70 * c,
    isCore: false,
  };
}

export function getCountryTotalGdp(state: GameState, countryId: string): number {
  let sum = 0;
  for (const st of Object.values(state.states)) {
    if (st.ownerId === countryId) sum += st.gdpBillions;
  }
  return Math.round(sum * 10) / 10;
}

export function getCountryGdpOutputMult(state: GameState, countryId: string): number {
  const totalGdp = getCountryTotalGdp(state, countryId);
  return Math.round(Math.min(1.45, Math.max(0.88, 0.9 + Math.sqrt(Math.max(0, totalGdp)) * 0.022)) * 1000) / 1000;
}

export function getEffectiveCountryIndustry(
  state: GameState,
  countryId: string
): { civs: number; mils: number; docks: number; effectivePopulation: number } {
  let civsRaw = 0;
  let milsRaw = 0;
  let docksRaw = 0;
  let effectivePopulation = 0;

  for (const st of Object.values(state.states)) {
    if (st.ownerId !== countryId) continue;
    const mult = getStateEffectiveMultipliers(st, countryId);
    civsRaw += st.civs * mult.industryMult;
    milsRaw += st.mils * mult.industryMult;
    docksRaw += st.docks * mult.industryMult;
    effectivePopulation += st.population * mult.manpowerMult;
  }

  return {
    civs: Math.round(civsRaw),
    mils: Math.round(milsRaw),
    docks: Math.round(docksRaw),
    effectivePopulation: Math.round(effectivePopulation),
  };
}

export function syncConstructionCivs(state: GameState, countryId: string): void {
  const country = state.countries[countryId];
  if (!country) return;
  const eff = getEffectiveCountryIndustry(state, countryId);
  let remaining = eff.civs;
  for (const item of country.constructionQueue) {
    const assigned = Math.min(MAX_CIVS_PER_BUILDING, Math.max(0, remaining));
    item.civsAssigned = assigned;
    remaining -= assigned;
  }
}

export function getQueuedBuildingCount(
  country: Country,
  stateId: string,
  buildingType: BuildingType
): number {
  return country.constructionQueue.filter(
    (c) => c.stateId === stateId && c.buildingType === buildingType
  ).length;
}

export function canQueueBuilding(
  state: GameState,
  countryId: string,
  stateId: string,
  buildingType: BuildingType
): boolean {
  const country = state.countries[countryId];
  const st = state.states[stateId];
  if (!country || !st || st.ownerId !== countryId) return false;
  if (buildingType === 'infrastructure') {
    const queuedInfra = getQueuedBuildingCount(country, stateId, 'infrastructure');
    return st.infrastructure + queuedInfra < MAX_INFRASTRUCTURE_TIER;
  }
  return true;
}

export function calculateTrainingDays(units: UnitComposition): number {
  const total =
    (units.Infantry || 0) +
    (units.MBT || 0) +
    (units.Motorized || 0) +
    (units.Marine || 0) +
    (units.Mountaineer || 0);
  if (total <= 0) return 10;
  return (
    total * 8 +
    (units.MBT || 0) * 4 +
    (units.Marine || 0) * 2 +
    (units.Mountaineer || 0) * 2
  );
}

export function unitsToGridSlots(units: UnitComposition): (UnitType | null)[] {
  const slots: (UnitType | null)[] = Array(12).fill(null);
  const order: UnitType[] = ['Infantry', 'MBT', 'Motorized', 'Marine', 'Mountaineer'];
  let idx = 0;
  for (const u of order) {
    const count = Math.max(0, units[u] || 0);
    for (let i = 0; i < count && idx < 12; i++) {
      slots[idx++] = u;
    }
  }
  return slots;
}

export function gridSlotsToUnits(slots: (UnitType | null)[]): UnitComposition {
  const units: UnitComposition = {
    Infantry: 0,
    MBT: 0,
    Motorized: 0,
    Marine: 0,
    Mountaineer: 0,
  };
  for (const s of slots) {
    if (s) units[s] = (units[s] || 0) + 1;
  }
  return units;
}

export function computeDivisionStats(units: UnitComposition): {
  maxOrganization: number;
  softAttack: number;
  hardAttack: number;
  defense: number;
  speed: number;
  manpower: number;
  majorityUnit: UnitType;
  totalUnits: number;
  equipmentCost: Record<EquipmentType, number>;
} {
  const types: UnitType[] = ['Infantry', 'MBT', 'Motorized', 'Marine', 'Mountaineer'];
  let totalUnits = 0;
  let orgSum = 0;
  let softAttack = 0;
  let hardAttack = 0;
  let defense = 0;
  let minSpeed = 99;
  let manpower = 0;
  let majorityUnit: UnitType = 'Infantry';
  let bestCount = -1;

  const equipmentCost: Record<EquipmentType, number> = {
    infantryEquipment: 0,
    mainBattleTanks: 0,
    fighterAircraft: 0,
    drones: 0,
    motorizedVehicle: 0,
    logisticEquipment: 0,
  };

  for (const t of types) {
    const count = Math.max(0, units[t] || 0);
    if (count > bestCount && count > 0) {
      bestCount = count;
      majorityUnit = t;
    }
    if (count === 0) continue;
    const spec = UNIT_SPECS[t];
    totalUnits += count;
    orgSum += spec.organization * count;
    softAttack += spec.softAttack * count;
    hardAttack += spec.hardAttack * count;
    defense += spec.defense * count;
    if (spec.speed < minSpeed) minSpeed = spec.speed;
    manpower += spec.manpower * count;
    for (const [eq, amt] of Object.entries(spec.equipmentCost)) {
      equipmentCost[eq as EquipmentType] += (amt || 0) * count;
    }
  }

  const maxOrganization = totalUnits > 0 ? Math.round(orgSum / totalUnits) : 30;
  const speed = totalUnits > 0 ? Math.round(minSpeed * 10) / 10 : 4.0;
  return {
    maxOrganization,
    softAttack,
    hardAttack,
    defense,
    speed,
    manpower,
    majorityUnit,
    totalUnits,
    equipmentCost,
  };
}

export function calculateDailyEquipmentProduction(
  state: GameState,
  countryId: string,
  equipmentType: EquipmentType,
  factoriesAssigned: number
): number {
  const country = state.countries[countryId];
  if (!country || factoriesAssigned <= 0) return 0;
  const eff = getEffectiveCountryIndustry(state, countryId);
  const usedMils = Math.min(factoriesAssigned, eff.mils);
  if (usedMils <= 0) return 0;
  const mods = getIdeologyModifiers(country.ideology);
  const ownedStates = Object.values(state.states).filter((s) => s.ownerId === countryId);
  const avgInfra =
    ownedStates.length > 0
      ? ownedStates.reduce((a, s) => a + s.infrastructure, 0) / ownedStates.length
      : 1;
  const resourceMult = getInfrastructureResourceMult(avgInfra);
  const gdpMult = getCountryGdpOutputMult(state, countryId);
  const outputPoints = usedMils * 4.8 * mods.factoryOutputMult * resourceMult * gdpMult;
  const unitCost = EQUIPMENT_COSTS[equipmentType] || 2;
  return outputPoints / unitCost;
}

export function getDivisionTemplateLabel(
  units: UnitComposition,
  templates: DivisionTemplate[]
): string {
  const matched = templates.find(
    (t) =>
      (t.units.Infantry || 0) === (units.Infantry || 0) &&
      (t.units.MBT || 0) === (units.MBT || 0) &&
      (t.units.Motorized || 0) === (units.Motorized || 0) &&
      (t.units.Marine || 0) === (units.Marine || 0) &&
      (t.units.Mountaineer || 0) === (units.Mountaineer || 0)
  );
  if (matched) return matched.name;

  const shortNames: [UnitType, string][] = [
    ['Infantry', 'Inf'],
    ['MBT', 'MBT'],
    ['Motorized', 'Mot'],
    ['Marine', 'Mar'],
    ['Mountaineer', 'Mtn'],
  ];
  const parts: string[] = [];
  for (const [k, label] of shortNames) {
    const count = units[k] || 0;
    if (count > 0) parts.push(`${count} ${label}`);
  }
  return parts.length > 0 ? parts.join(' · ') : 'Custom Division';
}

export function getTerrainModifiers(
  terrain: TerrainType,
  attackerUnits: UnitComposition,
  isRiverCrossing: boolean,
  isNavalInvasion: boolean
): {
  attackerSoftMult: number;
  attackerHardMult: number;
  defenderDefenseMult: number;
} {
  let attackerSoftMult = 1.0;
  let attackerHardMult = 1.0;
  let defenderDefenseMult = 1.0;

  const totalUnits =
    attackerUnits.Infantry +
    attackerUnits.MBT +
    attackerUnits.Motorized +
    attackerUnits.Marine +
    attackerUnits.Mountaineer;
  const denom = Math.max(1, totalUnits);

  const marineRatio = attackerUnits.Marine / denom;
  const mountaineerRatio = attackerUnits.Mountaineer / denom;
  const tankRatio = attackerUnits.MBT / denom;

  if (terrain === 'Mountains') {
    defenderDefenseMult *= 1.35;
    const mtnBoost = 1 + mountaineerRatio * 1.0;
    attackerSoftMult *= mtnBoost;
    attackerHardMult *= mtnBoost;
  } else if (terrain === 'City') {
    attackerSoftMult *= 0.7;
  } else if (terrain === 'Forest') {
    const tankPenalty = 1 - tankRatio * 0.35;
    attackerSoftMult *= tankPenalty;
    attackerHardMult *= tankPenalty;
  } else if (terrain === 'Beach') {
    const marineBoost = 1 + marineRatio * 1.0;
    attackerSoftMult *= marineBoost;
    attackerHardMult *= marineBoost;
  }

  if (isRiverCrossing || isNavalInvasion) {
    const basePenalty = isNavalInvasion ? 0.65 : 0.8;
    const marineMultiplier = 1 + marineRatio * 1.0;
    attackerSoftMult *= basePenalty * marineMultiplier * (marineRatio > 0 ? 1.35 : 1);
    attackerHardMult *= basePenalty * marineMultiplier * (marineRatio > 0 ? 1.35 : 1);
  }

  return { attackerSoftMult, attackerHardMult, defenderDefenseMult };
}

export function computeDestroyerScreening(destroyers: number, battleships: number, carriers: number): number {
  const capitals = battleships + carriers;
  if (capitals <= 0) return 1;
  return Math.min(1, Math.max(0, destroyers / (capitals * 5)));
}

export function resolveNavalCombatExchange(
  attacker: NavalTaskForce,
  defender: NavalTaskForce
): {
  attackerDamage: number;
  defenderDamage: number;
  attackerScreening: number;
  defenderScreening: number;
} {
  const attackerScreening = computeDestroyerScreening(
    attacker.destroyers,
    attacker.battleships,
    attacker.carriers
  );
  const defenderScreening = computeDestroyerScreening(
    defender.destroyers,
    defender.battleships,
    defender.carriers
  );

  const attackerBattleshipHard = attacker.battleships * 28;
  const attackerBattleshipSoft = attacker.battleships * 18;
  const attackerCarrierAir =
    attacker.carriers > 0 ? attacker.embarkedFighters * 1.6 + attacker.embarkedDrones * 1.2 : 0;
  const attackerDestroyerFire = attacker.destroyers * 4.5;

  const defenderBattleshipHard = defender.battleships * 28;
  const defenderBattleshipSoft = defender.battleships * 18;
  const defenderCarrierAir =
    defender.carriers > 0 ? defender.embarkedFighters * 1.6 + defender.embarkedDrones * 1.2 : 0;
  const defenderDestroyerFire = defender.destroyers * 4.5;

  const hitChanceOnDefenderCapitals = 1 - defenderScreening;
  const hitChanceOnAttackerCapitals = 1 - attackerScreening;

  const damageToDefender =
    attackerBattleshipHard * hitChanceOnDefenderCapitals +
    attackerBattleshipSoft * (0.4 + 0.6 * hitChanceOnDefenderCapitals) +
    attackerCarrierAir * 0.9 +
    attackerDestroyerFire;

  const damageToAttacker =
    defenderBattleshipHard * hitChanceOnAttackerCapitals +
    defenderBattleshipSoft * (0.4 + 0.6 * hitChanceOnAttackerCapitals) +
    defenderCarrierAir * 0.9 +
    defenderDestroyerFire;

  return {
    attackerDamage: Math.round(damageToAttacker * 10) / 10,
    defenderDamage: Math.round(damageToDefender * 10) / 10,
    attackerScreening,
    defenderScreening,
  };
}

export function computeSupplyEncirclement(state: GameState): void {
  const capitalProvincesByCountry: Record<string, string[]> = {};
  for (const c of Object.values(state.countries)) {
    if (c.isEliminated) continue;
    const cap = state.provinces[c.capitalProvinceId];
    if (cap && (cap.controllerId === c.id || c.allies.includes(cap.controllerId))) {
      capitalProvincesByCountry[c.id] = [cap.id];
    } else {
      const fallback = Object.values(state.provinces).find(
        (p) => p.controllerId === c.id && p.isCapital
      );
      capitalProvincesByCountry[c.id] = fallback ? [fallback.id] : [];
    }
  }

  const reachableByCountry: Record<string, Set<string>> = {};

  for (const c of Object.values(state.countries)) {
    if (c.isEliminated) continue;
    const friendlyControllers = new Set<string>([c.id, ...c.allies, ...c.puppets]);
    if (c.puppetOf) friendlyControllers.add(c.puppetOf);

    const startSet: string[] = [];
    for (const fcId of friendlyControllers) {
      for (const capId of capitalProvincesByCountry[fcId] || []) {
        const capProv = state.provinces[capId];
        if (capProv && friendlyControllers.has(capProv.controllerId)) {
          startSet.push(capId);
        }
      }
    }

    const visited = new Set<string>(startSet);
    const queue = [...startSet];
    while (queue.length > 0) {
      const currId = queue.shift()!;
      const curr = state.provinces[currId];
      if (!curr) continue;
      for (const nid of curr.neighbors) {
        if (visited.has(nid)) continue;
        const np = state.provinces[nid];
        if (np && friendlyControllers.has(np.controllerId)) {
          visited.add(nid);
          queue.push(nid);
        }
      }
    }
    reachableByCountry[c.id] = visited;
  }

  for (const div of Object.values(state.divisions)) {
    const reach = reachableByCountry[div.countryId];
    div.isEncircled = !(reach && reach.has(div.provinceId));
  }
}

export function getVisibleProvinceIds(state: GameState, viewerCountryId: string): Set<string> {
  const viewer = state.countries[viewerCountryId];
  const visible = new Set<string>();
  if (!viewer) return visible;

  const friendly = new Set<string>([viewer.id, ...viewer.allies, ...viewer.puppets]);
  if (viewer.puppetOf) friendly.add(viewer.puppetOf);

  for (const prov of Object.values(state.provinces)) {
    if (friendly.has(prov.controllerId)) {
      visible.add(prov.id);
      for (const nid of prov.neighbors) {
        visible.add(nid);
      }
    }
  }
  return visible;
}

export function getVisibleNavies(state: GameState, viewerCountryId: string): NavalTaskForce[] {
  const viewer = state.countries[viewerCountryId];
  const friendly = new Set<string>([
    viewer ? viewer.id : '',
    ...(viewer?.allies || []),
    ...(viewer?.puppets || []),
  ]);
  const activeNavalZones = new Set<string>(Object.values(state.navalBattles).map((b) => b.seaZoneId));

  return Object.values(state.navies).filter((navy) => {
    if (friendly.has(navy.countryId)) return true;
    return activeNavalZones.has(navy.seaZoneId);
  });
}

export function computeFrontlineProvinces(
  state: GameState,
  countryId: string,
  targetCountryId: string
): string[] {
  const result: string[] = [];
  for (const prov of Object.values(state.provinces)) {
    if (prov.controllerId !== countryId) continue;
    const bordersTarget = prov.neighbors.some((nid) => {
      const n = state.provinces[nid];
      return n && n.controllerId === targetCountryId;
    });
    if (bordersTarget) result.push(prov.id);
  }
  return result;
}

export function refreshDynamicFrontlines(state: GameState): void {
  for (const gen of Object.values(state.generals)) {
    if (gen.frontlineTargetCountryId) {
      const target = state.countries[gen.frontlineTargetCountryId];
      if (!target || target.isEliminated) {
        gen.frontlineProvinces = [];
        gen.frontlineTargetCountryId = null;
        gen.offensiveActive = false;
      } else {
        gen.frontlineProvinces = computeFrontlineProvinces(
          state,
          gen.countryId,
          gen.frontlineTargetCountryId
        );
      }
    }
  }
}

export function checkCountryCapitulation(
  state: GameState,
  countryId: string
): {
  capitulated: boolean;
  occupiedRatio: number;
  occupiedVP: number;
  totalVP: number;
  mainOccupierId: string | null;
} {
  const ownedProvs = Object.values(state.provinces).filter((p) => p.ownerId === countryId);
  if (ownedProvs.length === 0) {
    return { capitulated: false, occupiedRatio: 0, occupiedVP: 0, totalVP: 0, mainOccupierId: null };
  }

  let totalVP = 0;
  let occupiedVP = 0;
  const vpByOccupier: Record<string, number> = {};

  for (const p of ownedProvs) {
    const vp = p.victoryPoints ?? (p.isCapital || p.terrain === 'City' ? 5 : p.city ? 2 : 0.5);
    totalVP += vp;
    if (p.controllerId !== countryId) {
      occupiedVP += vp;
      vpByOccupier[p.controllerId] = (vpByOccupier[p.controllerId] || 0) + vp;
    }
  }

  const occupiedRatio = totalVP > 0 ? occupiedVP / totalVP : 0;

  if (occupiedRatio < 0.8) {
    return {
      capitulated: false,
      occupiedRatio,
      occupiedVP,
      totalVP,
      mainOccupierId: null,
    };
  }

  let mainOccupierId: string | null = null;
  let best = -1;
  for (const [cid, vp] of Object.entries(vpByOccupier)) {
    if (vp > best) {
      best = vp;
      mainOccupierId = cid;
    }
  }

  return { capitulated: true, occupiedRatio, occupiedVP, totalVP, mainOccupierId };
}

export function returnControlledForeignProvinces(
  state: GameState,
  controllerCountryId: string
): number {
  let returned = 0;
  for (const p of Object.values(state.provinces)) {
    if (p.controllerId === controllerCountryId && p.ownerId !== controllerCountryId) {
      p.controllerId = p.ownerId;
      returned++;
    }
  }
  return returned;
}

export function cleanupCountryDiplomacyAndForces(state: GameState, countryId: string): void {
  for (const other of Object.values(state.countries)) {
    if (other.id === countryId) continue;
    other.atWarWith = other.atWarWith.filter((id) => id !== countryId);
    other.allies = other.allies.filter((id) => id !== countryId);
    other.puppets = other.puppets.filter((id) => id !== countryId);
    if (other.puppetOf === countryId) other.puppetOf = null;
  }
  const deadCountry = state.countries[countryId];
  if (deadCountry) {
    deadCountry.atWarWith = [];
    deadCountry.allies = [];
    deadCountry.puppets = [];
    deadCountry.factionId = null;
    deadCountry.puppetOf = null;
  }
  for (const [fid, fac] of Object.entries(state.factions)) {
    if (!fac.memberIds.includes(countryId)) continue;
    fac.memberIds = fac.memberIds.filter((id) => id !== countryId);
    if (fac.memberIds.length <= 1) {
      for (const remId of fac.memberIds) {
        if (state.countries[remId]) state.countries[remId].factionId = null;
      }
      delete state.factions[fid];
    } else if (fac.leaderId === countryId) {
      fac.leaderId = fac.memberIds[0];
    }
  }
  state.pendingWarGoals = state.pendingWarGoals.filter(
    (wg) => wg.attackerId !== countryId && wg.targetId !== countryId
  );
  for (const [bid, battle] of Object.entries(state.landBattles)) {
    if (battle.attackerCountryId === countryId || battle.defenderCountryId === countryId) {
      delete state.landBattles[bid];
    }
  }
  for (const [did, d] of Object.entries(state.divisions)) {
    if (d.countryId === countryId) delete state.divisions[did];
  }
  for (const [nid, n] of Object.entries(state.navies)) {
    if (n.countryId === countryId) delete state.navies[nid];
  }
  for (const [gid, g] of Object.entries(state.generals)) {
    if (g.countryId === countryId) delete state.generals[gid];
  }
}

export function applyPeaceDeal(
  state: GameState,
  winnerId: string,
  loserId: string,
  actions: PeaceDealAction[]
): void {
  const winner = state.countries[winnerId];
  const loser = state.countries[loserId];
  if (!winner || !loser) return;

  const actionMap = new Map<string, PeaceDealAction>();
  for (const a of actions) actionMap.set(a.stateId, a);

  // Return any foreign provinces controlled by the capitulating/losing country back to their legal owners
  returnControlledForeignProvinces(state, loserId);

  const loserStates = Object.values(state.states).filter((s) => s.ownerId === loserId);
  let puppetWholeLoser = false;

  for (const st of loserStates) {
    const act = actionMap.get(st.id)?.action || 'annex';
    if (act === 'annex') {
      st.ownerId = winnerId;
      if (!st.coreOwnerIds.includes(winnerId)) {
        st.compliance = 0;
        st.resistance = 35;
      } else {
        st.compliance = 100;
        st.resistance = 0;
      }
      for (const pid of st.provinceIds) {
        const p = state.provinces[pid];
        if (p) {
          p.ownerId = winnerId;
          p.controllerId = winnerId;
        }
      }
    } else if (act === 'puppet_state') {
      puppetWholeLoser = true;
      for (const pid of st.provinceIds) {
        const p = state.provinces[pid];
        if (p) {
          p.ownerId = loserId;
          p.controllerId = loserId;
        }
      }
    } else if (act === 'release') {
      const originalRegionId = st.regionId;
      const origCountry = state.countries[originalRegionId];
      if (origCountry && originalRegionId !== winnerId) {
        origCountry.isEliminated = false;
        origCountry.puppetOf = null;
        st.ownerId = originalRegionId;
        if (!st.coreOwnerIds.includes(originalRegionId)) {
          st.coreOwnerIds.push(originalRegionId);
        }
        st.compliance = 100;
        st.resistance = 0;
        for (const pid of st.provinceIds) {
          const p = state.provinces[pid];
          if (p) {
            p.ownerId = originalRegionId;
            p.controllerId = originalRegionId;
          }
        }
      }
    } else {
      for (const pid of st.provinceIds) {
        const p = state.provinces[pid];
        if (p) p.controllerId = p.ownerId;
      }
    }
  }

  winner.atWarWith = winner.atWarWith.filter((id) => id !== loserId);
  loser.atWarWith = loser.atWarWith.filter((id) => id !== winnerId);

  for (const [bid, battle] of Object.entries(state.landBattles)) {
    if (
      (battle.attackerCountryId === winnerId && battle.defenderCountryId === loserId) ||
      (battle.attackerCountryId === loserId && battle.defenderCountryId === winnerId)
    ) {
      delete state.landBattles[bid];
    }
  }

  const remainingLoserStates = Object.values(state.states).filter((s) => s.ownerId === loserId);
  if (remainingLoserStates.length === 0) {
    loser.isEliminated = true;
    cleanupCountryDiplomacyAndForces(state, loserId);
  } else if (puppetWholeLoser) {
    loser.puppetOf = winnerId;
    if (!winner.puppets.includes(loserId)) winner.puppets.push(loserId);
    if (!winner.allies.includes(loserId)) winner.allies.push(loserId);
    if (!loser.allies.includes(winnerId)) loser.allies.push(winnerId);
  }

  const loserCap = state.provinces[loser.capitalProvinceId];
  if (!loser.isEliminated && (!loserCap || loserCap.ownerId !== loserId)) {
    const newCap = Object.values(state.provinces).find((p) => p.ownerId === loserId);
    if (newCap) {
      loser.capitalProvinceId = newCap.id;
      newCap.isCapital = true;
      newCap.victoryPoints = 5;
    }
  }

  for (const div of Object.values(state.divisions)) {
    const p = state.provinces[div.provinceId];
    if (!p) continue;
    if (p.controllerId !== div.countryId && !state.countries[div.countryId]?.allies.includes(p.controllerId)) {
      const home = Object.values(state.provinces).find((hp) => hp.controllerId === div.countryId);
      if (home) {
        div.provinceId = home.id;
        div.targetProvinceId = null;
      }
    }
  }

  refreshDynamicFrontlines(state);
  computeSupplyEncirclement(state);
  syncConstructionCivs(state, winnerId);
  state.pendingPeaceDeal = null;
}

export function canFormNation(
  state: GameState,
  countryId: string,
  formable: FormableDefinition
): boolean {
  const country = state.countries[countryId];
  if (!country || country.isEliminated) return false;
  if (country.formedId === formable.id) return false;
  if (!formable.eligibleRegions.includes(country.originalRegionId)) return false;

  const ownedStates = new Set(
    Object.values(state.states)
      .filter((s) => s.ownerId === countryId)
      .map((s) => s.id)
  );
  return formable.requiredStateIds.every((sid) => ownedStates.has(sid));
}

export function enactFormable(
  state: GameState,
  countryId: string,
  formable: FormableDefinition
): boolean {
  if (!canFormNation(state, countryId, formable)) return false;
  const country = state.countries[countryId];
  country.name = formable.name;
  country.flagId = formable.flagId;
  country.color = formable.color;
  country.formedId = formable.id;
  country.manpower += 45000;

  // Formables upgrade required states to cores, removing resistance & compliance
  for (const sid of formable.requiredStateIds) {
    const st = state.states[sid];
    if (st && st.ownerId === countryId) {
      if (!st.coreOwnerIds.includes(countryId)) {
        st.coreOwnerIds.push(countryId);
      }
      st.resistance = 0;
      st.compliance = 100;
    }
  }

  syncConstructionCivs(state, countryId);
  return true;
}

export function computeCountryStrength(state: GameState, countryId: string): number {
  const c = state.countries[countryId];
  if (!c || c.isEliminated) return 0;
  const eff = getEffectiveCountryIndustry(state, countryId);
  const divCount = Object.values(state.divisions).filter((d) => d.countryId === countryId).length;
  return eff.civs + eff.mils + eff.docks + divCount * 2.5;
}

export function isBigCountry(state: GameState, countryId: string): boolean {
  const active = Object.values(state.countries).filter((c) => !c.isEliminated);
  if (active.length === 0) return false;
  const strengths = active.map((c) => computeCountryStrength(state, c.id));
  const avg = strengths.reduce((a, b) => a + b, 0) / active.length;
  return computeCountryStrength(state, countryId) >= avg * 1.04;
}

export function hasOverlappingFormableClaims(
  state: GameState,
  countryAId: string,
  countryBId: string
): boolean {
  const ca = state.countries[countryAId];
  const cb = state.countries[countryBId];
  if (!ca || !cb) return false;
  const regionalFormables = getFormables().filter((f) => !f.requiresAllStates);

  const aOwned = new Set(
    Object.values(state.states)
      .filter((s) => s.ownerId === countryAId)
      .map((s) => s.id)
  );
  const bOwned = new Set(
    Object.values(state.states)
      .filter((s) => s.ownerId === countryBId)
      .map((s) => s.id)
  );

  for (const f of regionalFormables) {
    const aEligible = f.eligibleRegions.includes(ca.originalRegionId);
    const bEligible = f.eligibleRegions.includes(cb.originalRegionId);
    if (aEligible && bEligible) return true;
    if (aEligible && f.requiredStateIds.some((sid) => bOwned.has(sid))) return true;
    if (bEligible && f.requiredStateIds.some((sid) => aOwned.has(sid))) return true;
  }
  return false;
}

function countriesBorderEachOther(state: GameState, aId: string, bId: string): boolean {
  for (const p of Object.values(state.provinces)) {
    if (p.controllerId !== aId) continue;
    if (p.neighbors.some((nid) => state.provinces[nid]?.controllerId === bId)) return true;
  }
  return false;
}

export function evaluateAllianceScore(
  state: GameState,
  aId: string,
  bId: string
): { willing: boolean; score: number; reason: string } {
  const a = state.countries[aId];
  const b = state.countries[bId];
  if (!a || !b || a.isEliminated || b.isEliminated || aId === bId) {
    return { willing: false, score: -999, reason: 'Invalid target' };
  }
  if (a.atWarWith.includes(bId)) {
    return { willing: false, score: -999, reason: 'Currently at war' };
  }
  if (a.allies.includes(bId)) {
    return { willing: true, score: 100, reason: 'Already allied' };
  }

  const aLeft = a.ideology === 'Far-Left' || a.ideology === 'Left';
  const aRight = a.ideology === 'Far-Right' || a.ideology === 'Right';
  const bLeft = b.ideology === 'Far-Left' || b.ideology === 'Left';
  const bRight = b.ideology === 'Far-Right' || b.ideology === 'Right';

  // Completely opposing ideologies (Left vs Right) NEVER ally; only Center can ally with both
  if ((aLeft && bRight) || (aRight && bLeft)) {
    return {
      willing: false,
      score: -999,
      reason: 'Opposing ideologies never ally (only Center bridges Left & Right)',
    };
  }

  const aBig = isBigCountry(state, aId);
  const bBig = isBigCountry(state, bId);

  // Two big countries NEVER consider an alliance if they have overlapping claims
  if (aBig && bBig && hasOverlappingFormableClaims(state, aId, bId)) {
    return {
      willing: false,
      score: -100,
      reason: 'Overlapping regional claims prevent a major-power alliance',
    };
  }

  let score = 0;

  // Check if a larger country is invading both weaker countries (or invading one and threatening the other)
  const commonEnemies = a.atWarWith.filter((eid) => b.atWarWith.includes(eid));
  const threateningCommonBigEnemy = commonEnemies.some(
    (eid) =>
      computeCountryStrength(state, eid) >
      Math.max(computeCountryStrength(state, aId), computeCountryStrength(state, bId)) * 1.15
  );

  // Also check if a big country is invading A while bordering B (mutual defense)
  const bigInvaderThreat =
    !aBig &&
    !bBig &&
    (threateningCommonBigEnemy ||
      a.atWarWith.some(
        (eid) =>
          isBigCountry(state, eid) &&
          (b.atWarWith.includes(eid) || countriesBorderEachOther(state, eid, bId))
      ) ||
      b.atWarWith.some(
        (eid) =>
          isBigCountry(state, eid) &&
          (a.atWarWith.includes(eid) || countriesBorderEachOther(state, eid, aId))
      ));

  if (bigInvaderThreat) {
    score += 85;
  } else if (commonEnemies.length > 0) {
    score += 45;
  }

  const hasIncomingThreat = state.pendingWarGoals.some(
    (wg) => wg.targetId === aId || wg.targetId === bId
  );

  // Two big countries without urgent mutual threat don't ally needlessly
  if (aBig && bBig && commonEnemies.length === 0) {
    return {
      willing: false,
      score: -40,
      reason: 'Major powers see no strategic need for an alliance',
    };
  }

  // Only form defensive pacts when facing an invader, active war, or justifying threat
  if (commonEnemies.length === 0 && !bigInvaderThreat && !hasIncomingThreat) {
    return {
      willing: false,
      score: -10,
      reason: 'No shared war or imminent threat requires an alliance',
    };
  }

  if (a.ideology === b.ideology) score += 20;
  else if (a.ideology === 'Center' || b.ideology === 'Center') score += 5;

  // Slight willingness boost if both are weak neighbors
  if (!aBig && !bBig && countriesBorderEachOther(state, aId, bId)) {
    score += 15;
  }

  return {
    willing: score >= 20,
    score,
    reason:
      score >= 20
        ? bigInvaderThreat
          ? 'Mutual defense against a stronger invader'
          : 'Shared strategic & ideological alignment'
        : 'Insufficient shared threat or strategic alignment',
  };
}

export function generateFactionName(state: GameState, leaderId: string): string {
  const leader = state.countries[leaderId];
  const capProv = leader ? state.provinces[leader.capitalProvinceId] : null;
  const cityName = capProv?.city?.name || capProv?.name || leader?.name || 'Italian';
  const suffixes = ['Pact', 'Front', 'Accord'] as const;
  const idx = (leaderId.length + state.day) % suffixes.length;
  return `${cityName} ${suffixes[idx]}`;
}

export function formOrJoinAlliance(state: GameState, aId: string, bId: string): Faction | null {
  const a = state.countries[aId];
  const b = state.countries[bId];
  if (!a || !b || a.isEliminated || b.isEliminated || aId === bId) return null;
  if (a.atWarWith.includes(bId)) return null;

  const evalRes = evaluateAllianceScore(state, aId, bId);
  if (!evalRes.willing && !a.allies.includes(bId)) return null;

  if (!a.allies.includes(bId)) a.allies.push(bId);
  if (!b.allies.includes(aId)) b.allies.push(aId);

  let faction: Faction | null = null;
  if (a.factionId && state.factions[a.factionId]) {
    faction = state.factions[a.factionId];
    if (!faction.memberIds.includes(bId)) faction.memberIds.push(bId);
    b.factionId = faction.id;
  } else if (b.factionId && state.factions[b.factionId]) {
    faction = state.factions[b.factionId];
    if (!faction.memberIds.includes(aId)) faction.memberIds.push(aId);
    a.factionId = faction.id;
  } else {
    const strA = computeCountryStrength(state, aId);
    const strB = computeCountryStrength(state, bId);
    const leaderId = strA >= strB ? aId : bId;
    const leader = state.countries[leaderId];
    const fid = `fac_${leaderId}_${state.day}_${Object.keys(state.factions).length + 1}`;
    faction = {
      id: fid,
      name: generateFactionName(state, leaderId),
      leaderId,
      memberIds: [aId, bId],
      color: leader?.color || '#38bdf8',
    };
    state.factions[fid] = faction;
    a.factionId = fid;
    b.factionId = fid;
  }

  // Transitive ally links inside faction
  for (const mid of faction.memberIds) {
    const m = state.countries[mid];
    if (!m) continue;
    m.factionId = faction.id;
    for (const otherId of faction.memberIds) {
      if (otherId !== mid && !m.allies.includes(otherId)) {
        m.allies.push(otherId);
      }
    }
  }

  state.notifications.unshift({
    id: `ally_${state.day}_${aId}_${bId}`,
    day: state.day,
    durationDays: DISPATCH_DURATION_DAYS,
    text: `${a.name} allied with ${b.name} (${faction.name})`,
    tone: 'ally',
    actorFlagId: a.flagId,
    actorName: a.name,
    actionText: 'Allied with',
    targetFlagId: b.flagId,
    targetName: b.name,
  });
  state.notifications = state.notifications.slice(0, 14);
  computeSupplyEncirclement(state);
  return faction;
}

export function leaveAllianceOrFaction(state: GameState, countryId: string): boolean {
  const c = state.countries[countryId];
  if (!c || c.isEliminated || c.puppetOf) return false;
  if (c.atWarWith.length > 0) return false;
  if (!c.factionId && c.allies.filter((aid) => !c.puppets.includes(aid)).length === 0) {
    return false;
  }

  const oldFaction = c.factionId ? state.factions[c.factionId] : null;
  const keepPuppets = new Set(c.puppets);

  for (const aid of [...c.allies]) {
    if (keepPuppets.has(aid)) continue;
    const other = state.countries[aid];
    if (other) {
      other.allies = other.allies.filter((id) => id !== countryId);
    }
  }
  c.allies = c.allies.filter((aid) => keepPuppets.has(aid));
  c.factionId = null;

  if (oldFaction) {
    oldFaction.memberIds = oldFaction.memberIds.filter((id) => id !== countryId);
    if (oldFaction.memberIds.length <= 1) {
      for (const remId of oldFaction.memberIds) {
        const rem = state.countries[remId];
        if (rem) {
          rem.factionId = null;
        }
      }
      delete state.factions[oldFaction.id];
    } else if (oldFaction.leaderId === countryId) {
      oldFaction.leaderId = oldFaction.memberIds[0];
    }
  }

  state.notifications.unshift({
    id: `leave_${state.day}_${countryId}`,
    day: state.day,
    durationDays: DISPATCH_DURATION_DAYS,
    text: `${c.name} left ${oldFaction ? oldFaction.name : 'its alliance'}`,
    tone: 'info',
    actorFlagId: c.flagId,
    actorName: c.name,
    actionText: oldFaction ? `Left ${oldFaction.name}` : 'Left alliance',
  });
  state.notifications = state.notifications.slice(0, 14);
  computeSupplyEncirclement(state);
  return true;
}

export function startWarJustification(
  state: GameState,
  attackerId: string,
  targetId: string
): PendingWarGoal | null {
  if (attackerId === targetId) return null;
  const a = state.countries[attackerId];
  const d = state.countries[targetId];
  if (!a || !d || a.isEliminated || d.isEliminated) return null;
  if (a.atWarWith.includes(targetId) || a.allies.includes(targetId)) return null;

  const existing = state.pendingWarGoals.find(
    (wg) => wg.attackerId === attackerId && wg.targetId === targetId
  );
  if (existing) return existing;

  const wg: PendingWarGoal = {
    id: `wg_${attackerId}_${targetId}_${state.day}`,
    attackerId,
    targetId,
    daysRemaining: WAR_JUSTIFICATION_DAYS,
    totalDays: WAR_JUSTIFICATION_DAYS,
  };
  state.pendingWarGoals.push(wg);

  state.notifications.unshift({
    id: `justify_${state.day}_${attackerId}_${targetId}`,
    day: state.day,
    durationDays: DISPATCH_DURATION_DAYS,
    text: `${a.name} is justifying war against ${d.name} (${WAR_JUSTIFICATION_DAYS}d)`,
    tone: 'war',
    actorFlagId: a.flagId,
    actorName: a.name,
    actionText: `Preparing war (${WAR_JUSTIFICATION_DAYS}d) on`,
    targetFlagId: d.flagId,
    targetName: d.name,
  });
  state.notifications = state.notifications.slice(0, 14);
  return wg;
}

export function declareWar(state: GameState, attackerId: string, defenderId: string): void {
  if (attackerId === defenderId) return;
  const a = state.countries[attackerId];
  const d = state.countries[defenderId];
  if (!a || !d || a.isEliminated || d.isEliminated) return;
  if (a.atWarWith.includes(defenderId)) return;

  state.pendingWarGoals = state.pendingWarGoals.filter(
    (wg) => !(wg.attackerId === attackerId && wg.targetId === defenderId)
  );

  a.atWarWith.push(defenderId);
  d.atWarWith.push(attackerId);

  // Pull in puppets & allies
  for (const pid of [...a.puppets, ...a.allies]) {
    const partner = state.countries[pid];
    if (partner && !partner.isEliminated && pid !== defenderId && !partner.atWarWith.includes(defenderId)) {
      partner.atWarWith.push(defenderId);
      if (!d.atWarWith.includes(pid)) d.atWarWith.push(pid);
    }
  }
  for (const pid of [...d.puppets, ...d.allies]) {
    const partner = state.countries[pid];
    if (partner && !partner.isEliminated && pid !== attackerId && !partner.atWarWith.includes(attackerId)) {
      partner.atWarWith.push(attackerId);
      if (!a.atWarWith.includes(pid)) a.atWarWith.push(pid);
    }
  }

  state.notifications.unshift({
    id: `war_${state.day}_${attackerId}_${defenderId}`,
    day: state.day,
    durationDays: DISPATCH_DURATION_DAYS,
    text: `${a.name} declared war on ${d.name}!`,
    tone: 'war',
    actorFlagId: a.flagId,
    actorName: a.name,
    actionText: 'Declared war on',
    targetFlagId: d.flagId,
    targetName: d.name,
  });
  state.notifications = state.notifications.slice(0, 14);
}

export interface PlayerAlerts {
  notTraining: boolean;
  lowManpower: boolean;
  lowSupply: boolean;
  encircledCount: number;
  unusedCivs: number;
  unusedMils: number;
  unusedDocks: number;
  atWar: boolean;
  incomingWarGoals: PendingWarGoal[];
  outgoingWarGoals: PendingWarGoal[];
}

export function getPlayerAlerts(state: GameState): PlayerAlerts {
  const player = state.countries[state.playerCountryId];
  if (!player) {
    return {
      notTraining: false,
      lowManpower: false,
      lowSupply: false,
      encircledCount: 0,
      unusedCivs: 0,
      unusedMils: 0,
      unusedDocks: 0,
      atWar: false,
      incomingWarGoals: [],
      outgoingWarGoals: [],
    };
  }

  const eff = getEffectiveCountryIndustry(state, player.id);
  const usedCivs = player.constructionQueue.reduce((acc, item) => acc + item.civsAssigned, 0);
  const usedMils = player.productionQueue
    .filter((o) => o.kind === 'equipment')
    .reduce((acc, o) => acc + o.factoriesAssigned, 0);
  const usedDocks = player.productionQueue
    .filter((o) => o.kind === 'ship')
    .reduce((acc, o) => acc + o.factoriesAssigned, 0);

  const encircledCount = Object.values(state.divisions).filter(
    (d) => d.countryId === player.id && d.isEncircled
  ).length;

  return {
    notTraining: player.trainingQueue.length === 0,
    lowManpower: player.manpower < 6000,
    lowSupply: player.equipment.logisticEquipment < 35,
    encircledCount,
    unusedCivs: Math.max(0, eff.civs - usedCivs),
    unusedMils: Math.max(0, eff.mils - usedMils),
    unusedDocks: Math.max(0, eff.docks - usedDocks),
    atWar: player.atWarWith.length > 0,
    incomingWarGoals: state.pendingWarGoals.filter((wg) => wg.targetId === player.id),
    outgoingWarGoals: state.pendingWarGoals.filter((wg) => wg.attackerId === player.id),
  };
}

export interface WarParticipantSummary {
  countryId: string;
  name: string;
  flagId: string;
  occupiedVP: number;
  totalVP: number;
  capitulationPct: number;
}

export interface WarSideFactionGroup {
  factionName: string;
  members: WarParticipantSummary[];
  totalOccupiedVP: number;
  totalVP: number;
  combinedCapitulationPct: number;
}

export function getWarOverviewSummary(
  state: GameState,
  countryId: string
): {
  friendlyGroups: WarSideFactionGroup[];
  enemyGroups: WarSideFactionGroup[];
} {
  const player = state.countries[countryId];
  if (!player) return { friendlyGroups: [], enemyGroups: [] };

  const friendlyIds = Array.from(
    new Set([player.id, ...player.allies, ...player.puppets].filter((id) => !state.countries[id]?.isEliminated))
  );
  const enemyIds = Array.from(
    new Set(player.atWarWith.filter((id) => state.countries[id] && !state.countries[id].isEliminated))
  );

  const buildGroups = (ids: string[]): WarSideFactionGroup[] => {
    const byFaction = new Map<string, { name: string; memberIds: string[] }>();

    for (const id of ids) {
      const c = state.countries[id];
      if (!c) continue;
      const fac = c.factionId ? state.factions[c.factionId] : null;
      const groupKey = fac ? fac.id : 'no_faction';
      const label = fac ? fac.name : 'No Faction';
      if (!byFaction.has(groupKey)) {
        byFaction.set(groupKey, { name: label, memberIds: [] });
      }
      byFaction.get(groupKey)!.memberIds.push(id);
    }

    return Array.from(byFaction.values()).map((grp) => {
      const members = grp.memberIds.map((mid) => {
        const mc = state.countries[mid];
        const cap = checkCountryCapitulation(state, mid);
        return {
          countryId: mid,
          name: mc.name,
          flagId: mc.flagId,
          occupiedVP: Math.round(cap.occupiedVP * 10) / 10,
          totalVP: Math.round(cap.totalVP * 10) / 10,
          capitulationPct: Math.min(100, Math.round(cap.occupiedRatio * 100)),
        };
      });
      const totalOccupiedVP = members.reduce((a, m) => a + m.occupiedVP, 0);
      const totalVP = members.reduce((a, m) => a + m.totalVP, 0);
      return {
        factionName: grp.name,
        members,
        totalOccupiedVP: Math.round(totalOccupiedVP * 10) / 10,
        totalVP: Math.round(totalVP * 10) / 10,
        combinedCapitulationPct: totalVP > 0 ? Math.min(100, Math.round((totalOccupiedVP / totalVP) * 100)) : 0,
      };
    });
  };

  return {
    friendlyGroups: buildGroups(friendlyIds),
    enemyGroups: buildGroups(enemyIds),
  };
}

export function calculateRankings(state: GameState): CountryRankingEntry[] {
  const entries: CountryRankingEntry[] = [];
  for (const c of Object.values(state.countries)) {
    const ownedStates = Object.values(state.states).filter((s) => s.ownerId === c.id);
    const totalGdp = ownedStates.reduce((sum, s) => sum + s.gdpBillions, 0);
    const divs = Object.values(state.divisions).filter((d) => d.countryId === c.id);
    const navies = Object.values(state.navies).filter((n) => n.countryId === c.id);
    const milPower =
      divs.reduce((sum, d) => sum + d.softAttack + d.hardAttack + d.defense * 0.5 + d.strength * 0.3, 0) +
      navies.reduce((sum, n) => sum + n.carriers * 80 + n.battleships * 55 + n.destroyers * 15, 0);
    const formableBonus = c.formedId === 'italy' ? 5000 : c.formedId ? 1200 : 0;
    const score = Math.round(
      ownedStates.length * 220 + totalGdp * 4 + milPower * 1.5 + c.puppets.length * 300 + formableBonus
    );

    entries.push({
      countryId: c.id,
      name: c.name,
      flagId: c.flagId,
      color: c.color,
      ideology: c.ideology,
      statesOwned: ownedStates.length,
      totalGdp: Math.round(totalGdp * 10) / 10,
      militaryPower: Math.round(milPower),
      puppetsCount: c.puppets.length,
      score,
      isPlayer: c.id === state.playerCountryId,
    });
  }

  entries.sort((a, b) => b.score - a.score);
  return entries;
}

export function formatGameDate(day: number): string {
  const start = new Date(Date.UTC(2026, 0, 1));
  start.setUTCDate(start.getUTCDate() + day);
  const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  return `${start.getUTCDate()} ${months[start.getUTCMonth()]} ${start.getUTCFullYear()}`;
}

export function createDefaultTemplates(regionId: string): DivisionTemplate[] {
  const infUnits: UnitComposition = { Infantry: 3, MBT: 0, Motorized: 0, Marine: 0, Mountaineer: 0 };
  const armUnits: UnitComposition = { Infantry: 1, MBT: 2, Motorized: 1, Marine: 0, Mountaineer: 0 };
  const motUnits: UnitComposition = { Infantry: 1, MBT: 0, Motorized: 2, Marine: 0, Mountaineer: 0 };
  const mtnUnits: UnitComposition = { Infantry: 1, MBT: 0, Motorized: 0, Marine: 0, Mountaineer: 2 };
  return [
    {
      id: `tpl_inf_${regionId}`,
      name: 'Divisione Fanteria',
      units: infUnits,
      gridSlots: unitsToGridSlots(infUnits),
    },
    {
      id: `tpl_arm_${regionId}`,
      name: 'Divisione Corazzata',
      units: armUnits,
      gridSlots: unitsToGridSlots(armUnits),
    },
    {
      id: `tpl_mot_${regionId}`,
      name: 'Brigata Motorizzata',
      units: motUnits,
      gridSlots: unitsToGridSlots(motUnits),
    },
    {
      id: `tpl_mtn_${regionId}`,
      name: 'Brigata Alpina',
      units: mtnUnits,
      gridSlots: unitsToGridSlots(mtnUnits),
    },
  ];
}

const IDEOLOGY_POOL: Ideology[] = ['Far-Left', 'Left', 'Center', 'Right', 'Far-Right'];

export function createInitialGameState(
  playerRegionId = 'lombardy',
  mapSeed?: number
): GameState {
  const effectiveMapSeed =
    mapSeed ?? Math.floor(Math.random() * 1_000_000_000) + 1;
  const map = buildItalyMap(effectiveMapSeed);
  const states: GameState['states'] = {};
  for (const [sid, st] of Object.entries(map.states)) {
    states[sid] = {
      ...st,
      coreOwnerIds: [...st.coreOwnerIds],
      provinceIds: [...st.provinceIds],
    };
  }
  const provinces: GameState['provinces'] = {};
  for (const [pid, p] of Object.entries(map.provinces)) {
    provinces[pid] = {
      ...p,
      city: p.city ? { ...p.city } : undefined,
    };
  }
  const seaZones: GameState['seaZones'] = {};
  for (const [zid, sz] of Object.entries(map.seaZones)) {
    seaZones[zid] = { ...sz };
  }

  const countries: Record<string, Country> = {};
  const divisions: Record<string, Division> = {};
  const generals: Record<string, General> = {};
  const navies: Record<string, NavalTaskForce> = {};

  const generalNames = [
    'Gen. Garibaldi',
    'Gen. Cavour',
    'Gen. Diaz',
    'Gen. Cadorna',
    'Gen. Messe',
    'Gen. Badoglio',
    'Gen. Visconti',
    'Gen. Orsini',
  ];

  for (let idx = 0; idx < REGION_SEEDS.length; idx++) {
    const r = REGION_SEEDS[idx];
    const regProvs = Object.values(provinces).filter((p) => p.regionId === r.id);
    const capProv = regProvs.find((p) => p.isCapital) || regProvs[0];
    const regStates = Object.values(states).filter((s) => s.regionId === r.id);
    const totalPop = regStates.reduce((acc, s) => acc + s.population, 0);
    const nii = calculateNationalIndustryIndex(r.gdpBillions, map.highestRegionGdp);
    const ideology = IDEOLOGY_POOL[Math.floor(Math.random() * IDEOLOGY_POOL.length)];
    const ideoMods = getIdeologyModifiers(ideology);

    const baseEquip: Record<EquipmentType, number> = {
      infantryEquipment: Math.round(700 + nii * 1100),
      mainBattleTanks: Math.round(50 + nii * 140),
      fighterAircraft: Math.round(14 + nii * 40),
      drones: Math.round(35 + nii * 80),
      motorizedVehicle: Math.round(90 + nii * 190),
      logisticEquipment: Math.round(160 + nii * 240),
    };

    const totalMils = regStates.reduce((a, s) => a + s.mils, 0);
    const totalDocks = regStates.reduce((a, s) => a + s.docks, 0);

    const infF = Math.max(1, Math.floor(totalMils * 0.4));
    const logF = Math.max(1, Math.floor(totalMils * 0.25));
    const mbtF = Math.max(0, Math.floor(totalMils * 0.2));
    const motF = Math.max(0, totalMils - infF - logF - mbtF);

    const prodQueue: Country['productionQueue'] = [
      {
        id: `prod_inf_${r.id}`,
        kind: 'equipment',
        itemType: 'infantryEquipment',
        factoriesAssigned: infF,
        progress: 0,
      },
      {
        id: `prod_log_${r.id}`,
        kind: 'equipment',
        itemType: 'logisticEquipment',
        factoriesAssigned: logF,
        progress: 0,
      },
      {
        id: `prod_mbt_${r.id}`,
        kind: 'equipment',
        itemType: 'mainBattleTanks',
        factoriesAssigned: mbtF,
        progress: 0,
      },
      {
        id: `prod_mot_${r.id}`,
        kind: 'equipment',
        itemType: 'motorizedVehicle',
        factoriesAssigned: motF,
        progress: 0,
      },
    ];
    if (totalDocks > 0) {
      prodQueue.push({
        id: `prod_dd_${r.id}`,
        kind: 'ship',
        itemType: 'destroyer',
        factoriesAssigned: totalDocks,
        progress: 0,
      });
    }

    countries[r.id] = {
      id: r.id,
      tag: r.tag,
      name: r.name,
      originalRegionId: r.id,
      color: r.color,
      flagId: r.flagId,
      ideology,
      capitalProvinceId: capProv.id,
      manpower: Math.round(totalPop * 0.028 * ideoMods.manpowerMult),
      nationalIndustryIndex: nii,
      equipment: baseEquip,
      constructionQueue: [],
      productionQueue: prodQueue,
      templates: createDefaultTemplates(r.id),
      trainingQueue: [],
      atWarWith: [],
      allies: [],
      factionId: null,
      puppetOf: null,
      puppets: [],
      formedId: null,
      isEliminated: false,
      aiDecisionCooldown: 12 + (idx % 10) * 3,
    };

    const genId = `gen_${r.id}_1`;
    generals[genId] = {
      id: genId,
      name: `${generalNames[idx % generalNames.length]} (${r.name.slice(0, 3).toUpperCase()})`,
      countryId: r.id,
      attackBonus: 0.08,
      defenseBonus: 0.08,
      color: r.color,
      frontlineColor: FRONTLINE_COLORS[idx % FRONTLINE_COLORS.length],
      frontlineTargetCountryId: null,
      frontlineProvinces: [],
      offensiveTargetProvinces: [],
      offensiveActive: false,
      backlineProvinces: [],
    };

    const divCount = Math.max(3, Math.min(7, Math.round(3 + nii * 4)));
    for (let d = 0; d < divCount; d++) {
      const prov = regProvs[d % regProvs.length];
      let units: UnitComposition = { Infantry: 3, MBT: 0, Motorized: 0, Marine: 0, Mountaineer: 0 };
      let label = `${d + 1}a Divisione Fanteria`;
      if (d === 1 && nii >= 0.25) {
        units = { Infantry: 1, MBT: 2, Motorized: 1, Marine: 0, Mountaineer: 0 };
        label = `${d + 1}a Divisione Corazzata`;
      } else if (d === 2 && prov.terrain === 'Mountains') {
        units = { Infantry: 1, MBT: 0, Motorized: 0, Marine: 0, Mountaineer: 2 };
        label = `${d + 1}a Brigata Alpina`;
      } else if (d === 3 && prov.isCoastal) {
        units = { Infantry: 1, MBT: 0, Motorized: 0, Marine: 2, Mountaineer: 0 };
        label = `${d + 1}a Reggimento San Marco`;
      } else if (d % 3 === 2) {
        units = { Infantry: 1, MBT: 0, Motorized: 2, Marine: 0, Mountaineer: 0 };
        label = `${d + 1}a Divisione Motorizzata`;
      }

      const stats = computeDivisionStats(units);
      const divId = `div_${r.id}_${d + 1}`;
      divisions[divId] = {
        id: divId,
        name: label,
        countryId: r.id,
        provinceId: prov.id,
        targetProvinceId: null,
        moveProgress: 0,
        units,
        organization: stats.maxOrganization,
        maxOrganization: stats.maxOrganization,
        strength: 100,
        softAttack: stats.softAttack,
        hardAttack: stats.hardAttack,
        defense: stats.defense,
        manpower: stats.manpower,
        majorityUnit: stats.majorityUnit,
        generalId: genId,
        isEncircled: false,
      };
    }

    const coastalProv = regProvs.find((p) => p.isCoastal && p.seaZoneId);
    if (coastalProv && coastalProv.seaZoneId) {
      const destroyers = Math.max(2, Math.round(2 + totalDocks * 0.8));
      const battleships = totalDocks >= 3 ? 1 : 0;
      const carriers = totalDocks >= 6 ? 1 : 0;
      const maxHp = destroyers * 25 + battleships * 110 + carriers * 130;
      navies[`nav_${r.id}_1`] = {
        id: `nav_${r.id}_1`,
        name: `${r.name} Fleet`,
        countryId: r.id,
        seaZoneId: coastalProv.seaZoneId,
        targetSeaZoneId: null,
        moveProgress: 0,
        carriers,
        battleships,
        destroyers,
        embarkedFighters: carriers > 0 ? 12 : 0,
        embarkedDrones: carriers > 0 ? 18 : 0,
        hp: maxHp,
        maxHp,
      };
    }
  }

  const state: GameState = {
    phase: 'title',
    playerCountryId: playerRegionId,
    day: 0,
    speed: 1,
    mapMode: 'political',
    countries,
    states,
    provinces,
    seaZones,
    divisions,
    generals,
    navies,
    factions: {},
    pendingWarGoals: [],
    landBattles: {},
    navalBattles: {},
    selectedProvinceId: countries[playerRegionId]?.capitalProvinceId || null,
    selectedDivisionIds: [],
    selectedGeneralId: `gen_${playerRegionId}_1`,
    pendingPeaceDeal: null,
    rankings: null,
    notifications: [
      {
        id: 'init_1',
        day: 0,
        durationDays: DISPATCH_DURATION_DAYS,
        text: 'Italian Regional Confederation fractured on Jan 1, 2026. Mobilize your forces.',
        tone: 'info',
      },
    ],
  };

  computeSupplyEncirclement(state);
  return state;
}

export function triggerStateRebellion(state: GameState, st: State): string | null {
  const oldOwnerId = st.ownerId;
  const oldOwner = state.countries[oldOwnerId];
  if (!oldOwner || isCoreState(st, oldOwnerId)) return null;

  const orig = state.countries[st.regionId];
  let rebel: Country;

  if (orig && orig.isEliminated && st.regionId !== oldOwnerId) {
    rebel = orig;
    rebel.isEliminated = false;
    rebel.puppetOf = null;
    rebel.atWarWith = [];
    rebel.allies = [];
    rebel.factionId = null;
    rebel.manpower = Math.max(25000, Math.round(st.population * 0.02));
  } else {
    const usedTags = new Set(Object.values(state.countries).map((c) => c.tag.toUpperCase()));
    const cleanAlpha = st.name.replace(/[^a-zA-Z]/g, '').toUpperCase();
    let rebelTag = (cleanAlpha.slice(0, 3) || 'REB').padEnd(3, 'X');
    if (usedTags.has(rebelTag)) {
      const letters = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
      for (const ch of letters) {
        const cand = `${rebelTag.slice(0, 2)}${ch}`;
        if (!usedTags.has(cand)) {
          rebelTag = cand;
          break;
        }
      }
    }
    const rid = `reb_${st.id}_${state.day}`;
    const rebelColors = ['#f43f5e', '#14b8a6', '#f59e0b', '#a855f7', '#06b6d4', '#84cc16'];
    rebel = {
      id: rid,
      tag: rebelTag,
      name: `${st.name} Republic`,
      originalRegionId: st.regionId,
      color: rebelColors[st.id.length % rebelColors.length],
      flagId: st.regionId,
      ideology: 'Center',
      capitalProvinceId: st.capitalProvinceId,
      manpower: Math.max(25000, Math.round(st.population * 0.02)),
      nationalIndustryIndex: 0.25,
      equipment: {
        infantryEquipment: 900,
        mainBattleTanks: 20,
        fighterAircraft: 4,
        drones: 10,
        motorizedVehicle: 40,
        logisticEquipment: 150,
      },
      constructionQueue: [],
      productionQueue: [
        {
          id: `prod_inf_${rid}`,
          kind: 'equipment',
          itemType: 'infantryEquipment',
          factoriesAssigned: Math.max(1, st.mils),
          progress: 0,
        },
      ],
      templates: createDefaultTemplates(rid),
      trainingQueue: [],
      atWarWith: [],
      allies: [],
      factionId: null,
      puppetOf: null,
      puppets: [],
      formedId: null,
      isEliminated: false,
      aiDecisionCooldown: 5,
    };
    state.countries[rid] = rebel;
  }

  st.ownerId = rebel.id;
  if (!st.coreOwnerIds.includes(rebel.id)) {
    st.coreOwnerIds.push(rebel.id);
  }
  st.resistance = 0;
  st.compliance = 100;

  for (const pid of st.provinceIds) {
    const p = state.provinces[pid];
    if (p) {
      p.ownerId = rebel.id;
      p.controllerId = rebel.id;
    }
  }
  rebel.capitalProvinceId = st.capitalProvinceId;

  let gen = Object.values(state.generals).find((g) => g.countryId === rebel.id);
  if (!gen) {
    const gid = `gen_${rebel.id}_1`;
    gen = {
      id: gid,
      name: `Gen. Ribelle (${st.name.slice(0, 3).toUpperCase()})`,
      countryId: rebel.id,
      attackBonus: 0.1,
      defenseBonus: 0.1,
      color: rebel.color,
      frontlineColor: pickRandomFrontlineColor(),
      frontlineTargetCountryId: oldOwnerId,
      frontlineProvinces: [],
      offensiveTargetProvinces: [],
      offensiveActive: true,
      backlineProvinces: [],
    };
    state.generals[gid] = gen;
  }

  const rebUnits: UnitComposition = { Infantry: 3, MBT: 0, Motorized: 0, Marine: 0, Mountaineer: 0 };
  const rebStats = computeDivisionStats(rebUnits);
  for (let i = 0; i < 3; i++) {
    const spawnPid = st.provinceIds[i % st.provinceIds.length];
    const did = `div_${rebel.id}_${state.day}_${i + 1}`;
    state.divisions[did] = {
      id: did,
      name: `${i + 1}a Brigata Insurrezionale`,
      countryId: rebel.id,
      provinceId: spawnPid,
      targetProvinceId: null,
      moveProgress: 0,
      units: { ...rebUnits },
      organization: rebStats.maxOrganization,
      maxOrganization: rebStats.maxOrganization,
      strength: 100,
      softAttack: rebStats.softAttack,
      hardAttack: rebStats.hardAttack,
      defense: rebStats.defense,
      manpower: rebStats.manpower,
      majorityUnit: rebStats.majorityUnit,
      generalId: gen.id,
      isEncircled: false,
    };
  }

  declareWar(state, rebel.id, oldOwnerId);
  gen.frontlineTargetCountryId = oldOwnerId;
  gen.frontlineProvinces = computeFrontlineProvinces(state, rebel.id, oldOwnerId);
  gen.offensiveActive = true;
  refreshDynamicFrontlines(state);
  computeSupplyEncirclement(state);
  syncConstructionCivs(state, oldOwnerId);
  syncConstructionCivs(state, rebel.id);

  return rebel.id;
}

export function stepSimulationDay(state: GameState): void {
  if (state.phase !== 'playing' || state.pendingPeaceDeal) return;

  state.day += 1;

  // Prune expired dispatches
  state.notifications = state.notifications.filter(
    (n) => state.day < n.day + (n.durationDays || DISPATCH_DURATION_DAYS)
  );

  // Tick 180-day war justifications
  if (state.pendingWarGoals.length > 0) {
    const remainingGoals: PendingWarGoal[] = [];
    for (const wg of state.pendingWarGoals) {
      const att = state.countries[wg.attackerId];
      const def = state.countries[wg.targetId];
      if (
        !att ||
        !def ||
        att.isEliminated ||
        def.isEliminated ||
        att.atWarWith.includes(wg.targetId) ||
        att.allies.includes(wg.targetId)
      ) {
        continue;
      }
      wg.daysRemaining -= 1;
      if (wg.daysRemaining <= 0) {
        declareWar(state, wg.attackerId, wg.targetId);
        const gen = Object.values(state.generals).find((g) => g.countryId === wg.attackerId);
        if (gen && wg.attackerId !== state.playerCountryId) {
          gen.frontlineTargetCountryId = wg.targetId;
          gen.frontlineProvinces = computeFrontlineProvinces(state, wg.attackerId, wg.targetId);
          gen.offensiveActive = true;
        }
      } else {
        remainingGoals.push(wg);
      }
    }
    state.pendingWarGoals = remainingGoals;
  }

  // 1. Economy, Core/Non-Core Compliance, Resistance, Training, Construction & Production
  const rebelStates: State[] = [];
  for (const country of Object.values(state.countries)) {
    if (country.isEliminated) continue;
    const mods = getIdeologyModifiers(country.ideology);
    const ownedStates = Object.values(state.states).filter((s) => s.ownerId === country.id);

    // Non-core resistance & compliance updates
    for (const st of ownedStates) {
      if (isCoreState(st, country.id)) {
        st.resistance = 0;
        st.compliance = 100;
      } else {
        const garrisonCost = Math.max(1, st.resistance * 0.32);
        if (country.equipment.infantryEquipment >= garrisonCost) {
          country.equipment.infantryEquipment -= garrisonCost;
          st.resistance = Math.max(5, Math.round((st.resistance - 0.6) * 10) / 10);
          st.compliance = Math.min(100, Math.round((st.compliance + 0.65) * 10) / 10);
        } else {
          st.resistance = Math.min(100, Math.round((st.resistance + 1.0) * 10) / 10);
          st.compliance = Math.max(0, Math.round((st.compliance - 0.3) * 10) / 10);
        }
        if (st.resistance >= 80) {
          rebelStates.push(st);
        }
      }
    }

    const eff = getEffectiveCountryIndustry(state, country.id);
    const totalCivs = eff.civs;
    const totalMils = eff.mils;
    const totalDocks = eff.docks;
    const avgInfra =
      ownedStates.length > 0
        ? ownedStates.reduce((a, s) => a + s.infrastructure, 0) / ownedStates.length
        : 1;
    const resourceMult = getInfrastructureResourceMult(avgInfra);
    const gdpMult = getCountryGdpOutputMult(state, country.id);

    // Daily passive manpower growth (scaled by core status, ideology, and GDP wealth)
    country.manpower += Math.round(
      eff.effectivePopulation * 0.00003 * mods.manpowerMult * (1 + (gdpMult - 1) * 0.4)
    );

    // Division training queue progression (spawned player divisions start unassigned)
    if (country.trainingQueue.length > 0) {
      const completedTraining: string[] = [];
      for (const order of country.trainingQueue) {
        order.daysRemaining -= 1;
        if (order.daysRemaining <= 0) {
          completedTraining.push(order.id);
          const stats = computeDivisionStats(order.units);
          const targetProv =
            state.provinces[order.targetProvinceId]?.controllerId === country.id
              ? state.provinces[order.targetProvinceId]
              : state.provinces[country.capitalProvinceId] ||
                Object.values(state.provinces).find((p) => p.controllerId === country.id);

          if (targetProv) {
            const gen =
              Object.values(state.generals).find((g) => g.countryId === country.id) || null;
            const did = `div_${country.id}_${state.day}_${Math.random().toString(36).slice(2, 6)}`;
            state.divisions[did] = {
              id: did,
              name: order.name,
              countryId: country.id,
              provinceId: targetProv.id,
              targetProvinceId: null,
              moveProgress: 0,
              units: { ...order.units },
              organization: stats.maxOrganization,
              maxOrganization: stats.maxOrganization,
              strength: 100,
              softAttack: stats.softAttack,
              hardAttack: stats.hardAttack,
              defense: stats.defense,
              manpower: stats.manpower,
              majorityUnit: stats.majorityUnit,
              generalId: country.id === state.playerCountryId ? null : gen?.id || null,
              isEncircled: false,
            };
          }
        }
      }
      if (completedTraining.length > 0) {
        country.trainingQueue = country.trainingQueue.filter(
          (t) => !completedTraining.includes(t.id)
        );
      }
    }

    // Construction queue: max 20 civilian factories assigned to a single building
    let availableCivs = totalCivs;
    const completedConstruction: string[] = [];
    for (const item of country.constructionQueue) {
      const assigned = Math.min(MAX_CIVS_PER_BUILDING, Math.max(0, availableCivs));
      item.civsAssigned = assigned;
      availableCivs -= assigned;
      if (assigned <= 0) continue;

      const targetState = state.states[item.stateId];
      if (!targetState || targetState.ownerId !== country.id) {
        completedConstruction.push(item.id);
        continue;
      }
      const infraSpeed = getInfrastructureBuildSpeedMult(targetState.infrastructure);
      item.progress += assigned * 1.45 * infraSpeed * mods.buildSpeedMult;
      if (item.progress >= item.cost) {
        if (item.buildingType === 'infrastructure') {
          targetState.infrastructure = Math.min(
            MAX_INFRASTRUCTURE_TIER,
            targetState.infrastructure + 1
          );
          targetState.gdpBillions = Math.round((targetState.gdpBillions + 2.5) * 10) / 10;
        } else if (item.buildingType === 'civs') {
          targetState.civs += 1;
          targetState.gdpBillions = Math.round((targetState.gdpBillions + 3.0) * 10) / 10;
        } else if (item.buildingType === 'mils') {
          targetState.mils += 1;
          targetState.gdpBillions = Math.round((targetState.gdpBillions + 2.2) * 10) / 10;
        } else if (item.buildingType === 'docks') {
          targetState.docks += 1;
          targetState.gdpBillions = Math.round((targetState.gdpBillions + 2.0) * 10) / 10;
        }
        country.nationalIndustryIndex = Math.round(
          Math.min(1.5, Math.max(0.05, getCountryTotalGdp(state, country.id) / 439)) * 1000
        ) / 1000;
        completedConstruction.push(item.id);
      }
    }
    if (completedConstruction.length > 0) {
      country.constructionQueue = country.constructionQueue.filter(
        (c) => !completedConstruction.includes(c.id)
      );
      syncConstructionCivs(state, country.id);
    }

    // Military & Dockyard production
    let milsBudget = totalMils;
    let docksBudget = totalDocks;
    for (const order of country.productionQueue) {
      if (order.kind === 'equipment') {
        const usedMils = Math.min(order.factoriesAssigned, milsBudget);
        milsBudget -= usedMils;
        if (usedMils <= 0) continue;
        const eqType = order.itemType as EquipmentType;
        const outputPoints = usedMils * 4.8 * mods.factoryOutputMult * resourceMult * gdpMult;
        order.progress += outputPoints;
        const unitCost = EQUIPMENT_COSTS[eqType] || 2;
        const produced = Math.floor(order.progress / unitCost + 1e-9);
        if (produced > 0) {
          country.equipment[eqType] += produced;
          order.progress = Math.max(0, order.progress - produced * unitCost);
        }
      } else {
        const usedDocks = Math.min(order.factoriesAssigned, docksBudget);
        docksBudget -= usedDocks;
        if (usedDocks <= 0) continue;
        const shipType = order.itemType as ShipType;
        const outputPoints = usedDocks * 5.2 * mods.factoryOutputMult * resourceMult * gdpMult;
        order.progress += outputPoints;
        const shipCost = SHIP_COSTS[shipType];
        if (order.progress >= shipCost) {
          order.progress -= shipCost;
          let navy = Object.values(state.navies).find((n) => n.countryId === country.id);
          if (!navy) {
            const coastal = Object.values(state.provinces).find(
              (p) => p.controllerId === country.id && p.isCoastal && p.seaZoneId
            );
            if (coastal && coastal.seaZoneId) {
              navy = {
                id: `nav_${country.id}_${state.day}`,
                name: `${country.name} Fleet`,
                countryId: country.id,
                seaZoneId: coastal.seaZoneId,
                targetSeaZoneId: null,
                moveProgress: 0,
                carriers: 0,
                battleships: 0,
                destroyers: 0,
                embarkedFighters: 0,
                embarkedDrones: 0,
                hp: 0,
                maxHp: 0,
              };
              state.navies[navy.id] = navy;
            }
          }
          if (navy) {
            if (shipType === 'destroyer') {
              navy.destroyers += 1;
              navy.maxHp += 25;
              navy.hp += 25;
            } else if (shipType === 'battleship') {
              navy.battleships += 1;
              navy.maxHp += 110;
              navy.hp += 110;
            } else if (shipType === 'carrier') {
              navy.carriers += 1;
              navy.maxHp += 130;
              navy.hp += 130;
            }
          }
        }
      }
    }
  }

  for (const st of rebelStates) {
    triggerStateRebellion(state, st);
  }

  // 2. AI Decisions (Build, Recruit, Alliances, Leave Served Alliances, Justify War, Formables)
  runAiDecisions(state);

  // 3. Generals Orders (Frontlines, Backlines, Offensive Plans)
  runGeneralsLogic(state);

  // 4. Division Movement & Land Battle Initiation
  const activeBattleToProv = new Set<string>();
  for (const b of Object.values(state.landBattles)) {
    activeBattleToProv.add(`${b.fromProvinceId}->${b.toProvinceId}`);
  }

  for (const div of Object.values(state.divisions)) {
    const country = state.countries[div.countryId];
    if (!country || country.isEliminated) continue;

    if (!div.isEncircled) {
      const supplyStock = country.equipment.logisticEquipment;
      const supplyFactor = supplyStock >= 10 ? 1 : 0.35;
      if (div.strength < 100 && country.equipment.infantryEquipment > 5 && supplyStock > 1) {
        const heal = Math.min(100 - div.strength, 3.5 * supplyFactor);
        div.strength += heal;
        country.equipment.infantryEquipment = Math.max(0, country.equipment.infantryEquipment - 2);
        country.equipment.logisticEquipment = Math.max(0, country.equipment.logisticEquipment - 0.8);
      }
      div.organization = Math.min(div.maxOrganization, div.organization + 4.5 * supplyFactor);
    } else {
      div.organization = Math.max(4, div.organization - 2.2);
    }

    if (!div.targetProvinceId || div.targetProvinceId === div.provinceId) {
      div.targetProvinceId = null;
      div.moveProgress = 0;
      continue;
    }

    const targetProv = state.provinces[div.targetProvinceId];
    const currProv = state.provinces[div.provinceId];
    if (!targetProv || !currProv) {
      div.targetProvinceId = null;
      continue;
    }

    const canWalkFriendly =
      targetProv.controllerId === div.countryId ||
      country.allies.includes(targetProv.controllerId);
    const isEnemyTarget = country.atWarWith.includes(targetProv.controllerId);

    if (!canWalkFriendly && !isEnemyTarget) {
      div.targetProvinceId = null;
      div.moveProgress = 0;
      continue;
    }

    const divStats = computeDivisionStats(div.units);
    const speedStep = Math.max(18, Math.round(divStats.speed * 5.2));

    if (canWalkFriendly) {
      div.moveProgress += speedStep;
      if (div.moveProgress >= 100) {
        div.provinceId = targetProv.id;
        div.targetProvinceId = null;
        div.moveProgress = 0;
      }
    } else if (isEnemyTarget) {
      const defenders = Object.values(state.divisions).filter(
        (d) =>
          d.provinceId === targetProv.id &&
          (d.countryId === targetProv.controllerId ||
            country.atWarWith.includes(d.countryId))
      );

      if (defenders.length === 0) {
        div.moveProgress += speedStep;
        if (div.moveProgress >= 100) {
          targetProv.controllerId = div.countryId;
          div.provinceId = targetProv.id;
          div.targetProvinceId = null;
          div.moveProgress = 0;
          refreshDynamicFrontlines(state);
          computeSupplyEncirclement(state);
        }
      } else {
        const key = `${div.provinceId}->${targetProv.id}`;
        if (!activeBattleToProv.has(key)) {
          const existing = Object.values(state.landBattles).find(
            (b) => b.fromProvinceId === div.provinceId && b.toProvinceId === targetProv.id
          );
          if (!existing) {
            const bid = `bat_${div.provinceId}_${targetProv.id}`;
            const isRiver = currProv.riverNeighbors.includes(targetProv.id);
            const isNavalInv = !currProv.neighbors.includes(targetProv.id) && !!div.isNavalInvasion;
            state.landBattles[bid] = {
              id: bid,
              attackerCountryId: div.countryId,
              defenderCountryId: targetProv.controllerId,
              fromProvinceId: div.provinceId,
              toProvinceId: targetProv.id,
              progress: 50,
              isRiverCrossing: isRiver,
              isNavalInvasion: isNavalInv,
            };
            activeBattleToProv.add(key);
          }
        }
      }
    }
  }

  // 5. Resolve Land Battles
  for (const [bid, battle] of Object.entries(state.landBattles)) {
    const toProv = state.provinces[battle.toProvinceId];
    const fromProv = state.provinces[battle.fromProvinceId];
    if (!toProv || !fromProv) {
      delete state.landBattles[bid];
      continue;
    }

    const attackers = Object.values(state.divisions).filter(
      (d) =>
        d.countryId === battle.attackerCountryId &&
        d.provinceId === battle.fromProvinceId &&
        d.targetProvinceId === battle.toProvinceId &&
        d.organization > 3
    );
    const defenders = Object.values(state.divisions).filter(
      (d) =>
        d.provinceId === battle.toProvinceId &&
        (d.countryId === battle.defenderCountryId ||
          state.countries[battle.attackerCountryId]?.atWarWith.includes(d.countryId)) &&
        d.organization > 2
    );

    if (attackers.length === 0) {
      delete state.landBattles[bid];
      continue;
    }
    if (defenders.length === 0) {
      toProv.controllerId = battle.attackerCountryId;
      for (const att of attackers) {
        att.provinceId = toProv.id;
        att.targetProvinceId = null;
        att.moveProgress = 0;
        att.isNavalInvasion = false;
      }
      delete state.landBattles[bid];
      refreshDynamicFrontlines(state);
      computeSupplyEncirclement(state);
      continue;
    }

    const attCountry = state.countries[battle.attackerCountryId];
    const defCountry = state.countries[battle.defenderCountryId];
    const attIdeo = getIdeologyModifiers(attCountry.ideology);
    const defIdeo = getIdeologyModifiers(defCountry.ideology);

    let attPower = 0;
    let defPower = 0;

    for (const att of attackers) {
      const tMods = getTerrainModifiers(
        toProv.terrain,
        att.units,
        battle.isRiverCrossing,
        battle.isNavalInvasion
      );
      const supplyPenalty = att.isEncircled ? 0.45 : attCountry.equipment.logisticEquipment > 5 ? 1.0 : 0.65;
      const genBonus = att.generalId ? 1 + (state.generals[att.generalId]?.attackBonus || 0) : 1;
      const strFactor = att.strength / 100;
      attPower +=
        (att.softAttack * tMods.attackerSoftMult + att.hardAttack * tMods.attackerHardMult) *
        attIdeo.armyAttackMult *
        supplyPenalty *
        genBonus *
        strFactor;
    }

    for (const def of defenders) {
      const tMods = getTerrainModifiers(toProv.terrain, def.units, false, false);
      const supplyPenalty = def.isEncircled ? 0.45 : defCountry.equipment.logisticEquipment > 5 ? 1.0 : 0.65;
      const genBonus = def.generalId ? 1 + (state.generals[def.generalId]?.defenseBonus || 0) : 1;
      const strFactor = def.strength / 100;
      const defStat = def.defense ?? Math.round(def.softAttack * 0.8 + def.hardAttack * 0.4);
      defPower +=
        (defStat * 0.85 + def.softAttack * 0.45 + def.hardAttack * 0.25) *
        tMods.defenderDefenseMult *
        defIdeo.armyOrgMult *
        supplyPenalty *
        genBonus *
        strFactor;
    }

    const ratio = attPower / Math.max(1, attPower + defPower);
    const delta = (ratio - 0.48) * 26;
    battle.progress = Math.max(1, Math.min(99, Math.round(battle.progress + delta)));

    for (const att of attackers) {
      att.organization = Math.max(0, att.organization - (4.5 + (1 - ratio) * 7));
      att.strength = Math.max(10, att.strength - 1.1);
    }
    for (const def of defenders) {
      def.organization = Math.max(0, def.organization - (4.5 + ratio * 8));
      def.strength = Math.max(10, def.strength - 1.2);
    }

    const defStillStanding = defenders.some((d) => d.organization > 3);
    const attStillStanding = attackers.some((d) => d.organization > 3);

    if (!defStillStanding) {
      for (const def of defenders) {
        const retreat = toProv.neighbors.find((nid) => state.provinces[nid]?.controllerId === def.countryId);
        if (retreat) {
          def.provinceId = retreat;
          def.targetProvinceId = null;
        } else {
          delete state.divisions[def.id];
        }
      }
      toProv.controllerId = battle.attackerCountryId;
      for (const att of attackers) {
        att.provinceId = toProv.id;
        att.targetProvinceId = null;
        att.moveProgress = 0;
        att.isNavalInvasion = false;
      }
      delete state.landBattles[bid];
      refreshDynamicFrontlines(state);
      computeSupplyEncirclement(state);
    } else if (!attStillStanding) {
      for (const att of attackers) {
        att.targetProvinceId = null;
        att.moveProgress = 0;
      }
      delete state.landBattles[bid];
    }
  }

  // 6. Naval Movement & Naval Battles
  stepNavalSimulation(state);

  // 7. Recompute encirclement & check 80% VP Capitulation
  computeSupplyEncirclement(state);
  checkAllCapitulations(state);

  // 8. Check 2031 End of Game or Total Unification of Italy
  const activeCountries = Object.values(state.countries).filter((c) => !c.isEliminated);
  if (state.day >= TOTAL_CAMPAIGN_DAYS || activeCountries.length <= 1) {
    state.rankings = calculateRankings(state);
    state.phase = 'gameover';
  }
}

function stepNavalSimulation(state: GameState): void {
  for (const navy of Object.values(state.navies)) {
    if (navy.targetSeaZoneId && navy.targetSeaZoneId !== navy.seaZoneId) {
      navy.moveProgress += 40;
      if (navy.moveProgress >= 100) {
        navy.seaZoneId = navy.targetSeaZoneId;
        navy.targetSeaZoneId = null;
        navy.moveProgress = 0;
      }
    }
  }

  const naviesByZone: Record<string, NavalTaskForce[]> = {};
  for (const n of Object.values(state.navies)) {
    if (n.hp <= 0) continue;
    if (!naviesByZone[n.seaZoneId]) naviesByZone[n.seaZoneId] = [];
    naviesByZone[n.seaZoneId].push(n);
  }

  state.navalBattles = {};
  for (const [zoneId, list] of Object.entries(naviesByZone)) {
    for (let i = 0; i < list.length; i++) {
      for (let j = i + 1; j < list.length; j++) {
        const a = list[i];
        const b = list[j];
        const ca = state.countries[a.countryId];
        if (!ca || !ca.atWarWith.includes(b.countryId)) continue;

        const ex = resolveNavalCombatExchange(a, b);
        a.hp = Math.max(0, a.hp - ex.attackerDamage);
        b.hp = Math.max(0, b.hp - ex.defenderDamage);

        const pct = Math.max(
          1,
          Math.min(99, Math.round((a.hp / Math.max(1, a.hp + b.hp)) * 100))
        );
        const nbid = `nb_${zoneId}_${a.countryId}_${b.countryId}`;
        state.navalBattles[nbid] = {
          id: nbid,
          seaZoneId: zoneId,
          sideACountryId: a.countryId,
          sideBCountryId: b.countryId,
          progress: pct,
          screeningRatioA: ex.attackerScreening,
          screeningRatioB: ex.defenderScreening,
        };

        if (a.hp <= 0) delete state.navies[a.id];
        if (b.hp <= 0) delete state.navies[b.id];
      }
    }
  }
}

function checkAllCapitulations(state: GameState): void {
  for (const country of Object.values(state.countries)) {
    if (country.isEliminated || country.atWarWith.length === 0) continue;
    const cap = checkCountryCapitulation(state, country.id);
    if (cap.capitulated && cap.mainOccupierId) {
      const winner = state.countries[cap.mainOccupierId];
      if (!winner) continue;

      // Any foreign territory controlled by the capitulating nation immediately returns to its owner
      returnControlledForeignProvinces(state, country.id);

      if (winner.id === state.playerCountryId || country.id === state.playerCountryId) {
        if (winner.id === state.playerCountryId) {
          const loserStates = Object.values(state.states)
            .filter((s) => s.ownerId === country.id)
            .map((s) => s.id);
          const occupiedStates = Object.values(state.states)
            .filter(
              (s) =>
                s.ownerId === country.id &&
                s.provinceIds.some((pid) => state.provinces[pid]?.controllerId !== country.id)
            )
            .map((s) => s.id);

          state.pendingPeaceDeal = {
            id: `pd_${state.day}_${country.id}`,
            loserCountryId: country.id,
            winnerCountryId: winner.id,
            occupiedStateIds: occupiedStates,
            allLoserStateIds: loserStates,
          };
          state.notifications.unshift({
            id: `cap_${state.day}_${country.id}`,
            day: state.day,
            durationDays: DISPATCH_DURATION_DAYS,
            text: `${country.name} has capitulated (80%+ Victory Points lost)! Peace conference ready.`,
            tone: 'peace',
            actorFlagId: country.flagId,
            actorName: country.name,
            actionText: 'Capitulated to',
            targetFlagId: winner.flagId,
            targetName: winner.name,
          });
          refreshDynamicFrontlines(state);
          computeSupplyEncirclement(state);
          return;
        } else {
          const actions: PeaceDealAction[] = Object.values(state.states)
            .filter((s) => s.ownerId === country.id)
            .map((s) => ({ stateId: s.id, action: 'puppet_state' }));
          applyPeaceDeal(state, winner.id, country.id, actions);
        }
      } else {
        const actions: PeaceDealAction[] = Object.values(state.states)
          .filter((s) => s.ownerId === country.id)
          .map((s) => ({ stateId: s.id, action: 'annex' }));
        applyPeaceDeal(state, winner.id, country.id, actions);
        state.notifications.unshift({
          id: `cap_${state.day}_${country.id}`,
          day: state.day,
          durationDays: DISPATCH_DURATION_DAYS,
          text: `${country.name} capitulated to ${winner.name}.`,
          tone: 'peace',
          actorFlagId: country.flagId,
          actorName: country.name,
          actionText: 'Capitulated to',
          targetFlagId: winner.flagId,
          targetName: winner.name,
        });
      }
    }
  }
}

export function runGeneralsLogic(state: GameState): void {
  for (const gen of Object.values(state.generals)) {
    const country = state.countries[gen.countryId];
    if (!country || country.isEliminated) continue;

    const assignedDivs = Object.values(state.divisions).filter((d) => d.generalId === gen.id);
    if (assignedDivs.length === 0) continue;

    const targetProvs =
      gen.frontlineProvinces.length > 0
        ? gen.frontlineProvinces
        : gen.backlineProvinces.length > 0
          ? gen.backlineProvinces
          : [];

    if (targetProvs.length === 0) continue;

    if (gen.offensiveActive && gen.frontlineTargetCountryId && country.atWarWith.includes(gen.frontlineTargetCountryId)) {
      for (const div of assignedDivs) {
        if (div.targetProvinceId || div.organization < 15) continue;
        const curr = state.provinces[div.provinceId];
        if (!curr) continue;

        const adjEnemy = curr.neighbors.filter((nid) => {
          const np = state.provinces[nid];
          return np && country.atWarWith.includes(np.controllerId);
        });
        if (adjEnemy.length > 0) {
          const preferred = adjEnemy.find((nid) => gen.offensiveTargetProvinces.includes(nid));
          div.targetProvinceId = preferred || adjEnemy[0];
          continue;
        }
      }
    }

    // Track current + inbound division load per target frontline/backline province so stacks spread evenly
    const targetSet = new Set(targetProvs);
    const loadByProv: Record<string, number> = {};
    for (const pid of targetProvs) loadByProv[pid] = 0;

    for (const div of assignedDivs) {
      if (div.targetProvinceId && targetSet.has(div.targetProvinceId)) {
        loadByProv[div.targetProvinceId] += 1;
      } else if (!div.targetProvinceId && targetSet.has(div.provinceId)) {
        loadByProv[div.provinceId] += 1;
      }
    }

    const idealMaxPerProv = Math.max(1, Math.ceil(assignedDivs.length / targetProvs.length));

    for (const div of assignedDivs) {
      if (div.targetProvinceId) continue;

      const onTarget = targetSet.has(div.provinceId);
      const currLoad = onTarget ? loadByProv[div.provinceId] : 0;

      // Find least-covered frontline/backline province
      let minLoad = Infinity;
      let leastProv: string | null = null;
      for (const pid of targetProvs) {
        if (loadByProv[pid] < minLoad) {
          minLoad = loadByProv[pid];
          leastProv = pid;
        }
      }

      // If division is off the line OR stacked in a province above ideal while another frontline province needs coverage -> move!
      const shouldSpread = onTarget && currLoad > idealMaxPerProv && minLoad < currLoad - 1;
      const shouldFillEmpty = onTarget && currLoad > 1 && minLoad === 0;

      if (!onTarget || shouldSpread || shouldFillEmpty) {
        if (!leastProv || leastProv === div.provinceId) continue;
        const nextStep = findNextFriendlyStep(state, div.provinceId, leastProv, country.id);
        if (nextStep) {
          if (onTarget) loadByProv[div.provinceId] = Math.max(0, loadByProv[div.provinceId] - 1);
          loadByProv[leastProv] += 1;
          div.targetProvinceId = nextStep;
        }
      }
    }
  }
}

function findNextFriendlyStep(
  state: GameState,
  fromId: string,
  toId: string,
  countryId: string
): string | null {
  if (fromId === toId) return null;
  const country = state.countries[countryId];
  const friendly = new Set([countryId, ...(country?.allies || []), ...(country?.puppets || [])]);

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
      if (!np || !friendly.has(np.controllerId)) continue;
      visited.add(nid);
      queue.push({ id: nid, firstStep: curr.firstStep || nid });
    }
  }
  return null;
}

function runAiDecisions(state: GameState): void {
  const formables = getFormables();

  for (const country of Object.values(state.countries)) {
    if (country.id === state.playerCountryId || country.isEliminated) continue;

    country.aiDecisionCooldown -= 1;
    if (country.aiDecisionCooldown > 0) continue;
    country.aiDecisionCooldown = 10 + Math.floor(Math.random() * 12);

    const mods = getIdeologyModifiers(country.ideology);
    const ownedStates = Object.values(state.states).filter((s) => s.ownerId === country.id);
    if (ownedStates.length === 0) continue;

    // 1. Check Formables
    for (const f of formables) {
      if (canFormNation(state, country.id, f)) {
        const oldName = country.name;
        enactFormable(state, country.id, f);
        state.notifications.unshift({
          id: `form_${state.day}_${country.id}`,
          day: state.day,
          durationDays: DISPATCH_DURATION_DAYS,
          text: `${oldName} proclaimed ${f.name}!`,
          tone: 'info',
          actorFlagId: f.flagId,
          actorName: oldName,
          actionText: `Proclaimed ${f.name}`,
        });
        break;
      }
    }

    // 2. Leave alliance once its war/defense purpose has been served
    if (country.factionId && country.atWarWith.length === 0 && !country.puppetOf) {
      const fac = state.factions[country.factionId];
      const anyMemberAtWar = fac?.memberIds.some((mid) => (state.countries[mid]?.atWarWith.length || 0) > 0);
      const anyIncomingThreat = fac?.memberIds.some((mid) =>
        state.pendingWarGoals.some((wg) => wg.targetId === mid)
      );
      const bigHostileBorder = Object.values(state.countries).some(
        (other) =>
          !other.isEliminated &&
          other.id !== country.id &&
          !country.allies.includes(other.id) &&
          isBigCountry(state, other.id) &&
          other.atWarWith.length > 0 &&
          countriesBorderEachOther(state, country.id, other.id)
      );
      if (!anyMemberAtWar && !anyIncomingThreat && !bigHostileBorder) {
        leaveAllianceOrFaction(state, country.id);
      }
    }

    // 3. Smart AI Alliance Evaluation (weaker states band together against big invader)
    if (!country.puppetOf && country.allies.length < 3) {
      for (const other of Object.values(state.countries)) {
        if (
          other.id === country.id ||
          other.id === state.playerCountryId ||
          other.isEliminated ||
          other.puppetOf ||
          country.allies.includes(other.id)
        ) {
          continue;
        }
        const evalRes = evaluateAllianceScore(state, country.id, other.id);
        if (evalRes.willing) {
          formOrJoinAlliance(state, country.id, other.id);
          break;
        }
      }
    }

    // 4. Queue buildings if construction queue empty (respecting infra cap)
    if (country.constructionQueue.length === 0) {
      const targetSt = ownedStates[Math.floor(Math.random() * ownedStates.length)];
      const wantInfra =
        canQueueBuilding(state, country.id, targetSt.id, 'infrastructure') && Math.random() < 0.35;
      const bType: BuildingType = wantInfra
        ? 'infrastructure'
        : Math.random() < 0.55
          ? 'mils'
          : 'civs';
      country.constructionQueue.push({
        id: `c_ai_${state.day}_${country.id}`,
        stateId: targetSt.id,
        buildingType: bType,
        progress: 0,
        cost: BUILDING_COSTS[bType],
        civsAssigned: 0,
      });
      syncConstructionCivs(state, country.id);
    }

    // 5. Recruit extra divisions if manpower & equipment allow
    const myDivs = Object.values(state.divisions).filter((d) => d.countryId === country.id);
    if (
      myDivs.length < ownedStates.length * 2 + 2 &&
      country.manpower >= 3500 &&
      country.equipment.infantryEquipment >= 380 &&
      country.equipment.logisticEquipment >= 45
    ) {
      const units: UnitComposition = { Infantry: 3, MBT: 0, Motorized: 0, Marine: 0, Mountaineer: 0 };
      const stats = computeDivisionStats(units);
      country.manpower -= stats.manpower;
      country.equipment.infantryEquipment -= stats.equipmentCost.infantryEquipment;
      country.equipment.logisticEquipment -= stats.equipmentCost.logisticEquipment;
      const spawnProv =
        state.provinces[country.capitalProvinceId] ||
        Object.values(state.provinces).find((p) => p.controllerId === country.id);
      if (spawnProv) {
        const gen = Object.values(state.generals).find((g) => g.countryId === country.id);
        const did = `div_${country.id}_${state.day}_${myDivs.length + 1}`;
        state.divisions[did] = {
          id: did,
          name: `${myDivs.length + 1}a Divisione`,
          countryId: country.id,
          provinceId: spawnProv.id,
          targetProvinceId: null,
          moveProgress: 0,
          units,
          organization: stats.maxOrganization,
          maxOrganization: stats.maxOrganization,
          strength: 100,
          softAttack: stats.softAttack,
          hardAttack: stats.hardAttack,
          defense: stats.defense,
          manpower: stats.manpower,
          majorityUnit: stats.majorityUnit,
          generalId: gen?.id || null,
          isEncircled: false,
        };
      }
    }

    // 6. AI War Decisions (180-day justification)
    const alreadyJustifying = state.pendingWarGoals.some((wg) => wg.attackerId === country.id);
    if (country.atWarWith.length === 0 && !alreadyJustifying && !country.puppetOf && state.day >= 25) {
      const neighborCountries = new Set<string>();
      for (const p of Object.values(state.provinces)) {
        if (p.controllerId !== country.id) continue;
        for (const nid of p.neighbors) {
          const np = state.provinces[nid];
          if (np && np.controllerId !== country.id && !country.allies.includes(np.controllerId)) {
            neighborCountries.add(np.controllerId);
          }
        }
      }

      const candidates = Array.from(neighborCountries).filter((cid) => {
        const target = state.countries[cid];
        if (!target || target.isEliminated) return false;
        const targetDivs = Object.values(state.divisions).filter((d) => d.countryId === cid).length;
        return myDivs.length >= targetDivs * 0.95;
      });

      if (candidates.length > 0 && Math.random() < mods.aiAggression * 0.45) {
        const targetId = candidates[Math.floor(Math.random() * candidates.length)];
        startWarJustification(state, country.id, targetId);
      }
    } else if (country.atWarWith.length > 0) {
      const gen = Object.values(state.generals).find((g) => g.countryId === country.id);
      if (gen && (!gen.frontlineTargetCountryId || !country.atWarWith.includes(gen.frontlineTargetCountryId))) {
        const enemyId = country.atWarWith[0];
        gen.frontlineTargetCountryId = enemyId;
        gen.frontlineProvinces = computeFrontlineProvinces(state, country.id, enemyId);
        gen.offensiveActive = true;
      }
    }
  }
}

export interface FactionCandidate {
  countryId: string;
  tag: string;
  name: string;
  flagId: string;
  score: number;
  reason: string;
}

export function getWillingFactionCandidates(
  state: GameState,
  countryId: string
): FactionCandidate[] {
  const leader = state.countries[countryId];
  if (!leader || leader.isEliminated || leader.puppetOf) return [];

  const list: FactionCandidate[] = [];
  for (const other of Object.values(state.countries)) {
    if (
      other.id === countryId ||
      other.isEliminated ||
      other.puppetOf ||
      other.factionId ||
      leader.atWarWith.includes(other.id)
    ) {
      continue;
    }
    const evalRes = evaluateAllianceScore(state, countryId, other.id);
    if (evalRes.willing) {
      list.push({
        countryId: other.id,
        tag: other.tag,
        name: other.name,
        flagId: other.flagId,
        score: evalRes.score,
        reason: evalRes.reason,
      });
    }
  }
  list.sort((a, b) => b.score - a.score);
  return list;
}

export function createPlayerFaction(
  state: GameState,
  leaderId: string,
  customName?: string
): Faction | null {
  const leader = state.countries[leaderId];
  if (!leader || leader.isEliminated || leader.puppetOf || leader.factionId) return null;
  const willing = getWillingFactionCandidates(state, leaderId);
  if (willing.length === 0) return null;

  const firstPartner = willing[0];
  const faction = formOrJoinAlliance(state, leaderId, firstPartner.countryId);
  if (!faction) return null;

  faction.leaderId = leaderId;
  if (customName && customName.trim().length > 0) {
    faction.name = customName.trim().slice(0, 36);
  }
  return faction;
}

export interface GlobalWarParticipant extends WarParticipantSummary {
  tag: string;
}

export interface GlobalWarSummary {
  id: string;
  sideA: GlobalWarParticipant[];
  sideB: GlobalWarParticipant[];
  sideAFaction: string | null;
  sideBFaction: string | null;
}

export function getAllCurrentWars(state: GameState): GlobalWarSummary[] {
  const living = Object.values(state.countries).filter(
    (c) => !c.isEliminated && c.atWarWith.some((eid) => state.countries[eid] && !state.countries[eid].isEliminated)
  );
  if (living.length === 0) return [];

  const seenPairs = new Set<string>();
  const wars: GlobalWarSummary[] = [];

  const toSummary = (cid: string): GlobalWarParticipant | null => {
    const c = state.countries[cid];
    if (!c || c.isEliminated) return null;
    const cap = checkCountryCapitulation(state, cid);
    return {
      countryId: cid,
      tag: c.tag,
      name: c.name,
      flagId: c.flagId,
      occupiedVP: Math.round(cap.occupiedVP * 10) / 10,
      totalVP: Math.round(cap.totalVP * 10) / 10,
      capitulationPct: Math.min(100, Math.round(cap.occupiedRatio * 100)),
    };
  };

  for (const a of living) {
    for (const bId of a.atWarWith) {
      const b = state.countries[bId];
      if (!b || b.isEliminated) continue;
      const pairKey = a.id < b.id ? `${a.id}::${b.id}` : `${b.id}::${a.id}`;
      if (seenPairs.has(pairKey)) continue;

      const sideAIds = Array.from(
        new Set([a.id, ...a.allies, ...a.puppets].filter((id) => {
          const c = state.countries[id];
          return c && !c.isEliminated && c.atWarWith.includes(b.id);
        }))
      );
      const sideBIds = Array.from(
        new Set([b.id, ...b.allies, ...b.puppets].filter((id) => {
          const c = state.countries[id];
          return c && !c.isEliminated && c.atWarWith.includes(a.id);
        }))
      );

      for (const id1 of sideAIds) {
        for (const id2 of sideBIds) {
          seenPairs.add(id1 < id2 ? `${id1}::${id2}` : `${id2}::${id1}`);
        }
      }

      const sideA = sideAIds.map(toSummary).filter((x): x is GlobalWarParticipant => !!x);
      const sideB = sideBIds.map(toSummary).filter((x): x is GlobalWarParticipant => !!x);
      if (sideA.length === 0 || sideB.length === 0) continue;

      const facA = a.factionId ? state.factions[a.factionId]?.name || null : null;
      const facB = b.factionId ? state.factions[b.factionId]?.name || null : null;

      wars.push({
        id: pairKey,
        sideA,
        sideB,
        sideAFaction: facA,
        sideBFaction: facB,
      });
    }
  }

  return wars;
}

export function findCountryByTagOrId(state: GameState, query: string): Country | null {
  const q = query.trim().toUpperCase();
  if (!q) return null;
  const all = Object.values(state.countries);
  const byTag = all.find((c) => c.tag.toUpperCase() === q);
  if (byTag) return byTag;
  const byId = all.find((c) => c.id.toUpperCase() === q);
  if (byId) return byId;
  const byName = all.find((c) => c.name.toUpperCase() === q || c.name.toUpperCase().startsWith(q));
  return byName || null;
}

export function formatCountryTdebug(state: GameState, countryId: string): string[] {
  const c = state.countries[countryId];
  if (!c) return [`Unknown country: ${countryId}`];

  const eff = getEffectiveCountryIndustry(state, c.id);
  const totalGdp = getCountryTotalGdp(state, c.id);
  const gdpMult = getCountryGdpOutputMult(state, c.id);
  const ownedStates = Object.values(state.states).filter((s) => s.ownerId === c.id);
  const ownedProvs = Object.values(state.provinces).filter((p) => p.ownerId === c.id);
  const controlledProvs = Object.values(state.provinces).filter((p) => p.controllerId === c.id);
  const divs = Object.values(state.divisions).filter((d) => d.countryId === c.id);
  const gens = Object.values(state.generals).filter((g) => g.countryId === c.id);
  const navs = Object.values(state.navies).filter((n) => n.countryId === c.id);
  const fac = c.factionId ? state.factions[c.factionId] : null;
  const cap = checkCountryCapitulation(state, c.id);
  const capProv = state.provinces[c.capitalProvinceId];

  const tagOf = (id: string) => state.countries[id]?.tag || id;

  const lines: string[] = [
    `=== [${c.tag}] ${c.name} (${c.id}) ===`,
    `Status: ${c.isEliminated ? 'ELIMINATED' : 'ACTIVE'} | Ideology: ${c.ideology} | Color: ${c.color}`,
    `OriginalRegion: ${c.originalRegionId} | Formed: ${c.formedId || 'none'} | PuppetOf: ${c.puppetOf ? tagOf(c.puppetOf) : 'none'}`,
    `Capital: ${c.capitalProvinceId} (${capProv?.name || 'N/A'}) | Capitulation: ${Math.round(cap.occupiedRatio * 100)}% (${cap.occupiedVP.toFixed(1)}/${cap.totalVP.toFixed(1)} VP)`,
    `Faction: ${fac ? `${fac.name} [${fac.memberIds.map(tagOf).join(', ')}]` : 'none'}`,
    `Allies: ${c.allies.length ? c.allies.map(tagOf).join(', ') : 'none'} | Puppets: ${c.puppets.length ? c.puppets.map(tagOf).join(', ') : 'none'}`,
    `AtWarWith: ${c.atWarWith.length ? c.atWarWith.map(tagOf).join(', ') : 'peace'}`,
    `GDP: €${totalGdp}B (NII ${c.nationalIndustryIndex.toFixed(3)}, ProdMult ${gdpMult.toFixed(3)}x) | Manpower: ${c.manpower.toLocaleString()} (EffPop ${eff.effectivePopulation.toLocaleString()})`,
    `Industry (Eff): Civs ${eff.civs} | Mils ${eff.mils} | Docks ${eff.docks}`,
    `Territory: ${ownedStates.length} states, ${ownedProvs.length} owned provs, ${controlledProvs.length} controlled provs`,
    `Military: ${divs.length} divisions (${divs.filter((d) => !d.generalId).length} unassigned), ${gens.length} generals, ${navs.length} fleets`,
    `Equipment: Inf ${Math.floor(c.equipment.infantryEquipment)} | MBT ${Math.floor(c.equipment.mainBattleTanks)} | Mot ${Math.floor(c.equipment.motorizedVehicle)} | Log ${Math.floor(c.equipment.logisticEquipment)} | Air ${Math.floor(c.equipment.fighterAircraft)} | Drones ${Math.floor(c.equipment.drones)}`,
    `Queues: Build ${c.constructionQueue.length} | Prod ${c.productionQueue.length} | Training ${c.trainingQueue.length}`,
  ];

  for (const st of ownedStates) {
    lines.push(
      `  State ${st.id} (${st.name}): GDP €${st.gdpBillions}B | C${st.civs}/M${st.mils}/D${st.docks} Infra${st.infrastructure} | Comp ${st.compliance}% Res ${st.resistance}% | Cores [${st.coreOwnerIds.map(tagOf).join(',')}]`
    );
  }
  return lines;
}

export interface ConsoleCommandResult {
  ok: boolean;
  lines: string[];
  switchedTag?: boolean;
}

export function executeConsoleCommand(
  state: GameState,
  rawInput: string
): ConsoleCommandResult {
  const trimmed = rawInput.trim();
  if (!trimmed) {
    return { ok: false, lines: ['Enter a command (type "help" for list).'] };
  }

  const parts = trimmed.split(/\s+/);
  const cmd = parts[0].toLowerCase();
  const arg = parts.slice(1).join(' ');

  if (cmd === 'help') {
    return {
      ok: true,
      lines: [
        'Available commands:',
        '  Tdebug [TAG]   - Toggle map tag debug overlay & dump all info for country',
        '  Annex <TAG>    - Annex all territory of target tag into current nation',
        '  Tag <TAG>      - Switch active player control to target tag',
        '  tags           - List all country 3-letter tags and status',
      ],
    };
  }

  if (cmd === 'tags') {
    const sorted = Object.values(state.countries).sort((a, b) => a.tag.localeCompare(b.tag));
    return {
      ok: true,
      lines: sorted.map(
        (c) =>
          `[${c.tag}] ${c.name} (${c.id})${c.isEliminated ? ' [ELIMINATED]' : c.id === state.playerCountryId ? ' [PLAYER]' : ''}`
      ),
    };
  }

  if (cmd === 'tdebug') {
    if (!arg) {
      state.tdebugMode = !state.tdebugMode;
      const header = `Tdebug map overlay ${state.tdebugMode ? 'ENABLED' : 'DISABLED'}.`;
      return {
        ok: true,
        lines: [header, ...formatCountryTdebug(state, state.playerCountryId)],
      };
    }
    const target = findCountryByTagOrId(state, arg);
    if (!target) {
      return { ok: false, lines: [`Unknown tag or country "${arg}". Try "tags" to list all tags.`] };
    }
    state.tdebugMode = true;
    return {
      ok: true,
      lines: ['Tdebug map overlay ENABLED.', ...formatCountryTdebug(state, target.id)],
    };
  }

  if (cmd === 'annex') {
    if (!arg) {
      return { ok: false, lines: ['Usage: Annex <TAG> (e.g. Annex VEN)'] };
    }
    const target = findCountryByTagOrId(state, arg);
    const player = state.countries[state.playerCountryId];
    if (!target || !player) {
      return { ok: false, lines: [`Unknown tag or country "${arg}". Try "tags" to list all tags.`] };
    }
    if (target.id === player.id) {
      return { ok: false, lines: [`Cannot annex your own nation [${player.tag}].`] };
    }
    if (target.isEliminated) {
      return { ok: false, lines: [`[${target.tag}] ${target.name} is already eliminated.`] };
    }

    returnControlledForeignProvinces(state, target.id);

    const targetStates = Object.values(state.states).filter((s) => s.ownerId === target.id);
    for (const st of targetStates) {
      st.ownerId = player.id;
      if (isCoreState(st, player.id)) {
        st.compliance = 100;
        st.resistance = 0;
      } else {
        st.compliance = Math.max(st.compliance, 35);
        st.resistance = 15;
      }
      for (const pid of st.provinceIds) {
        const p = state.provinces[pid];
        if (p) {
          p.ownerId = player.id;
          p.controllerId = player.id;
        }
      }
    }

    // Also transfer any stray owned provinces
    for (const p of Object.values(state.provinces)) {
      if (p.ownerId === target.id) {
        p.ownerId = player.id;
        p.controllerId = player.id;
      }
    }

    target.isEliminated = true;
    cleanupCountryDiplomacyAndForces(state, target.id);
    if (state.pendingPeaceDeal?.loserCountryId === target.id || state.pendingPeaceDeal?.winnerCountryId === target.id) {
      state.pendingPeaceDeal = null;
    }

    player.nationalIndustryIndex = Math.round(
      Math.min(1.5, Math.max(0.05, getCountryTotalGdp(state, player.id) / 439)) * 1000
    ) / 1000;

    refreshDynamicFrontlines(state);
    computeSupplyEncirclement(state);
    syncConstructionCivs(state, player.id);

    state.notifications.unshift({
      id: `cmd_annex_${state.day}_${target.id}`,
      day: state.day,
      durationDays: DISPATCH_DURATION_DAYS,
      text: `${player.name} [${player.tag}] annexed ${target.name} [${target.tag}].`,
      tone: 'peace',
      actorFlagId: player.flagId,
      actorName: player.name,
      actionText: 'Annexed',
      targetFlagId: target.flagId,
      targetName: target.name,
    });

    return {
      ok: true,
      lines: [`Annexed [${target.tag}] ${target.name} (${targetStates.length} states transferred to [${player.tag}]).`],
    };
  }

  if (cmd === 'tag') {
    if (!arg) {
      return { ok: false, lines: ['Usage: Tag <TAG> (e.g. Tag VEN)'] };
    }
    const target = findCountryByTagOrId(state, arg);
    if (!target) {
      return { ok: false, lines: [`Unknown tag or country "${arg}". Try "tags" to list all tags.`] };
    }
    if (target.isEliminated) {
      return { ok: false, lines: [`Cannot switch to [${target.tag}] ${target.name} because it is eliminated.`] };
    }
    state.playerCountryId = target.id;
    const firstGen = Object.values(state.generals).find((g) => g.countryId === target.id);
    state.selectedGeneralId = firstGen?.id || null;
    state.selectedDivisionIds = [];
    state.selectedProvinceId = target.capitalProvinceId;
    return {
      ok: true,
      switchedTag: true,
      lines: [`Switched played nation to [${target.tag}] ${target.name}.`],
    };
  }

  return {
    ok: false,
    lines: [`Unknown command "${parts[0]}". Type "help" for available commands.`],
  };
}

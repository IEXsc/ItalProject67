export type Ideology = 'Far-Left' | 'Left' | 'Center' | 'Right' | 'Far-Right';

export type TerrainType = 'Mountains' | 'Plains' | 'City' | 'Forest' | 'Beach';

export type BuildingType = 'infrastructure' | 'civs' | 'mils' | 'docks';

export type EquipmentType =
  | 'infantryEquipment'
  | 'mainBattleTanks'
  | 'fighterAircraft'
  | 'drones'
  | 'motorizedVehicle'
  | 'logisticEquipment';

export type ShipType = 'carrier' | 'battleship' | 'destroyer';

export type UnitType = 'MBT' | 'Infantry' | 'Motorized' | 'Marine' | 'Mountaineer';

export type FormableId =
  | 'two_sicilies'
  | 'kingdom_of_naples'
  | 'kingdom_of_sicily'
  | 'central_italian_republic'
  | 'padania'
  | 'venetia_lombardy'
  | 'kingdom_of_savoy'
  | 'papal_state'
  | 'greater_lombardy'
  | 'ligurian_maritime_empire'
  | 'roman_republic'
  | 'greater_naples'
  | 'united_italian_isles'
  | 'italy';

export type MapMode = 'political' | 'faction' | 'strength';

export type HubTab = 'build' | 'production' | 'forces' | 'decisions' | 'equipment';

export type PlanDrawMode =
  | null
  | { type: 'frontline'; generalId: string }
  | { type: 'offensive'; generalId: string }
  | { type: 'backline'; generalId: string };

export interface Point {
  x: number;
  y: number;
}

export interface CityMarker {
  name: string;
  x: number;
  y: number;
  isCapital: boolean;
  isBigCity?: boolean;
}

export interface Province {
  id: string;
  name: string;
  stateId: string;
  regionId: string;
  terrain: TerrainType;
  polygon: Point[];
  centroid: Point;
  neighbors: string[];
  riverNeighbors: string[];
  seaZoneId?: string;
  isCoastal: boolean;
  isCapital: boolean;
  victoryPoints: number; // 0.5 ordinary, 2 small city, 5 big city / capital
  city?: CityMarker;
  ownerId: string;
  controllerId: string;
}

export interface State {
  id: string;
  name: string;
  regionId: string;
  ownerId: string;
  coreOwnerIds: string[]; // States that are cores give 100% manpower & industry
  compliance: number; // 0..100 for non-core states
  resistance: number; // 0..100 for non-core states
  population: number;
  gdpBillions: number;
  infrastructure: number; // 1 to 5
  civs: number;
  mils: number;
  docks: number;
  provinceIds: string[];
  capitalProvinceId: string;
  centroid: Point;
}

export interface SeaZone {
  id: string;
  name: string;
  polygon: Point[];
  centroid: Point;
  neighbors: string[];
  coastalProvinceIds: string[];
}

export interface ConstructionItem {
  id: string;
  stateId: string;
  buildingType: BuildingType;
  progress: number;
  cost: number;
  civsAssigned: number; // How many civs are currently used (up to 20)
}

export interface ProductionOrder {
  id: string;
  kind: 'equipment' | 'ship';
  itemType: EquipmentType | ShipType;
  factoriesAssigned: number;
  progress: number;
}

export interface UnitComposition {
  MBT: number;
  Infantry: number;
  Motorized: number;
  Marine: number;
  Mountaineer: number;
}

export interface DivisionTemplate {
  id: string;
  name: string;
  units: UnitComposition;
  gridSlots?: (UnitType | null)[]; // 12 slots: 4 columns x 3 rows (col * 3 + row)
}

export interface TrainingDivisionOrder {
  id: string;
  templateId: string;
  name: string;
  units: UnitComposition;
  daysRemaining: number;
  totalDays: number;
  targetProvinceId: string;
}

export interface Division {
  id: string;
  name: string;
  countryId: string;
  provinceId: string;
  targetProvinceId: string | null;
  moveProgress: number;
  units: UnitComposition;
  organization: number;
  maxOrganization: number;
  strength: number;
  softAttack: number;
  hardAttack: number;
  defense: number;
  manpower: number;
  majorityUnit: UnitType;
  generalId: string | null;
  isEncircled: boolean;
  isNavalInvasion?: boolean;
}

export interface General {
  id: string;
  name: string;
  countryId: string;
  attackBonus: number;
  defenseBonus: number;
  color: string;
  frontlineColor: string;
  frontlineTargetCountryId: string | null;
  frontlineProvinces: string[];
  offensiveTargetProvinces: string[];
  offensiveActive: boolean;
  backlineProvinces: string[];
}

export interface NavalTaskForce {
  id: string;
  name: string;
  countryId: string;
  seaZoneId: string;
  targetSeaZoneId: string | null;
  moveProgress: number;
  carriers: number;
  battleships: number;
  destroyers: number;
  embarkedFighters: number;
  embarkedDrones: number;
  hp: number;
  maxHp: number;
}

export interface Faction {
  id: string;
  name: string; // e.g. "[Leader Capital] Pact", "[Leader Capital] Front", "[Leader Capital] Accord"
  leaderId: string;
  memberIds: string[];
  color: string;
}

export interface PendingWarGoal {
  id: string;
  attackerId: string;
  targetId: string;
  daysRemaining: number;
  totalDays: number;
}

export interface Country {
  id: string;
  tag: string;
  name: string;
  originalRegionId: string;
  color: string;
  flagId: string;
  ideology: Ideology;
  capitalProvinceId: string;
  manpower: number;
  nationalIndustryIndex: number;
  equipment: Record<EquipmentType, number>;
  constructionQueue: ConstructionItem[];
  productionQueue: ProductionOrder[];
  templates: DivisionTemplate[];
  trainingQueue: TrainingDivisionOrder[];
  atWarWith: string[];
  allies: string[];
  factionId: string | null;
  puppetOf: string | null;
  puppets: string[];
  formedId: FormableId | null;
  isEliminated: boolean;
  aiDecisionCooldown: number;
}

export interface LandBattle {
  id: string;
  attackerCountryId: string;
  defenderCountryId: string;
  fromProvinceId: string;
  toProvinceId: string;
  progress: number;
  isRiverCrossing: boolean;
  isNavalInvasion: boolean;
}

export interface NavalBattle {
  id: string;
  seaZoneId: string;
  sideACountryId: string;
  sideBCountryId: string;
  progress: number;
  screeningRatioA: number;
  screeningRatioB: number;
}

export interface FormableDefinition {
  id: FormableId;
  name: string;
  flagId: string;
  color: string;
  eligibleRegions: string[];
  requiredStateIds: string[];
  requiresAllStates?: boolean;
  description: string;
}

export interface PeaceDealAction {
  stateId: string;
  action: 'keep' | 'annex' | 'puppet_state' | 'release';
  targetCountryId?: string;
}

export interface PendingPeaceDeal {
  id: string;
  loserCountryId: string;
  winnerCountryId: string;
  occupiedStateIds: string[];
  allLoserStateIds: string[];
}

export interface CountryRankingEntry {
  countryId: string;
  name: string;
  flagId: string;
  color: string;
  ideology: Ideology;
  statesOwned: number;
  totalGdp: number;
  militaryPower: number;
  puppetsCount: number;
  score: number;
  isPlayer: boolean;
}

export interface PoliticalNotification {
  id: string;
  day: number;
  durationDays: number;
  text: string;
  tone: 'info' | 'war' | 'peace' | 'ally';
  actorFlagId?: string;
  actorName?: string;
  targetFlagId?: string;
  targetName?: string;
  actionText?: string;
}

export interface GameState {
  phase: 'title' | 'playing' | 'paused' | 'gameover';
  playerCountryId: string;
  day: number;
  speed: 0 | 1 | 2 | 3 | 4 | 5;
  mapMode: MapMode;
  countries: Record<string, Country>;
  states: Record<string, State>;
  provinces: Record<string, Province>;
  seaZones: Record<string, SeaZone>;
  divisions: Record<string, Division>;
  generals: Record<string, General>;
  navies: Record<string, NavalTaskForce>;
  factions: Record<string, Faction>;
  pendingWarGoals: PendingWarGoal[];
  landBattles: Record<string, LandBattle>;
  navalBattles: Record<string, NavalBattle>;
  selectedProvinceId: string | null;
  selectedDivisionIds: string[];
  selectedGeneralId: string | null;
  pendingPeaceDeal: PendingPeaceDeal | null;
  rankings: CountryRankingEntry[] | null;
  notifications: PoliticalNotification[];
  tdebugMode?: boolean;
}

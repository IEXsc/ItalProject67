import test from 'node:test';
import assert from 'node:assert/strict';
import { buildItalyMap, getFormables, REGION_SEEDS } from '../data/italyMapData';
import {
  applyPeaceDeal,
  BUILDING_COSTS,
  calculateDailyEquipmentProduction,
  calculateInitialInfrastructure,
  calculateNationalIndustryIndex,
  calculateRankings,
  calculateTrainingDays,
  canFormNation,
  canQueueBuilding,
  checkCountryCapitulation,
  computeDestroyerScreening,
  computeDivisionStats,
  computeFrontlineProvinces,
  computeSupplyEncirclement,
  createInitialGameState,
  createPlayerFaction,
  declareWar,
  enactFormable,
  evaluateAllianceScore,
  executeConsoleCommand,
  formOrJoinAlliance,
  getAllCurrentWars,
  getCountryGdpOutputMult,
  getCountryTotalGdp,
  getDivisionTemplateLabel,
  getEffectiveCountryIndustry,
  getIdeologyModifiers,
  getInfrastructureBuildSpeedMult,
  getInfrastructureResourceMult,
  getPlayerAlerts,
  getStateEffectiveMultipliers,
  getTerrainModifiers,
  getVisibleNavies,
  getVisibleProvinceIds,
  getWarOverviewSummary,
  getWillingFactionCandidates,
  gridSlotsToUnits,
  leaveAllianceOrFaction,
  MAX_CIVS_PER_BUILDING,
  MAX_INFRASTRUCTURE_TIER,
  refreshDynamicFrontlines,
  resolveNavalCombatExchange,
  runGeneralsLogic,
  startWarJustification,
  stepSimulationDay,
  TOTAL_CAMPAIGN_DAYS,
  triggerStateRebellion,
  UNIT_SPECS,
  unitsToGridSlots,
  WAR_JUSTIFICATION_DAYS,
} from './rules';

test('Italy map has 20 regions, each with at least 3 states and contiguous provinces', () => {
  const map = buildItalyMap();
  assert.equal(REGION_SEEDS.length, 20);
  assert.ok(Object.keys(map.states).length >= 60);
  assert.ok(Object.keys(map.provinces).length >= 180);

  for (const r of REGION_SEEDS) {
    const regStates = Object.values(map.states).filter((s) => s.regionId === r.id);
    assert.ok(regStates.length >= 3, `${r.name} must have at least 3 states`);
    for (const st of regStates) {
      assert.ok(st.provinceIds.length >= 3, `${st.name} must have at least 3 provinces`);
    }
  }
});

test('Balanced starting industry ensures no region has more than 300% of weakest region', () => {
  const map = buildItalyMap();
  const totals = REGION_SEEDS.map((r) => {
    const regStates = Object.values(map.states).filter((s) => s.regionId === r.id);
    return regStates.reduce((acc, s) => acc + s.civs + s.mils + s.docks, 0);
  });
  const minTotal = Math.min(...totals);
  const maxTotal = Math.max(...totals);
  assert.ok(minTotal > 0);
  assert.ok(
    maxTotal <= minTotal * 3,
    `Expected max factories (${maxTotal}) <= 300% of min factories (${minTotal})`
  );
});

test('Every region has at least one sensible formable and Italy requires all states', () => {
  const formables = getFormables();
  const map = buildItalyMap();
  const italy = formables.find((f) => f.id === 'italy')!;
  assert.equal(italy.requiredStateIds.length, map.allStateIds.length);

  for (const r of REGION_SEEDS) {
    const eligible = formables.filter((f) => f.eligibleRegions.includes(r.id));
    assert.ok(eligible.length >= 2, `${r.name} should have regional formable + Italy`);
  }

  const twoSicilies = formables.find((f) => f.id === 'two_sicilies')!;
  assert.equal(twoSicilies.eligibleRegions.includes('piedmont'), false);
  assert.equal(twoSicilies.eligibleRegions.includes('sicily'), true);
});

test('Unit rebalance gives Infantry high org/defense & slow speed, MBT high attack/defense & low org, Motorized high soft & low defense', () => {
  assert.ok(UNIT_SPECS.Infantry.organization > UNIT_SPECS.MBT.organization);
  assert.ok(UNIT_SPECS.Infantry.defense > UNIT_SPECS.Motorized.defense);
  assert.ok(UNIT_SPECS.Infantry.speed < UNIT_SPECS.Motorized.speed);

  assert.ok(UNIT_SPECS.MBT.softAttack > UNIT_SPECS.Infantry.softAttack);
  assert.ok(UNIT_SPECS.MBT.hardAttack > UNIT_SPECS.Infantry.hardAttack);
  assert.ok(UNIT_SPECS.MBT.defense > UNIT_SPECS.Motorized.defense);
  assert.ok(UNIT_SPECS.MBT.organization < UNIT_SPECS.Motorized.organization);

  assert.ok(UNIT_SPECS.Motorized.softAttack > UNIT_SPECS.Infantry.softAttack);
  assert.ok(UNIT_SPECS.Motorized.defense < UNIT_SPECS.Infantry.defense);

  // Distinct equipment requirements
  assert.notEqual(
    UNIT_SPECS.Infantry.equipmentCost.infantryEquipment,
    UNIT_SPECS.Marine.equipmentCost.infantryEquipment
  );
});

test('Infrastructure tiers add +10% resources and +5% building speed up to tier 5', () => {
  assert.equal(getInfrastructureResourceMult(5), 1.5);
  assert.equal(getInfrastructureBuildSpeedMult(5), 1.25);
  assert.equal(getInfrastructureResourceMult(8), 1.5);
  const nii = calculateNationalIndustryIndex(220, 440);
  assert.equal(nii, 0.5);
  const infra = calculateInitialInfrastructure(0.5, nii);
  assert.ok(infra >= 1 && infra <= MAX_INFRASTRUCTURE_TIER);
});

test('Ideologies apply industry vs army trade-offs', () => {
  const farLeft = getIdeologyModifiers('Far-Left');
  const center = getIdeologyModifiers('Center');
  const farRight = getIdeologyModifiers('Far-Right');

  assert.ok(farLeft.factoryOutputMult > center.factoryOutputMult);
  assert.ok(farLeft.armyAttackMult < center.armyAttackMult);
  assert.equal(center.factoryOutputMult, 1);
  assert.equal(center.armyAttackMult, 1);
  assert.ok(farRight.armyAttackMult > center.armyAttackMult);
  assert.ok(farRight.factoryOutputMult < center.factoryOutputMult);
});

test('Terrain and special unit multipliers work accurately', () => {
  const mtnUnits = { Infantry: 0, MBT: 0, Motorized: 0, Marine: 0, Mountaineer: 3 };
  const marineUnits = { Infantry: 0, MBT: 0, Motorized: 0, Marine: 3, Mountaineer: 0 };
  const tankUnits = { Infantry: 0, MBT: 3, Motorized: 0, Marine: 0, Mountaineer: 0 };

  const mtnMod = getTerrainModifiers('Mountains', mtnUnits, false, false);
  assert.equal(mtnMod.defenderDefenseMult, 1.35);
  assert.equal(mtnMod.attackerSoftMult, 2.0);

  const cityMod = getTerrainModifiers('City', tankUnits, false, false);
  assert.equal(cityMod.attackerSoftMult, 0.7);

  const forestMod = getTerrainModifiers('Forest', tankUnits, false, false);
  assert.ok(forestMod.attackerHardMult < 1.0);

  const beachMod = getTerrainModifiers('Beach', marineUnits, false, false);
  assert.equal(beachMod.attackerSoftMult, 2.0);
});

test('Destroyer 5:1 screening lowers hit chance on battleships/carriers by 100%', () => {
  assert.equal(computeDestroyerScreening(5, 1, 0), 1);
  assert.equal(computeDestroyerScreening(10, 1, 1), 1);
  assert.equal(computeDestroyerScreening(2, 1, 0), 0.4);

  const unscreened = resolveNavalCombatExchange(
    {
      id: 'a',
      name: 'A',
      countryId: 'lombardy',
      seaZoneId: 'sea_ligurian',
      targetSeaZoneId: null,
      moveProgress: 0,
      carriers: 1,
      battleships: 1,
      destroyers: 0,
      embarkedFighters: 10,
      embarkedDrones: 10,
      hp: 200,
      maxHp: 200,
    },
    {
      id: 'b',
      name: 'B',
      countryId: 'liguria',
      seaZoneId: 'sea_ligurian',
      targetSeaZoneId: null,
      moveProgress: 0,
      carriers: 0,
      battleships: 1,
      destroyers: 5,
      embarkedFighters: 0,
      embarkedDrones: 0,
      hp: 200,
      maxHp: 200,
    }
  );
  assert.equal(unscreened.defenderScreening, 1);
  assert.ok(unscreened.attackerDamage > unscreened.defenderDamage);
});

test('Core vs Non-Core states scale manpower/industry with compliance and formables core required states', () => {
  const state = createInitialGameState('lombardy');
  const st = state.states['st_genova'];
  assert.equal(getStateEffectiveMultipliers(st, 'liguria').manpowerMult, 1.0);
  assert.equal(getStateEffectiveMultipliers(st, 'liguria').industryMult, 1.0);

  // Annex Genova to Lombardy -> becomes non-core at 0% compliance
  st.ownerId = 'lombardy';
  st.compliance = 0;
  st.resistance = 40;
  const zeroComp = getStateEffectiveMultipliers(st, 'lombardy');
  assert.ok(Math.abs(zeroComp.manpowerMult - 0.01) < 1e-6);
  assert.ok(Math.abs(zeroComp.industryMult - 0.1) < 1e-6);

  // At 100% compliance -> 20% manpower & 80% industry
  st.compliance = 100;
  const fullComp = getStateEffectiveMultipliers(st, 'lombardy');
  assert.ok(Math.abs(fullComp.manpowerMult - 0.2) < 1e-6);
  assert.ok(Math.abs(fullComp.industryMult - 0.8) < 1e-6);

  // Resistance suppression consumes infantry equipment & grows compliance on tick
  state.phase = 'playing';
  st.compliance = 0;
  st.resistance = 40;
  const infProd = state.countries['lombardy'].productionQueue.find(
    (o) => o.kind === 'equipment' && o.itemType === 'infantryEquipment'
  );
  if (infProd) infProd.factoriesAssigned = 0;
  const eqBefore = state.countries['lombardy'].equipment.infantryEquipment;
  stepSimulationDay(state);
  assert.ok(state.countries['lombardy'].equipment.infantryEquipment < eqBefore);
  assert.ok(st.compliance > 0);
  assert.ok(st.resistance < 40);

  // Form Padania -> cores all Padania states
  const padania = getFormables().find((f) => f.id === 'padania')!;
  for (const sid of padania.requiredStateIds) {
    state.states[sid].ownerId = 'lombardy';
    state.states[sid].compliance = 25;
    state.states[sid].resistance = 30;
  }
  assert.equal(enactFormable(state, 'lombardy', padania), true);
  assert.equal(state.states['st_genova'].coreOwnerIds.includes('lombardy'), true);
  assert.equal(state.states['st_genova'].resistance, 0);
  assert.equal(state.states['st_genova'].compliance, 100);
});

test('Victory points capitulation weights capitals/big cities 5, small cities 2, provinces 0.5', () => {
  const state = createInitialGameState('lombardy');
  declareWar(state, 'lombardy', 'liguria');
  const ligProvs = Object.values(state.provinces).filter((p) => p.ownerId === 'liguria');

  const cap = ligProvs.find((p) => p.isCapital)!;
  assert.equal(cap.victoryPoints, 5);
  const ordinary = ligProvs.find((p) => !p.city)!;
  if (ordinary) assert.equal(ordinary.victoryPoints, 0.5);

  const totalVP = ligProvs.reduce((a, p) => a + p.victoryPoints, 0);
  let occupiedVP = 0;
  for (const p of ligProvs) {
    if (occupiedVP / totalVP >= 0.8) break;
    p.controllerId = 'lombardy';
    occupiedVP += p.victoryPoints;
  }

  const res = checkCountryCapitulation(state, 'liguria');
  assert.equal(res.capitulated, true);
  assert.equal(res.mainOccupierId, 'lombardy');

  const ligStates = Object.values(state.states).filter((s) => s.ownerId === 'liguria');
  applyPeaceDeal(
    state,
    'lombardy',
    'liguria',
    ligStates.map((s, idx) => ({
      stateId: s.id,
      action: idx === 0 ? 'annex' : 'puppet_state',
    }))
  );
  assert.equal(state.states[ligStates[0].id].ownerId, 'lombardy');
  assert.equal(state.countries['liguria'].puppetOf, 'lombardy');
});

test('Smart alliance logic: weak nations unite against bigger invader; big rivals with overlapping claims never ally', () => {
  const state = createInitialGameState('sicily');

  // Lombardy & Piedmont are both big Northern powers with overlapping Padania claims -> NEVER ally
  const bigEval = evaluateAllianceScore(state, 'lombardy', 'piedmont');
  assert.equal(bigEval.willing, false);
  assert.ok(bigEval.score <= -50);

  // Two weaker countries (Molise & Basilicata) both invaded by a bigger country (Campania) -> ally!
  state.countries['molise'].ideology = 'Center';
  state.countries['basilicata'].ideology = 'Center';
  declareWar(state, 'campania', 'molise');
  declareWar(state, 'campania', 'basilicata');
  const weakEval = evaluateAllianceScore(state, 'molise', 'basilicata');
  assert.equal(weakEval.willing, true);

  const faction = formOrJoinAlliance(state, 'molise', 'basilicata');
  assert.ok(faction);
  assert.ok(
    faction!.name.endsWith('Pact') ||
      faction!.name.endsWith('Front') ||
      faction!.name.endsWith('Accord')
  );

  const warOverview = getWarOverviewSummary(state, 'molise');
  assert.equal(warOverview.friendlyGroups[0].factionName, faction!.name);
  assert.equal(warOverview.friendlyGroups[0].members.length, 2);
});

test('Encirclement isolates divisions cut off from own/allied capital', () => {
  const state = createInitialGameState('lombardy');
  const divId = Object.keys(state.divisions).find((id) => state.divisions[id].countryId === 'lombardy')!;
  state.divisions[divId].provinceId = 'pr_palermo';
  computeSupplyEncirclement(state);
  assert.equal(state.divisions[divId].isEncircled, true);

  state.countries['lombardy'].allies.push('sicily');
  state.countries['sicily'].allies.push('lombardy');
  computeSupplyEncirclement(state);
  assert.equal(state.divisions[divId].isEncircled, false);
});

test('Fog of War hides foreign units beyond bordered provinces and hides navies outside battle', () => {
  const state = createInitialGameState('lombardy');
  const visible = getVisibleProvinceIds(state, 'lombardy');
  assert.equal(visible.has('pr_milano'), true);
  assert.equal(visible.has('pr_palermo'), false);

  const visibleNavies = getVisibleNavies(state, 'lombardy');
  assert.equal(visibleNavies.some((n) => n.countryId === 'sicily'), false);

  const sicilyNavy = Object.values(state.navies).find((n) => n.countryId === 'sicily')!;
  state.navalBattles['test_nb'] = {
    id: 'test_nb',
    seaZoneId: sicilyNavy.seaZoneId,
    sideACountryId: 'lombardy',
    sideBCountryId: 'sicily',
    progress: 50,
    screeningRatioA: 1,
    screeningRatioB: 1,
  };
  const visibleAfterBattle = getVisibleNavies(state, 'lombardy');
  assert.equal(visibleAfterBattle.some((n) => n.countryId === 'sicily'), true);
});

test('Dynamic frontlines update on border change while backlines stay fixed', () => {
  const state = createInitialGameState('lombardy');
  const gen = Object.values(state.generals).find((g) => g.countryId === 'lombardy')!;
  gen.frontlineTargetCountryId = 'piedmont';
  gen.frontlineProvinces = computeFrontlineProvinces(state, 'lombardy', 'piedmont');
  gen.backlineProvinces = ['pr_milano', 'pr_bergamo'];

  assert.ok(gen.frontlineProvinces.length > 0);
  state.provinces['pr_novara'].controllerId = 'lombardy';
  refreshDynamicFrontlines(state);
  assert.equal(gen.frontlineProvinces.includes('pr_novara'), true);
  assert.deepEqual(gen.backlineProvinces, ['pr_milano', 'pr_bergamo']);
});

test('Construction tracks civsAssigned capped at 20, alerts detect missing training/unused civs, and 2031 triggers ranking', () => {
  const state = createInitialGameState('lombardy');
  state.phase = 'playing';

  const alertsBefore = getPlayerAlerts(state);
  assert.equal(alertsBefore.notTraining, true);
  assert.ok(alertsBefore.unusedCivs > 0);

  // Give Lombardy enough civs or test effective civs cap at 20
  const eff = getEffectiveCountryIndustry(state, 'lombardy');
  assert.ok(eff.civs > 0);

  state.countries['lombardy'].constructionQueue.push({
    id: 'test_build',
    stateId: 'st_milano',
    buildingType: 'mils',
    progress: 0,
    cost: BUILDING_COSTS.mils,
    civsAssigned: 0,
  });
  stepSimulationDay(state);
  const item = state.countries['lombardy'].constructionQueue[0];
  assert.equal(item.civsAssigned, Math.min(MAX_CIVS_PER_BUILDING, eff.civs));
  const expectedMaxPerDay =
    item.civsAssigned *
    1.45 *
    getInfrastructureBuildSpeedMult(state.states['st_milano'].infrastructure) *
    getIdeologyModifiers(state.countries['lombardy'].ideology).buildSpeedMult;
  assert.ok(Math.abs(item.progress - expectedMaxPerDay) < 0.01);

  state.day = TOTAL_CAMPAIGN_DAYS - 1;
  stepSimulationDay(state);
  assert.equal(state.phase, 'gameover');
  const rankings = calculateRankings(state);
  assert.equal(rankings.length, 20);
  assert.ok(rankings[0].score >= rankings[19].score);
});

test('Division composition computes majority unit icon, defense, and stats accurately', () => {
  const divStats = computeDivisionStats({
    Infantry: 1,
    MBT: 3,
    Motorized: 1,
    Marine: 0,
    Mountaineer: 0,
  });
  assert.equal(divStats.majorityUnit, 'MBT');
  assert.equal(divStats.totalUnits, 5);
  assert.ok(divStats.hardAttack > divStats.softAttack * 0.5);
  assert.ok(divStats.defense > 0);
});

test('Map generates varied seeded province shapes, 100+ cities, and unique colors for all formables', () => {
  const mapA = buildItalyMap(111111);
  const mapB = buildItalyMap(222222);
  const countA = Object.keys(mapA.provinces).length;
  const countB = Object.keys(mapB.provinces).length;
  assert.ok(countA >= 180, `Expected >= 180 varied provinces, got ${countA}`);
  assert.ok(countB >= 180, `Expected >= 180 varied provinces, got ${countB}`);
  assert.notEqual(
    JSON.stringify(mapA.provinces['pr_milano'].polygon),
    JSON.stringify(mapB.provinces['pr_milano'].polygon)
  );

  const polyArea = (pts: { x: number; y: number }[]) => {
    let s = 0;
    for (let i = 0; i < pts.length; i++) {
      const a = pts[i];
      const b = pts[(i + 1) % pts.length];
      s += a.x * b.y - b.x * a.y;
    }
    return Math.abs(s) / 2;
  };
  const bolognaArea = polyArea(mapA.provinces['pr_bologna'].polygon);
  const smallerInBigState = Object.values(mapA.provinces).filter(
    (p) => polyArea(p.polygon) < bolognaArea - 0.5 && mapA.states[p.stateId].provinceIds.length > 3
  );
  assert.equal(
    smallerInBigState.length,
    0,
    `No province in >3 province state should be smaller than Bologna (${bolognaArea.toFixed(1)}), found ${smallerInBigState.map((p) => p.id).join(', ')}`
  );

  const citiesCount = Object.values(mapA.provinces).filter((p) => !!p.city).length;
  assert.ok(citiesCount >= 100, `Expected >= 100 cities, got ${citiesCount}`);

  const formables = getFormables();
  const colors = formables.map((f) => f.color);
  assert.equal(
    new Set(colors).size,
    formables.length,
    'Every formable must have a unique color'
  );

  for (const fid of [
    'greater_lombardy',
    'ligurian_maritime_empire',
    'roman_republic',
    'greater_naples',
    'united_italian_isles',
  ]) {
    assert.ok(formables.some((f) => f.id === fid), `Missing formable ${fid}`);
  }
  const lig = formables.find((f) => f.id === 'ligurian_maritime_empire')!;
  assert.ok(lig.requiredStateIds.includes('st_genova'));
  assert.ok(lig.requiredStateIds.includes('st_pisa_lucca'));
  assert.ok(lig.requiredStateIds.includes('st_grosseto'));
  assert.equal(lig.requiredStateIds.includes('st_firenze'), false);
});

test('Nations start with randomized valid ideologies across new games', () => {
  const validIdeologies = new Set(['Far-Left', 'Left', 'Center', 'Right', 'Far-Right']);
  const seenAcrossRuns = new Set<string>();
  for (let i = 0; i < 6; i++) {
    const s = createInitialGameState('lombardy');
    for (const c of Object.values(s.countries)) {
      assert.ok(validIdeologies.has(c.ideology), `Invalid ideology: ${c.ideology}`);
      seenAcrossRuns.add(c.ideology);
    }
  }
  assert.ok(seenAcrossRuns.size >= 3, 'Random starting ideologies should span multiple ideologies');
});

test('Division speed chooses slowest unit, gridSlots round-trip cleanly, and training days scale with size', () => {
  assert.equal(UNIT_SPECS.Infantry.speed, 4.0);
  assert.equal(UNIT_SPECS.Marine.speed, 4.0);
  assert.equal(UNIT_SPECS.Mountaineer.speed, 4.0);
  assert.equal(UNIT_SPECS.MBT.speed, 8.0);
  assert.equal(UNIT_SPECS.Motorized.speed, 12.0);

  const fastStats = computeDivisionStats({
    Infantry: 0,
    MBT: 0,
    Motorized: 3,
    Marine: 0,
    Mountaineer: 0,
  });
  assert.equal(fastStats.speed, 12.0);

  const tankStats = computeDivisionStats({
    Infantry: 0,
    MBT: 2,
    Motorized: 2,
    Marine: 0,
    Mountaineer: 0,
  });
  assert.equal(tankStats.speed, 8.0);

  const mixedSlowStats = computeDivisionStats({
    Infantry: 1,
    MBT: 2,
    Motorized: 3,
    Marine: 0,
    Mountaineer: 0,
  });
  assert.equal(mixedSlowStats.speed, 4.0);

  const slots = unitsToGridSlots({
    Infantry: 2,
    MBT: 1,
    Motorized: 1,
    Marine: 0,
    Mountaineer: 1,
  });
  assert.equal(slots.filter(Boolean).length, 5);
  assert.deepEqual(gridSlotsToUnits(slots), {
    Infantry: 2,
    MBT: 1,
    Motorized: 1,
    Marine: 0,
    Mountaineer: 1,
  });

  const smallDays = calculateTrainingDays({
    Infantry: 2,
    MBT: 0,
    Motorized: 0,
    Marine: 0,
    Mountaineer: 0,
  });
  const bigDays = calculateTrainingDays({
    Infantry: 2,
    MBT: 3,
    Motorized: 2,
    Marine: 0,
    Mountaineer: 0,
  });
  assert.ok(bigDays > smallDays);
});

test('canQueueBuilding prevents queueing infrastructure past tier 5 including queued upgrades', () => {
  const state = createInitialGameState('lombardy');
  const st = state.states['st_milano'];
  st.infrastructure = 3;
  assert.equal(canQueueBuilding(state, 'lombardy', st.id, 'infrastructure'), true);

  state.countries['lombardy'].constructionQueue.push(
    {
      id: 'q1',
      stateId: st.id,
      buildingType: 'infrastructure',
      progress: 0,
      cost: BUILDING_COSTS.infrastructure,
      civsAssigned: 0,
    },
    {
      id: 'q2',
      stateId: st.id,
      buildingType: 'infrastructure',
      progress: 0,
      cost: BUILDING_COSTS.infrastructure,
      civsAssigned: 0,
    }
  );
  assert.equal(canQueueBuilding(state, 'lombardy', st.id, 'infrastructure'), false);
  assert.equal(canQueueBuilding(state, 'lombardy', st.id, 'civs'), true);
});

test('Opposing ideologies never ally, Center can bridge both, leaving faction dissolves cleanly, and non-aligned wars show No Faction', () => {
  const state = createInitialGameState('emilia_romagna');
  state.countries['emilia_romagna'].ideology = 'Left';
  state.countries['veneto'].ideology = 'Right';
  declareWar(state, 'lombardy', 'emilia_romagna');
  declareWar(state, 'lombardy', 'veneto');
  const oppEval = evaluateAllianceScore(state, 'emilia_romagna', 'veneto');
  assert.equal(oppEval.willing, false);
  assert.equal(oppEval.score, -999);

  // Without a faction, War Overview labels them "No Faction"
  const warNoFac = getWarOverviewSummary(state, 'emilia_romagna');
  assert.equal(warNoFac.friendlyGroups[0].factionName, 'No Faction');
  assert.equal(warNoFac.enemyGroups[0].factionName, 'No Faction');

  // Center (umbria) vs Left (tuscany) can ally when both attacked by bigger country
  const s2 = createInitialGameState('umbria');
  s2.countries['umbria'].ideology = 'Center';
  s2.countries['tuscany'].ideology = 'Left';
  declareWar(s2, 'lombardy', 'umbria');
  declareWar(s2, 'lombardy', 'tuscany');
  const centerEval = evaluateAllianceScore(s2, 'umbria', 'tuscany');
  assert.equal(centerEval.willing, true);

  // Form alliance while fighting common invader, then leave once peace is restored
  const fac = formOrJoinAlliance(s2, 'umbria', 'tuscany');
  assert.ok(fac);
  s2.countries['umbria'].atWarWith = [];
  s2.countries['tuscany'].atWarWith = [];
  s2.countries['lombardy'].atWarWith = [];
  assert.equal(leaveAllianceOrFaction(s2, 'umbria'), true);
  assert.equal(s2.countries['umbria'].factionId, null);
  assert.equal(s2.countries['tuscany'].factionId, null);
  assert.equal(Object.keys(s2.factions).length, 0);
});

test('180-day war justification sends warning alert and declares war upon completion', () => {
  const state = createInitialGameState('lombardy');
  state.phase = 'playing';

  const wg = startWarJustification(state, 'piedmont', 'lombardy');
  assert.ok(wg);
  assert.equal(wg!.daysRemaining, WAR_JUSTIFICATION_DAYS);

  const alerts = getPlayerAlerts(state);
  assert.equal(alerts.incomingWarGoals.length, 1);
  assert.equal(alerts.incomingWarGoals[0].attackerId, 'piedmont');

  wg!.daysRemaining = 1;
  stepSimulationDay(state);
  assert.equal(state.countries['lombardy'].atWarWith.includes('piedmont'), true);
  assert.equal(state.pendingWarGoals.length, 0);
});

test('Generals spread stacked divisions across frontline provinces and 80% resistance spawns rebellion', () => {
  const state = createInitialGameState('lombardy');
  const gen = Object.values(state.generals).find((g) => g.countryId === 'lombardy')!;
  gen.frontlineTargetCountryId = 'piedmont';
  gen.frontlineProvinces = computeFrontlineProvinces(state, 'lombardy', 'piedmont');
  assert.ok(gen.frontlineProvinces.length >= 2);

  // Stack all Lombardy divisions onto one frontline province
  const stackPid = gen.frontlineProvinces[0];
  for (const d of Object.values(state.divisions)) {
    if (d.countryId === 'lombardy') {
      d.provinceId = stackPid;
      d.targetProvinceId = null;
    }
  }
  runGeneralsLogic(state);
  const movingDivs = Object.values(state.divisions).filter(
    (d) => d.countryId === 'lombardy' && d.targetProvinceId !== null
  );
  assert.ok(movingDivs.length >= 1, 'Stacked divisions should spread across frontline provinces');

  // 80% resistance rebellion spawns country with 3 divisions and instant war
  const st = state.states['st_genova'];
  st.ownerId = 'lombardy';
  for (const pid of st.provinceIds) {
    state.provinces[pid].ownerId = 'lombardy';
    state.provinces[pid].controllerId = 'lombardy';
  }
  state.countries['liguria'].isEliminated = true;
  for (const [did, d] of Object.entries(state.divisions)) {
    if (d.countryId === 'liguria') delete state.divisions[did];
  }
  st.resistance = 82;
  const rebelId = triggerStateRebellion(state, st);
  assert.ok(rebelId);
  assert.equal(st.ownerId, rebelId);
  assert.equal(state.countries[rebelId!].atWarWith.includes('lombardy'), true);
  const rebelDivs = Object.values(state.divisions).filter((d) => d.countryId === rebelId);
  assert.equal(rebelDivs.length, 3);
});

test('calculateDailyEquipmentProduction matches simulation output and getDivisionTemplateLabel matches templates', () => {
  const state = createInitialGameState('lombardy', 424242);
  state.phase = 'playing';
  const lombardy = state.countries['lombardy'];
  lombardy.ideology = 'Center';
  // Assign 4 mils solely to infantryEquipment so no budget contention occurs
  lombardy.productionQueue = [
    {
      id: 'prod_test_inf',
      kind: 'equipment',
      itemType: 'infantryEquipment',
      factoriesAssigned: 4,
      progress: 0,
    },
  ];
  const beforeInf = lombardy.equipment.infantryEquipment;
  const expectedDaily = calculateDailyEquipmentProduction(state, 'lombardy', 'infantryEquipment', 4);
  assert.ok(expectedDaily > 0);
  assert.equal(calculateDailyEquipmentProduction(state, 'lombardy', 'infantryEquipment', 0), 0);

  // Over 10 days, produced equipment should equal floor(10 * expectedDaily)
  for (let i = 0; i < 10; i++) {
    stepSimulationDay(state);
  }
  const gained = state.countries['lombardy'].equipment.infantryEquipment - beforeInf;
  assert.equal(gained, Math.floor(expectedDaily * 10));

  assert.equal(
    getDivisionTemplateLabel(
      { Infantry: 3, MBT: 0, Motorized: 0, Marine: 0, Mountaineer: 0 },
      lombardy.templates
    ),
    'Divisione Fanteria'
  );
  assert.equal(
    getDivisionTemplateLabel(
      { Infantry: 1, MBT: 2, Motorized: 1, Marine: 0, Mountaineer: 0 },
      lombardy.templates
    ),
    'Divisione Corazzata'
  );
  assert.equal(
    getDivisionTemplateLabel(
      { Infantry: 1, MBT: 0, Motorized: 0, Marine: 2, Mountaineer: 0 },
      lombardy.templates
    ),
    '1 Inf · 2 Mar'
  );
});

test('Capitulation returns controlled foreign provinces to owners and all 20 nations have unique 3-letter tags', () => {
  const state = createInitialGameState('lombardy', 101010);
  const tags = Object.values(state.countries).map((c) => c.tag);
  assert.equal(tags.length, 20);
  assert.equal(new Set(tags).size, 20);
  for (const t of tags) {
    assert.match(t, /^[A-Z]{3}$/);
  }

  // Liguria occupies a Lombardy province while Lombardy occupies Liguria to capitulation
  declareWar(state, 'lombardy', 'liguria');
  const lomProv = Object.values(state.provinces).find((p) => p.ownerId === 'lombardy')!;
  lomProv.controllerId = 'liguria';

  const ligProvs = Object.values(state.provinces).filter((p) => p.ownerId === 'liguria');
  const totalVP = ligProvs.reduce((a, p) => a + p.victoryPoints, 0);
  let occupiedVP = 0;
  for (const p of ligProvs) {
    if (occupiedVP / totalVP >= 0.82) break;
    p.controllerId = 'lombardy';
    occupiedVP += p.victoryPoints;
  }

  state.phase = 'playing';
  stepSimulationDay(state);
  assert.ok(state.pendingPeaceDeal);
  assert.equal(lomProv.controllerId, 'lombardy');
});

test('Spawned player divisions start unassigned and console commands Tdebug, Annex, Tag work cleanly', () => {
  const state = createInitialGameState('lombardy', 202020);
  state.phase = 'playing';
  const beforeDivIds = new Set(Object.keys(state.divisions));
  state.countries['lombardy'].trainingQueue.push({
    id: 'tr_test',
    templateId: 'tpl_inf_lombardy',
    name: 'Nuova Fanteria',
    units: { Infantry: 3, MBT: 0, Motorized: 0, Marine: 0, Mountaineer: 0 },
    targetProvinceId: state.countries['lombardy'].capitalProvinceId,
    daysRemaining: 1,
    totalDays: 14,
  });
  stepSimulationDay(state);
  const spawned = Object.values(state.divisions).find(
    (d) => d.countryId === 'lombardy' && !beforeDivIds.has(d.id)
  );
  assert.ok(spawned, 'Trained division should spawn');
  assert.equal(spawned!.generalId, null, 'Player spawned division should have no general assigned');

  const tdebugToggle = executeConsoleCommand(state, 'Tdebug');
  assert.equal(tdebugToggle.ok, true);
  assert.equal(state.tdebugMode, true);
  assert.ok(tdebugToggle.lines.some((l) => l.includes('[LOM]')));

  const tdebugPie = executeConsoleCommand(state, 'Tdebug PIE');
  assert.equal(tdebugPie.ok, true);
  assert.ok(tdebugPie.lines.some((l) => l.includes('[PIE]')));

  const tagVen = executeConsoleCommand(state, 'Tag VEN');
  assert.equal(tagVen.ok, true);
  assert.equal(tagVen.switchedTag, true);
  assert.equal(state.playerCountryId, 'veneto');

  const annexLom = executeConsoleCommand(state, 'Annex LOM');
  assert.equal(annexLom.ok, true);
  assert.equal(state.countries['lombardy'].isEliminated, true);
  assert.equal(state.states['st_milano'].ownerId, 'veneto');
});

test('Create Faction requires willing member, Current Wars tracks wars, and GDP correlates with buildings and output', () => {
  const state = createInitialGameState('molise', 303030);
  state.countries['molise'].ideology = 'Center';
  state.countries['basilicata'].ideology = 'Center';

  // At peace with no threat, Molise has no willing faction partner
  assert.equal(getWillingFactionCandidates(state, 'molise').length, 0);
  assert.equal(createPlayerFaction(state, 'molise'), null);

  // Attacked by Campania -> Basilicata is willing to join a faction
  declareWar(state, 'campania', 'molise');
  declareWar(state, 'campania', 'basilicata');
  const willing = getWillingFactionCandidates(state, 'molise');
  assert.ok(willing.length >= 1);
  const fac = createPlayerFaction(state, 'molise', 'Southern Defense');
  assert.ok(fac);
  assert.equal(fac!.name, 'Southern Defense');
  assert.equal(fac!.leaderId, 'molise');

  const wars = getAllCurrentWars(state);
  assert.ok(wars.length >= 1);
  assert.ok(wars.some((w) => w.sideA.some((p) => p.tag === 'CAM') || w.sideB.some((p) => p.tag === 'CAM')));

  // GDP correlates with completed buildings and factory daily output
  const s2 = createInitialGameState('lombardy', 404040);
  s2.phase = 'playing';
  const beforeGdp = getCountryTotalGdp(s2, 'lombardy');
  const beforeMult = getCountryGdpOutputMult(s2, 'lombardy');
  const beforeProd = calculateDailyEquipmentProduction(s2, 'lombardy', 'infantryEquipment', 4);
  s2.states['st_milano'].gdpBillions += 200;
  assert.ok(getCountryTotalGdp(s2, 'lombardy') > beforeGdp);
  assert.ok(getCountryGdpOutputMult(s2, 'lombardy') > beforeMult);
  assert.ok(calculateDailyEquipmentProduction(s2, 'lombardy', 'infantryEquipment', 4) > beforeProd);

  const milanoBefore = s2.states['st_milano'].gdpBillions;
  s2.countries['lombardy'].constructionQueue.push({
    id: 'gdp_build_test',
    stateId: 'st_milano',
    buildingType: 'civs',
    progress: BUILDING_COSTS.civs - 1,
    cost: BUILDING_COSTS.civs,
    civsAssigned: 10,
  });
  stepSimulationDay(s2);
  assert.ok(s2.states['st_milano'].gdpBillions > milanoBefore);
});

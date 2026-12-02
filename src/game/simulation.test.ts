import { describe, expect, it } from "vitest";
import {
  buyAnimal,
  buyFeed,
  calculateMilkPricePerLiter,
  claimAmbassadorGift,
  clearObstacle,
  collectAllCrafts,
  collectRoadsideCrate,
  collectVanReward,
  computeMilkOutput,
  configureHelper,
  createInitialGameState,
  feedAnimal,
  feedCalfStarter,
  fulfillOrder,
  getEffectiveFeedCost,
  getKapilaShopLevel,
  graduateCalf,
  harvestCrop,
  hireHelper,
  isTileUnlocked,
  listRoadsideCrate,
  milkAnimal,
  moveBuilding,
  placeBuilding,
  plantCrop,
  queueCraft,
  respondVisitor,
  sellRawMilk,
  startBreeding,
  tickSimulation,
  trashOrder,
  unlockExpansionZone,
  upgradeHelper,
  upgradeKapilaShop,
  upgradeStorage,
} from "./simulation";

describe("Milkopur by Kapila Milkomore full Hay Day simulation", () => {
  it("Milkomore 6000 and 8000 produce strictly more liters and fat% than Green Chara", () => {
    const base = createInitialGameState();
    const gauri = base.animals.find((a) => a.id === "ani_1")!;
    const charaOut = computeMilkOutput(gauri, "chara", "sunny", false);
    const m6000Out = computeMilkOutput(gauri, "milkomore_6000", "sunny", false);
    const m8000Out = computeMilkOutput(gauri, "milkomore_8000", "sunny", false);

    expect(m6000Out.liters).toBeGreaterThan(charaOut.liters);
    expect(m6000Out.fat).toBeGreaterThan(charaOut.fat);
    expect(m8000Out.liters).toBeGreaterThan(m6000Out.liters);
    expect(m8000Out.fat).toBeGreaterThan(m6000Out.fat);
  });

  it("Buffalo Special boosts Murrah Buffalo fat more than HF Cow", () => {
    const base = createInitialGameState();
    const murrah = base.animals.find((a) => a.breed === "murrah")!;
    const hf = { ...murrah, id: "hf_test", breed: "hf" as const };

    const murrahOut = computeMilkOutput(murrah, "buffalo_special", "sunny", false);
    const hfOut = computeMilkOutput(hf, "buffalo_special", "sunny", false);

    expect(murrahOut.fat).toBeGreaterThan(hfOut.fat);
    expect(murrahOut.fat - 7.2).toBeCloseTo(2.4, 1);
  });

  it("Heatwave reduces milk yield unless protected by Sheetal Pellet", () => {
    const base = createInitialGameState();
    const gauri = base.animals.find((a) => a.id === "ani_1")!;
    const sunnyChara = computeMilkOutput(gauri, "chara", "sunny", false);
    const heatChara = computeMilkOutput(gauri, "chara", "heatwave", false);
    const sunnySheetal = computeMilkOutput(gauri, "sheetal_pellet", "sunny", false);
    const heatSheetal = computeMilkOutput(gauri, "sheetal_pellet", "heatwave", false);

    expect(heatChara.liters).toBeLessThan(sunnyChara.liters);
    expect(heatSheetal.liters).toBe(sunnySheetal.liters);
  });

  it("4-Crop planting & harvesting works with Silo capacity upgrade", () => {
    let state = createInitialGameState();
    const harv = harvestCrop(state, "b_plot_1");
    expect(harv.ok).toBe(true);
    state = harv.state;
    expect(state.feeds.chara).toBe(6);

    const planted = plantCrop(state, "b_plot_5", "clover");
    expect(planted.ok).toBe(true);
    state = planted.state;

    for (let i = 0; i < 70; i++) {
      state = tickSimulation(state, 0.25);
    }
    const harvClover = harvestCrop(state, "b_plot_5");
    expect(harvClover.ok).toBe(true);
    expect(harvClover.state.crops.clover).toBe(2);

    const upSilo = upgradeStorage(harvClover.state, "silo");
    expect(upSilo.ok).toBe(true);
    expect(upSilo.state.siloCap).toBe(65);
  });

  it("Dairy Creamery queues, crafts, and collects Pedha & Dahi", () => {
    let state = createInitialGameState();
    state = milkAnimal(state, "ani_2").state;
    const queued = queueCraft(state, "dahi");
    expect(queued.ok).toBe(true);
    state = queued.state;

    for (let i = 0; i < 40; i++) {
      state = tickSimulation(state, 0.25);
    }
    expect(state.readyCrafts).toEqual(["dahi"]);

    const collected = collectAllCrafts(state);
    expect(collected.ok).toBe(true);
    expect(collected.state.dairyGoods.dahi).toBe(1);
  });

  it("Corkboard Order dispatches Milk Van and returns with collectable reward", () => {
    let state = createInitialGameState();
    state = milkAnimal(state, "ani_2").state;
    const ord = state.orders[0]; // Ramesh Halwai 18L milk
    const sent = fulfillOrder(state, ord.id);
    expect(sent.ok).toBe(true);
    state = sent.state;
    expect(state.milkVan.phase).toBe("departing");

    // Simulate 5s trip
    for (let i = 0; i < 24; i++) {
      state = tickSimulation(state, 0.25);
    }
    expect(state.milkVan.phase).toBe("arrived_reward");

    const prevCoins = state.coins;
    const collected = collectVanReward(state);
    expect(collected.ok).toBe(true);
    expect(collected.state.coins).toBe(prevCoins + ord.rewardCoins);
    expect(collected.state.milkVan.phase).toBe("idle");

    const trashed = trashOrder(collected.state, collected.state.orders[1].id);
    expect(trashed.state.orders[1].refreshCooldownSec).toBe(8);
  });

  it("Roadside Shop lists item, sells to AI buyer, and collects coins", () => {
    let state = createInitialGameState();
    const listed = listRoadsideCrate(state, 0, "crop", "wheat", 2, "fair");
    expect(listed.ok).toBe(true);
    state = listed.state;
    expect(state.roadsideCrates[0].status).toBe("listed");

    for (let i = 0; i < 40; i++) {
      state = tickSimulation(state, 0.25);
    }
    expect(state.roadsideCrates[0].status).toBe("sold");

    const beforeCoins = state.coins;
    const col = collectRoadsideCrate(state, 0);
    expect(col.ok).toBe(true);
    expect(col.state.coins).toBeGreaterThan(beforeCoins);
    expect(col.state.roadsideCrates[0].status).toBe("empty");
  });

  it("Farm Visitor walks in, accepts trade, and walks out", () => {
    let state = createInitialGameState();
    // Starter visitor asks for 2 chara for ₹95
    for (let i = 0; i < 10; i++) {
      state = tickSimulation(state, 0.25);
    }
    const beforeCoins = state.coins;
    const res = respondVisitor(state, true);
    expect(res.ok).toBe(true);
    expect(res.state.coins).toBe(beforeCoins + 95);
    expect(res.state.visitor?.phase).toBe("walking_out");
  });

  it("Moving buildings and clearing obstacles work cleanly", () => {
    let state = createInitialGameState();
    const moved = moveBuilding(state, "b_neem_1", 12, 5);
    expect(moved.ok).toBe(true);
    state = moved.state;
    expect(state.buildings.find((b) => b.id === "b_neem_1")?.row).toBe(12);

    const cleared = clearObstacle(state, "obs_1");
    expect(cleared.ok).toBe(true);
    state = cleared.state;
    const built = placeBuilding(state, "deco_marigold", 8, 5);
    expect(built.ok).toBe(true);
  });

  it("Raw milk sale price increases with higher Fat%", () => {
    const lowFatPrice = calculateMilkPricePerLiter(4.0, false);
    const highFatPrice = calculateMilkPricePerLiter(8.5, false);
    const stallBonusPrice = calculateMilkPricePerLiter(8.5, true);

    expect(highFatPrice).toBeGreaterThan(lowFatPrice);
    expect(stallBonusPrice).toBeGreaterThan(highFatPrice);

    const state = createInitialGameState();
    const milked = milkAnimal(state, "ani_2").state;
    const sold = sellRawMilk(milked);
    expect(sold.ok).toBe(true);
    expect(sold.state.coins).toBeGreaterThan(state.coins);
  });

  it("Breeding + 2x Milkomore Calf Starter + graduation yields a Champion adult", () => {
    let state = createInitialGameState();
    const shedRes = placeBuilding(state, "shed", 11, 12);
    expect(shedRes.ok).toBe(true);
    state = shedRes.state;
    const newShed = state.buildings.find((b) => b.row === 11 && b.col === 12)!;

    const breedRes = startBreeding(state, "b_nursery_1", "gir", true);
    expect(breedRes.ok).toBe(true);
    state = breedRes.state;

    for (let i = 0; i < 60; i++) {
      state = tickSimulation(state, 0.25);
    }
    expect(state.calves.length).toBe(1);
    const calfId = state.calves[0].id;

    state = feedCalfStarter(state, calfId).state;
    state = feedCalfStarter(state, calfId).state;
    expect(state.calves[0].stage).toBe(2);
    expect(state.calves[0].isChampionCandidate).toBe(true);

    const grad = graduateCalf(state, calfId, newShed.id);
    expect(grad.ok).toBe(true);
    const adult = grad.state.animals.find((a) => a.shedId === newShed.id)!;
    expect(adult.isChampion).toBe(true);
    expect(adult.bonusYieldPct).toBe(20);
    expect(adult.bonusFatPct).toBe(0.8);
  });

  it("Feeding and buying cattle update inventory and shed occupancy", () => {
    let state = createInitialGameState();
    const fed = feedAnimal(state, "ani_1", "milkomore_6000");
    expect(fed.ok).toBe(true);
    expect(fed.state.feeds.milkomore_6000).toBe(1);

    const shed2 = placeBuilding(fed.state, "shed", 11, 13).state;
    const newShed = shed2.buildings.find((b) => b.row === 11 && b.col === 13)!;
    const bought = buyAnimal(shed2, "hf", newShed.id);
    expect(bought.ok).toBe(true);
    expect(bought.state.animals.some((a) => a.breed === "hf")).toBe(true);
  });

  it("Hiring Raju Dairy Helper auto-collects ready milk and auto-feeds hungry cattle", () => {
    let state = createInitialGameState();
    const hired = hireHelper(state);
    expect(hired.ok).toBe(true);
    state = hired.state;
    expect(state.helper.hired).toBe(true);
    expect(state.coins).toBe(700);

    // Tick enough seconds for Raju to walk to Shed (12,8), milk Lakshmi, and feed Gauri
    for (let i = 0; i < 45; i++) {
      state = tickSimulation(state, 0.25);
    }

    expect(state.helper.totalMilkedByHelper).toBeGreaterThanOrEqual(1);
    expect(state.milkLiters).toBeGreaterThan(20);
    expect(state.helper.totalFedByHelper).toBeGreaterThanOrEqual(1);

    const gauri = state.animals.find((a) => a.id === "ani_1")!;
    expect(gauri.activeFeed).toBe("milkomore_10000");
  });

  it("Helper configuration toggles and Lv.2 upgrade work cleanly", () => {
    let state = hireHelper(createInitialGameState()).state;
    state = configureHelper(state, {
      autoMilk: false,
      preferredFeed: "milkomore_6000",
    }).state;
    expect(state.helper.autoMilk).toBe(false);
    expect(state.helper.preferredFeed).toBe("milkomore_6000");

    state.coins = 1000;
    const up = upgradeHelper(state);
    expect(up.ok).toBe(true);
    expect(up.state.helper.level).toBe(2);
  });

  it("Milkomore 10000 produces strictly more milk & fat than Milkomore 8000", () => {
    const base = createInitialGameState();
    const gauri = base.animals.find((a) => a.id === "ani_1")!;
    const out8000 = computeMilkOutput(gauri, "milkomore_8000", "sunny", false);
    const out10000 = computeMilkOutput(gauri, "milkomore_10000", "sunny", false);

    expect(out10000.liters).toBeGreaterThan(out8000.liters);
    expect(out10000.fat).toBeGreaterThan(out8000.fat);
  });

  it("Farm Expansion blocks building on locked zones and unlocks tiles on purchase", () => {
    let state = createInitialGameState();
    expect(isTileUnlocked(state, 10, 2)).toBe(false);
    const blocked = placeBuilding(state, "fodder_plot", 10, 2);
    expect(blocked.ok).toBe(false);

    const exp = unlockExpansionZone(state, "west_meadow");
    expect(exp.ok).toBe(true);
    state = exp.state;
    expect(isTileUnlocked(state, 10, 2)).toBe(true);

    const placed = placeBuilding(state, "fodder_plot", 10, 2);
    expect(placed.ok).toBe(true);
  });

  it("Upgrading Kapila Milkomore Shop applies 10%/20% discounts and Lv.3 bonus sack", () => {
    let state = createInitialGameState();
    state.coins = 5000;
    expect(getKapilaShopLevel(state)).toBe(1);
    const baseCost = getEffectiveFeedCost(state, "milkomore_6000", 1);
    expect(baseCost).toBe(110);

    state = upgradeKapilaShop(state).state;
    expect(getKapilaShopLevel(state)).toBe(2);
    expect(getEffectiveFeedCost(state, "milkomore_6000", 1)).toBe(99);

    state = upgradeKapilaShop(state).state;
    expect(getKapilaShopLevel(state)).toBe(3);
    expect(getEffectiveFeedCost(state, "milkomore_6000", 1)).toBe(88);

    const beforeQty = state.feeds.milkomore_6000;
    state = buyFeed(state, "milkomore_6000", 3).state;
    // Lv.3 grants +1 FREE bonus sack when buying 3
    expect(state.feeds.milkomore_6000).toBe(beforeQty + 4);
  });

  it("Sanjay Dutt Brand Ambassador gift grants coins, free Milkomore bag, and enforces cooldown", () => {
    let state = createInitialGameState();
    const prevCoins = state.coins;
    const claimed = claimAmbassadorGift(state);
    expect(claimed.ok).toBe(true);
    state = claimed.state;
    expect(state.coins).toBe(prevCoins + 100);
    expect(state.totalAmbassadorVisits).toBe(1);
    expect(state.ambassadorGiftCooldownSec).toBeGreaterThan(0);

    const retry = claimAmbassadorGift(state);
    expect(retry.ok).toBe(false);
  });
});

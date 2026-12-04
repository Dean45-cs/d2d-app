import assert from "node:assert/strict";
import { test } from "node:test";
import {
  PRICE_STORIES,
  factorText,
  historyFacts,
  householdCosts,
  outOfTen,
  roundTen,
  switchersPerDay,
} from "../../src/lib/price-story";

test("Strom: 2000 bis heute – Faktor, Jahre mit Anstieg, Schnitt pro Jahr", () => {
  const facts = historyFacts(PRICE_STORIES.STROM.history);
  assert.equal(facts.first.year, 2000);
  assert.equal(factorText(facts.factor), "2,7×");
  // 2001-2014 und 2016-2023 teurer, 2015 und 2024-2026 guenstiger.
  assert.equal(facts.years, 26);
  assert.equal(facts.rises, 22);
  assert.equal(Math.round(facts.perYear * 10) / 10, 3.9);
  assert.equal(facts.peak.year, 2023);
});

test("Gas: seit 2020 verdoppelt, in 5 von 6 Jahren teurer", () => {
  const facts = historyFacts(PRICE_STORIES.GAS.history);
  assert.equal(factorText(facts.factor), "2,0×");
  assert.equal(facts.rises, 5);
  assert.equal(facts.years, 6);
});

test("Reihen sind lueckenlos und aufsteigend", () => {
  for (const story of Object.values(PRICE_STORIES)) {
    story.history.forEach((point, i) => {
      if (i > 0) assert.equal(point.year, story.history[i - 1].year + 1, `${story.name} ${point.year}`);
      assert.ok(point.ct > 0 && point.ct < 100);
    });
    assert.ok(story.households.some((h) => h.key === story.defaultHousehold));
  }
});

test("Musterhaushalt Strom 3.500 kWh: Grundversorgung nach +8 % gegen Neukundentarif", () => {
  const costs = householdCosts(PRICE_STORIES.STROM, 3500);
  assert.equal(costs.basicNow, 1414); // 40,4 ct
  assert.equal(costs.basicAfter, 1527); // 43,632 ct
  assert.equal(costs.fresh, 1155); // 33,0 ct
  assert.equal(costs.increase, 113);
  assert.equal(costs.saving, 372);
  assert.equal(roundTen(costs.saving), 370);
});

test("Gas 20.000 kWh: Ersparnis nur gegen den Preis nach der Erhoehung", () => {
  const costs = householdCosts(PRICE_STORIES.GAS, 20000);
  assert.equal(costs.basicNow, 2720);
  assert.equal(costs.basicAfter, 3101);
  assert.equal(costs.fresh, 2800);
  assert.equal(costs.increase, 381);
  assert.equal(costs.saving, 301);
});

test("Sozialer Beweis: abgerundet, nie mehr versprechen", () => {
  assert.equal(outOfTen(0.8), 8);
  assert.equal(outOfTen(0.84), 8);
  assert.equal(outOfTen(0.79), 7);
  assert.equal(outOfTen(1.2), 10);
  assert.equal(switchersPerDay(PRICE_STORIES.STROM), 19000);
  assert.equal(switchersPerDay(PRICE_STORIES.GAS), 6000);
});

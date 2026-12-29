const test = require("node:test");
const assert = require("node:assert/strict");
const { cohort, sampleEvents } = require("./model.js");

const join = (member, day) => ({ member, day, type: "join" });
const action = (member, day) => ({ member, day, type: "action" });

test("the sample matures in three batches without counting pending members as losses", () => {
  const events = sampleEvents();
  for (const [asOf, mature, activated, retained, rate] of [
    [29, 0, 0, 0, null],
    [30, 50, 20, 10, 0.2],
    [40, 100, 60, 40, 0.4],
    [60, 150, 90, 60, 0.4],
  ]) {
    assert.deepEqual(cohort(events, asOf), {
      joins: 150,
      pending: 150 - mature,
      mature,
      activated,
      retained,
      rate,
    });
  }
});

test("first join wins regardless of event order, with future joins and unjoined actors excluded", () => {
  const events = [
    action("a", 34),
    join("a", 20),
    action("a", 10),
    join("a", 10),
    join("a", 10),
    join("b", 41),
    action("b", 35),
    action("c", 2),
    join("d", 40),
  ];
  const expected = { joins: 2, pending: 1, mature: 1, activated: 1, retained: 1, rate: 1 };
  assert.deepEqual(cohort(events, 40), expected);
  assert.deepEqual(cohort(events.reverse(), 40), expected);
});

test("a return needs a separate action day and must fall on days 24 through 30 after joining", () => {
  for (const [ages, activated, retained] of [
    [[-1, 31], 0, 0],
    [[0, 23], 1, 0],
    [[24, 24], 1, 0],
    [[-1, 30], 1, 0],
    [[0, 24], 1, 1],
    [[24, 30], 1, 1],
    [[0, 2, 30], 1, 1],
  ]) {
    const events = [join("a", 5), ...ages.map((age) => action("a", 5 + age))];
    assert.deepEqual(
      cohort(events, 40),
      {
        joins: 1,
        pending: 0,
        mature: 1,
        activated,
        retained,
        rate: retained,
      },
      JSON.stringify(ages),
    );
  }
});

test("no joins means no rate, and malformed inputs fail explicitly", () => {
  assert.deepEqual(cohort([], 0), {
    joins: 0,
    pending: 0,
    mature: 0,
    activated: 0,
    retained: 0,
    rate: null,
  });
  assert.throws(() => cohort([], -1), RangeError);
  assert.throws(() => cohort(null, 0), TypeError);
  for (const event of [
    null,
    join("", 1),
    action("a", 0.5),
    join("a", -1),
    { member: "a", day: 0, type: "exit" },
  ]) {
    assert.throws(() => cohort([event], 30), TypeError);
  }
});

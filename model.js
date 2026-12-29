// Days are integers relative to the campaign start. The as-of day is inclusive.
function cohort(events, asOf) {
  const validDay = (day) => Number.isSafeInteger(day) && day >= 0;
  if (!Array.isArray(events)) throw new TypeError("Expected an array of events");
  if (!validDay(asOf)) throw new RangeError("Expected a non-negative integer asOf day");

  // Collect first so late-arriving joins and out-of-order actions give the same result.
  const members = new Map();
  for (const event of events) {
    const { member, day, type } = event ?? {};
    if (
      typeof member !== "string" ||
      !member.trim() ||
      !validDay(day) ||
      (type !== "join" && type !== "action")
    ) {
      throw new TypeError(
        "Each event needs a member, a non-negative integer day and a join or action type",
      );
    }
    if (day > asOf) continue;
    if (!members.has(member)) members.set(member, { joined: Infinity, actions: new Set() });
    const person = members.get(member);
    if (type === "join") person.joined = Math.min(person.joined, day);
    else person.actions.add(day);
  }

  let joins = 0;
  let mature = 0;
  let activated = 0;
  let retained = 0;
  for (const { joined, actions } of members.values()) {
    if (joined === Infinity) continue;
    joins++;
    if (asOf - joined < 30) continue;
    mature++;
    let activeDays = 0;
    let inFinalWeek = false;
    for (const day of actions) {
      const age = day - joined;
      if (age < 0 || age > 30) continue;
      activeDays++;
      if (age >= 24) inFinalWeek = true;
    }
    if (activeDays) activated++;
    // With at least two distinct days, the latest one is a return visit.
    if (activeDays >= 2 && inFinalWeek) retained++;
  }
  return {
    joins,
    pending: joins - mature,
    mature,
    activated,
    retained,
    rate: mature ? retained / mature : null,
  };
}

function sampleEvents() {
  const events = [];
  for (const [joined, activated, retained] of [
    [0, 20, 10],
    [10, 40, 30],
    [20, 30, 20],
  ]) {
    for (let i = 0; i < 50; i++) {
      const member = `sample-${joined}-${i}`;
      events.push({ member, day: joined, type: "join" });
      if (i < activated) events.push({ member, day: joined + 1 + (i % 7), type: "action" });
      if (i < retained) events.push({ member, day: joined + 24 + (i % 7), type: "action" });
    }
  }
  return events;
}

if (typeof module !== "undefined") module.exports = { cohort, sampleEvents };

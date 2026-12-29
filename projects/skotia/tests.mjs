import test from "node:test";
import assert from "node:assert/strict";
import coreEngine from "./engine.js";
const {
  members,
  commonSlots,
  intervals,
  dayStats,
  statusAt,
  next,
  monday,
  report,
} = coreEngine;
const week = "2027-01-04";
const block = (owner, s = 540, m = 180, kind = "free", date = week) => ({
  owner,
  s,
  m,
  kind,
  date,
});
const core = members.map((p) => block(p));
const slots = (items, people = members) =>
  commonSlots(items, people, week, 60).map((x) => x.s);
test("Unposted hours stay unknown. Only selected people affect shared time", () => {
  assert.equal(statusAt(core.slice(1), "Alex", 555), "unknown");
  assert.deepEqual(slots(core.slice(1)), []);
  assert.deepEqual(
    slots(core.slice(1), ["Jamie", "Riley"]),
    [540, 555, 570, 585, 600, 615, 630, 645, 660],
  );
  assert.deepEqual(intervals(core, []), []);
});
test("A busy or named block overrides free time only for the affected person", () => {
  for (const kind of ["busy", "named"]) {
    const items = [...core, block("Alex", 600, 60, kind)];
    assert.deepEqual(slots(items), [540, 660]);
    assert.equal(slots(items, ["Jamie", "Riley"]).length, 9);
    assert.equal(statusAt(items, "Alex", 660), "free");
    assert.equal(statusAt(items, "Alex", 720), "unknown");
  }
});
test("Proposed meetings reserve time for invitees unless declined", () => {
  const items = [
    ...core,
    {
      ...block("Jamie", 540, 90, "meeting"),
      people: ["Alex", "Jamie"],
      votes: { Alex: "Pending", Jamie: "Yes" },
    },
  ];
  assert.equal(statusAt(items, "Riley", 540), "free");
  assert.equal(slots(items)[0], 630);
  items.at(-1).votes.Alex = "No";
  assert.equal(statusAt(items, "Alex", 540), "free");
  assert.equal(statusAt(items, "Jamie", 540), "busy");
});
test("Continuous windows can span adjacent entries, never a gap", () => {
  assert.deepEqual(
    slots([block("Jamie", 600, 30), block("Jamie", 630, 30)], ["Jamie"]),
    [600],
  );
  assert.deepEqual(
    slots([block("Jamie", 600, 30), block("Jamie", 645, 30)], ["Jamie"]),
    [],
  );
});
test("Week boundaries and separate project totals", () => {
  assert.equal(monday("2027-01-03"), "2026-12-28");
  assert.equal(next("2026-12-31"), "2027-01-01");
  assert.deepEqual(
    dayStats(
      [
        ...core,
        block("Jamie", 0, 45, "log"),
        block("Alex", 0, 20, "log"),
        block("Jamie", 0, 30, "log", next(week, 7)),
      ],
      week,
      "Jamie",
    ),
    { total: 75, week: 45 },
  );
});

const people = ["Alex", "Jamie", "Riley"];
function log(date, owner, m, category = "RTL design") {
  return { kind: "log", date, owner, m, category };
}
const rows = [
  log("2026-12-31", "Alex", 90),
  log("2027-01-01", "Jamie", 120),
  log("2027-01-31", "Riley", 60, "Verification"),
  log("2027-02-01", "Alex", 80),
  { ...log("2027-01-01", "Jamie", 200), kind: "meeting" },
];
test("Calendar month separates previous December and next February, including partial weeks", () => {
  const a = report(rows, people, "month", "2027-01-12");
  assert.equal(a.minutes, 180);
  assert.equal(a.previous, 90);
  assert.equal(a.lifetime, 350);
  assert.deepEqual(a.activity, [
    ["RTL design", 120],
    ["Verification", 60],
  ]);
  assert.deepEqual(
    a.parts.map((x) => x.m),
    [120, 0, 0, 0, 60],
  );
  assert.equal(a.days, 2);
  assert.equal(Math.round(a.perPerson[1].pct), 67);
});
test("Monday weeks cross years, changing filters recalculates contribution percentages", () => {
  const a = report(rows, people, "week", "2027-01-01");
  assert.equal(a.minutes, 210);
  assert.equal(a.parts.length, 7);
  const b = report(rows, ["Jamie"], "all", "2027-01-10");
  assert.equal(b.minutes, 120);
  assert.equal(b.perPerson[0].pct, 100);
  assert.equal(report(rows, people, "all", "2027-01-10").parts.length, 3);
});
test("Leap day and zero-entry month", () => {
  const r = [log("2028-02-29", "Alex", 25)];
  const a = report(r, people, "month", "2028-03-01");
  assert.equal(a.minutes, 0);
  assert.equal(a.previous, 25);
  assert.equal(a.perPerson[0].pct, 0);
});

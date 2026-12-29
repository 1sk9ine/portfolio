// Shared by the scheduling experiment, offline demo and regression tests.
const WeeklineCore = (() => {
  const members = ["Alex", "Jamie", "Riley"];
  function next(date, n = 1) {
    const d = new Date(date + "T12:00:00Z");
    d.setUTCDate(d.getUTCDate() + n);
    return d.toISOString().slice(0, 10);
  }
  function monday(date) {
    return next(date, -((new Date(date + "T12:00:00Z").getUTCDay() + 6) % 7));
  }
  function statusAt(events, who, t) {
    let yes = false;
    for (const e of events) {
      if (e.s > t || e.s + e.m <= t) continue;
      if (
        e.kind === "meeting" &&
        e.people.includes(who) &&
        e.votes[who] !== "No"
      )
        return "busy";
      if (e.owner !== who) continue;
      if (e.kind === "busy" || e.kind === "named") return "busy";
      if (e.kind === "free") yes = true;
    }
    return yes ? "free" : "unknown";
  }
  // Endpoints are half-open. Explicit busy times and pending meetings take priority.
  function intervals(events, people) {
    if (!people.length) return [];
    const edges = [
        ...new Set([0, 1440, ...events.flatMap((e) => [e.s, e.s + e.m])]),
      ].sort((a, b) => a - b),
      out = [];
    for (let i = 1; i < edges.length; i++) {
      const s = edges[i - 1],
        m = edges[i] - s,
        states = people.map((p) => statusAt(events, p, s));
      const type = states.includes("busy")
        ? "busy"
        : states.every((x) => x === "free")
          ? "free"
          : "unknown";
      if (out.at(-1)?.type === type) out.at(-1).m += m;
      else out.push({ s, m, type });
    }
    return out;
  }
  function commonSlots(events, people, week, duration, lo = 0, hi = 1440) {
    const slots = [];
    for (let i = 0; i < 7; i++) {
      const date = next(week, i),
        items = events.filter((e) => e.date === date);
      for (const it of intervals(items, people)) {
        if (it.type !== "free") continue;
        for (
          let s = Math.max(lo, it.s);
          s + duration <= Math.min(hi, it.s + it.m);
          s += 15
        )
          slots.push({ date, s, m: duration });
      }
    }
    return slots;
  }
  function dayStats(rows, week, who) {
    const mine = rows.filter((e) => e.owner === who && e.kind === "log");
    const sum = (es) => es.reduce((n, e) => n + e.m, 0);
    return {
      total: sum(mine),
      week: sum(mine.filter((e) => e.date >= week && e.date <= next(week, 6))),
    };
  }

  // Date-only calendar periods are half-open. This keeps totals independent
  // of the browser's local time zone and of daylight saving transitions.
  function monthStart(date, offset = 0) {
    const d = new Date(date.slice(0, 7) + "-01T12:00:00Z");
    d.setUTCMonth(d.getUTCMonth() + offset);
    return d.toISOString().slice(0, 10);
  }
  function windowFor(mode, anchor) {
    if (mode === "all")
      return { from: "2000-01-01", until: "2100-01-01", before: null };
    if (mode === "month")
      return {
        from: monthStart(anchor),
        until: monthStart(anchor, 1),
        before: monthStart(anchor, -1),
      };
    const from = monday(anchor);
    return { from, until: next(from, 7), before: next(from, -7) };
  }
  const within = (e, w) => e.date >= w.from && e.date < w.until;
  const sum = (a) => a.reduce((s, e) => s + e.m, 0);
  function report(rows, people, mode, anchor) {
    const w = windowFor(mode, anchor);
    const logs = rows.filter(
      (e) => e.kind === "log" && people.includes(e.owner),
    );
    const current = logs.filter((e) => within(e, w));
    const prev = w.before
      ? logs.filter((e) => e.date >= w.before && e.date < w.from)
      : [];
    const totals = (list) =>
      people.map((p) => sum(list.filter((e) => e.owner === p)));
    const minutes = sum(current);
    const now = totals(current),
      last = totals(prev),
      life = totals(logs);
    const perPerson = people.map((p, i) => ({
      p,
      m: now[i],
      prev: last[i],
      life: life[i],
      pct: minutes ? (100 * now[i]) / minutes : 0,
    }));
    const activity = new Map();
    for (const e of current)
      activity.set(e.category, (activity.get(e.category) || 0) + e.m);
    const parts = [];
    function bucket(from, until) {
      const data = current.filter((e) => within(e, { from, until }));
      parts.push({
        from,
        end: next(until, -1),
        m: sum(data),
        values: totals(data),
      });
    }
    if (mode === "all") {
      for (const month of [
        ...new Set(current.map((e) => monthStart(e.date))),
      ].sort())
        bucket(month, monthStart(month, 1));
    } else {
      for (let d = w.from; d < w.until;) {
        let stop = mode === "week" ? next(d) : next(monday(d), 7);
        if (stop > w.until) stop = w.until;
        bucket(d, stop);
        d = stop;
      }
    }
    return {
      w,
      current,
      minutes,
      previous: sum(prev),
      lifetime: sum(logs),
      perPerson,
      parts,
      days: new Set(current.map((e) => e.date)).size,
      activity: [...activity].sort((a, b) => b[1] - a[1]),
    };
  }

  return {
    members,
    next,
    monday,
    statusAt,
    intervals,
    commonSlots,
    dayStats,
    report,
    windowFor,
    monthStart,
    within,
  };
})();
if (typeof module !== "undefined") module.exports = WeeklineCore;

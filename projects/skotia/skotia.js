"use strict";
// Local preview with fictional data.
const modes = Array.from(document.querySelectorAll(".modes button"));
const labels = [
  "Two one-hour openings",
  "Three work entries",
  "Share of weekly hours",
];
modes.forEach((button, index) => {
  button.addEventListener("click", () => {
    for (const choice of modes) {
      choice.setAttribute("aria-pressed", String(choice === button));
      document.getElementById(choice.getAttribute("aria-controls")).hidden =
        choice !== button;
    }
    document.getElementById("channel").textContent = labels[index];
  });
});

// Run the public demo's scheduling logic on the same Monday as the preview.
const { members, commonSlots } = WeeklineCore;
const week = "2027-03-15";
const durationButtons = document.querySelectorAll("[data-length]");
const conflict = document.querySelector("#busy");
let duration = 60;
function updateExample() {
  const blocks = members.map((owner) => ({
    owner,
    date: week,
    kind: "free",
    s: 540,
    m: 180,
  }));
  if (conflict.checked)
    blocks.push({ owner: members[0], date: week, kind: "busy", s: 600, m: 60 });
  const starts = commonSlots(blocks, members, week, duration);
  const format = (s) =>
    Math.floor(s / 60) + ":" + String(s % 60).padStart(2, "0") + " AM";
  for (const button of durationButtons)
    button.setAttribute(
      "aria-pressed",
      String(+button.dataset.length === duration),
    );
  document.getElementById("slots").replaceChildren(
    ...Array.from({ length: 12 }, (_, i) => {
      const interval = document.createElement("span");
      const s = 540 + 15 * i;
      if (starts.some((x) => x.s <= s && s < x.s + x.m))
        interval.className = "accepted";
      else if (conflict.checked && s >= 600 && s < 660)
        interval.className = "unavailable";
      return interval;
    }),
  );
  document.getElementById("count").textContent =
    starts.length + " possible start" + (starts.length === 1 ? "" : "s");
  document.getElementById("choices").textContent = starts.length
    ? starts.map((x) => format(x.s)).join(" · ")
    : "No continuous 90-minute opening. Clear Alex’s conflict to try again.";
}
for (const button of durationButtons)
  button.addEventListener("click", () => {
    duration = Number(button.dataset.length);
    updateExample();
  });
conflict.addEventListener("change", updateExample);
updateExample();

const sections = Array.from(document.querySelectorAll(".contents a"));
function activeSection() {
  let active = sections[0];
  for (const link of sections) {
    if (document.querySelector(link.hash).getBoundingClientRect().top <= 165)
      active = link;
  }
  if (
    window.scrollY + window.innerHeight >=
    document.documentElement.scrollHeight - 3
  )
    active = sections[sections.length - 1];
  for (const link of sections) {
    if (link === active) link.setAttribute("aria-current", "location");
    else link.removeAttribute("aria-current");
  }
}
activeSection();
window.addEventListener("scroll", activeSection, { passive: true });

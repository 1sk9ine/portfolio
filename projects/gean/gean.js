'use strict';
// The interface illustration never connects to a phone or requests user data.
const modes = Array.from(document.querySelectorAll('.modes button'));
const labels = ['Bluetooth · MAP', 'Local file transfer · HTTP', 'Wi-Fi drafts · HTTPS'];
modes.forEach((button, index) => {
  button.addEventListener('click', () => {
    for (const choice of modes) {
      choice.setAttribute('aria-pressed', String(choice === button));
      document.getElementById(choice.getAttribute('aria-controls')).hidden = choice !== button;
    }
    document.getElementById('channel').textContent = labels[index];
  });
});

// Synthetic 15-character identifiers, with the same length as the test listing.
const handles = Array.from({length: 10}, (_, index) => (0x123456789ABCDEFn - BigInt(index)).toString(16).toUpperCase());
const patterns = {old: /^[0-9a-fA-F]{16}$/, new: /^[0-9a-fA-F]{1,16}$/};
const choices = document.querySelectorAll('[data-pattern]');
function validate(key) {
  const rule = patterns[key];
  const matches = handles.map(handle => rule.test(handle));
  for (const button of choices) button.setAttribute('aria-pressed', String(button.dataset.pattern === key));
  document.getElementById('rule').textContent = rule.source;
  document.getElementById('slots').replaceChildren(...matches.map(pass => {
    const segment = document.createElement('span');
    if (pass) segment.className = 'accepted';
    return segment;
  }));
  document.getElementById('count').textContent = matches.filter(Boolean).length + ' of 10 entries accepted';
}
choices.forEach(button => button.addEventListener('click', () => validate(button.dataset.pattern)));
validate('new');

const sections = Array.from(document.querySelectorAll('.contents a'));
function activeSection() {
  let active = sections[0];
  for (const link of sections) {
    if (document.querySelector(link.hash).getBoundingClientRect().top <= 165) active = link;
  }
  if (window.scrollY + window.innerHeight >= document.documentElement.scrollHeight - 3) active = sections[sections.length - 1];
  for (const link of sections) {
    if (link === active) link.setAttribute('aria-current', 'location');
    else link.removeAttribute('aria-current');
  }
}
activeSection();
window.addEventListener('scroll', activeSection, {passive: true});

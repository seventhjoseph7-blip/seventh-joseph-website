// Plays each demo chat like a short screen recording: the steps of a .chat appear one by one
// (with a "typing" indicator before bot replies) when the phone scrolls into view; "Replay" starts over.
// Without JavaScript, or with reduced motion, the whole conversation is simply shown.
document.documentElement.classList.add('js');
const still = matchMedia('(prefers-reduced-motion: reduce)').matches;

document.querySelectorAll('.phone').forEach(phone => {
  const chat = phone.querySelector('.chat');
  const steps = [...chat.querySelectorAll(':scope > .step')];
  const typing = chat.querySelector('.typing');
  let timer = null, played = false;

  const showAll = () => steps.forEach(s => s.classList.add('shown'));
  const play = () => {
    clearTimeout(timer);
    steps.forEach(s => s.classList.remove('shown'));
    chat.scrollTop = 0;
    if (still) { showAll(); return; }
    let i = 0;
    const next = () => {
      typing.classList.remove('on');
      if (i >= steps.length) return;
      const s = steps[i++];
      // press the button on screen, then show what happened
      if (s.dataset.press) { const b = chat.querySelector(s.dataset.press); if (b) b.classList.add('press'); }
      s.classList.add('shown');
      chat.append(typing);
      chat.scrollTop = chat.scrollHeight;
      const after = steps[i];
      if (!after) return;
      const wait = Number(after.dataset.wait || 1300);
      if (after.classList.contains('bot')) { typing.classList.add('on'); chat.scrollTop = chat.scrollHeight; }
      timer = setTimeout(next, wait);
    };
    timer = setTimeout(next, 400);
  };

  phone.parentElement.querySelector('.replay button')?.addEventListener('click', () => {
    chat.querySelectorAll('.press').forEach(b => b.classList.remove('press'));
    play();
  });
  new IntersectionObserver((entries, obs) => {
    if (entries.some(e => e.isIntersecting) && !played) { played = true; play(); obs.disconnect(); }
  }, { threshold: 0.35 }).observe(phone);
});

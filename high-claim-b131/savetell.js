 


if (!(window.HELD && window.HELD.savetell === 0)) (() => {
  let bad = 0, told = 0, said = false;
  setInterval(() => { try {
    if (typeof Save === 'undefined' || !Save.playing()) return;
    const now = performance.now();
    if (/^NOT SAVED/.test(Save.status())) { bad++; if (bad >= 4 && (!said || now - told > 900000)) { said = true; told = now; toast('Not saved: your progress is not being kept right now. Saving is tried again all the time.', 7000); } }
    else { if (said) { said = false; toast('Your progress is being saved again.', 4000); } bad = 0; }
  } catch (e) { } }, 5000);
})();

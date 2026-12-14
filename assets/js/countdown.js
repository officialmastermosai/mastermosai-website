/* Shared Early Free Access countdown. No animation or live announcements. */
(function () {
  var deadline = new Date('2027-01-15T23:59:00+05:30').getTime();
  var digits = '০১২৩৪৫৬৭৮৯';
  var timers = document.querySelectorAll('[data-countdown]');

  function bengali(value) {
    return String(value).replace(/\d/g, function (digit) { return digits.charAt(digit); });
  }

  function unit(value, english, bangla, bn) {
    return bn ? bengali(value) + ' ' + bangla
              : value + ' ' + english + (value === 1 ? '' : 's');
  }

  function tick() {
    var remaining = deadline - Date.now();
    // Round up partial minutes without crossing the day/hour display thresholds.
    var totalMinutes = Math.max(0, Math.ceil(remaining / 60000));
    if (remaining < 86400000) totalMinutes = Math.min(totalMinutes, 1439);
    if (remaining < 3600000) totalMinutes = Math.min(totalMinutes, 59);
    var days = Math.floor(totalMinutes / 1440);
    var hours = Math.floor(totalMinutes / 60) % 24;
    var minutes = totalMinutes % 60;
    document.documentElement.classList.toggle('cd-ended', remaining <= 0);

    for (var i = 0; i < timers.length; i++) {
      var timer = timers[i];
      var bn = timer.lang === 'bn';
      var parts = [];
      if (days > 0) parts.push(unit(days, 'day', 'দিন', bn));
      if (days > 0 || hours > 0) parts.push(unit(hours, 'hour', 'ঘণ্টা', bn));
      parts.push(unit(minutes, 'minute', 'মিনিট', bn));
      var text = remaining <= 0
        ? (bn ? 'Early Free Access শেষ হয়েছে' : 'Early Free Access has ended')
        : parts.join(' ') + (bn ? ' বাকি' : ' left');
      timer.textContent = text;
      timer.setAttribute('aria-label', (bn ? 'Early Free Access-এর বাকি সময়: ' : 'Time remaining for Early Free Access: ') + text);
    }
  }

  tick();
  setInterval(tick, 60000);
  // Refresh immediately when returning to a tab whose timers were throttled.
  document.addEventListener('visibilitychange', function () {
    if (!document.hidden) tick();
  });
})();

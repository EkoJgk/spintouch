/* The flight: real photos, cross-faded and slowly zoomed as you scroll through #flight. */
(function () {
  const section = document.getElementById("flight");
  const shots = [...section.querySelectorAll(".shot")];
  const texts = [...section.querySelectorAll(".ftext")];
  const gauge = document.getElementById("gauge");
  const gaugeNum = document.getElementById("gaugeNum");
  const gaugeArc = document.getElementById("gaugeArc");
  const results = document.getElementById("results");
  const bar = document.getElementById("flightBar");

  const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
  const ease = t => t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
  const seg = (p, a, b) => ease(clamp((p - a) / (b - a)));

  // start and end of each photo's scene, as a share of the section
  const scenes = [[0, .22], [.20, .42], [.40, .64], [.62, .82], [.80, 1.01]];

  function render(p) {
    bar.style.width = (p * 100) + "%";
    scenes.forEach(([a, b], i) => {
      const fadeIn = i === 0 ? 1 : seg(p, a, a + .04);
      const fadeOut = i === scenes.length - 1 ? 1 : 1 - seg(p, b - .04, b);
      const local = clamp((p - a) / (b - a));
      shots[i].style.opacity = Math.min(fadeIn, fadeOut);
      const dir = shots[i].dataset.drift || "1";
      shots[i].style.transform = "scale(" + (1.08 + local * 0.12) + ") translateX(" + ((local - .5) * 3 * +dir) + "%)";
      const t = texts[i];
      if (t) t.classList.toggle("on", p > a + .03 && p < b - .03);
    });
    const g = seg(p, .44, .60);
    gauge.classList.toggle("on", p > .42 && p < .66);
    gaugeNum.textContent = Math.round(g * 570);
    gaugeArc.style.strokeDashoffset = 283 * (1 - g);
    results.classList.toggle("on", p > .84);
  }

  let ticking = false;
  function onScroll() {
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(() => {
      const r = section.getBoundingClientRect();
      render(clamp(-r.top / (section.offsetHeight - window.innerHeight)));
      ticking = false;
    });
  }
  window.addEventListener("scroll", onScroll, { passive: true });
  window.addEventListener("resize", onScroll);
  render(0);
})();

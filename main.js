const counters = document.querySelectorAll(".num");
const countObs = new IntersectionObserver(entries => {
  entries.forEach(entry => {
    if (!entry.isIntersecting) return;
    const elNum = entry.target;
    const to = parseFloat(elNum.dataset.to);
    const dec = parseInt(elNum.dataset.dec || "0", 10);
    const start = performance.now();
    function tick(now) {
      const t = Math.min(1, (now - start) / 1600);
      const v = to * (1 - Math.pow(1 - t, 3));
      elNum.textContent = v.toLocaleString("en-GB", { minimumFractionDigits: dec, maximumFractionDigits: dec });
      if (t < 1) requestAnimationFrame(tick);
    }
    requestAnimationFrame(tick);
    countObs.unobserve(elNum);
  });
}, { threshold: .6 });
counters.forEach(c => countObs.observe(c));

document.querySelectorAll(".stat, .card, .section-title, .section-sub, .form").forEach(e => e.classList.add("reveal"));
const revealObs = new IntersectionObserver(entries => {
  entries.forEach(e => { if (e.isIntersecting) { e.target.classList.add("in"); revealObs.unobserve(e.target); } });
}, { threshold: .15 });
document.querySelectorAll(".reveal").forEach(e => revealObs.observe(e));

const intros = {
  contact: ["Contact", "Questions about SpinTouch? We would love to hear from you."],
  partner: ["Partnership", "Airlines, tyre makers, wheel and brake suppliers, universities: tell us how we could work together."],
  join: ["Join", "Students and mentors who want to help build and test SpinTouch, tell us what you would bring."]
};
document.querySelectorAll(".tab").forEach(tab => {
  tab.addEventListener("click", () => {
    document.querySelectorAll(".tab").forEach(t => t.classList.remove("active"));
    tab.classList.add("active");
    const [type, intro] = intros[tab.dataset.tab];
    document.getElementById("formType").value = type;
    document.getElementById("tabIntro").textContent = intro;
    document.getElementById("orgLabel").classList.toggle("hidden", tab.dataset.tab !== "partner");
  });
});

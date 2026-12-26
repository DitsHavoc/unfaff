(() => {
  const eyes = [...document.querySelectorAll("#pick .eye")];
  const motion = matchMedia("(prefers-reduced-motion: reduce)");
  let frame, target;
  const button = document.querySelector("#pick");
  button.addEventListener("pointerenter", event => {
    if (event.pointerType !== "mouse" || motion.matches || document.body.classList.contains("drag")) return;
    button.classList.add("greeting");
  });
  button.addEventListener("animationend", event => {
    if (event.animationName === "wink") button.classList.remove("greeting");
  });
  function look() {
    frame = 0;
    for (const eye of eyes) {
      const box = eye.getBoundingClientRect();
      const dx = target.x - box.left - box.width / 2;
      const dy = target.y - box.top - box.height / 2;
      const scale = 14 / Math.max(35, Math.hypot(dx, dy));
      eye.style.setProperty("--look", "translate(" + dx*scale + "px," + dy*scale + "px)");
    }
  }
  function follow(event) {
    if (motion.matches) return;
    target = {x:event.clientX, y:event.clientY};
    if (!frame) frame = requestAnimationFrame(look);
  }
  function centre() {
    cancelAnimationFrame(frame);
    frame = 0;
    eyes.forEach(eye => eye.style.removeProperty("--look"));
  }
  for (const type of ["mousemove", "dragover"])
    document.addEventListener(type, follow, {passive:true});
  // Browsers cancel pointer events when scrolling starts. Observe touches
  // passively so the eyes keep following without taking over the gesture.
  for (const type of ["touchstart", "touchmove"])
    document.addEventListener(type, e => follow(e.touches[0]), {passive:true});
  for (const type of ["touchend", "touchcancel", "mouseleave", "drop", "dragend"])
    document.addEventListener(type, centre);
  window.addEventListener("blur", centre);
  motion.addEventListener("change", centre);
})();

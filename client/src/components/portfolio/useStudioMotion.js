import { useEffect } from "react";

/**
 * All scroll / pointer driven motion for the homepage lives here, batched into one
 * requestAnimationFrame loop:
 *  - reading progress bar, hero drift, header "scrolled" state, back-to-top visibility
 *  - scroll-spy (aria-current on the nav link of the section in view)
 *  - parallax for [data-parallax] elements
 *  - tilt + shine on portfolio tiles, magnetic arrow buttons
 *  - the trailing cursor ring (fine pointers only)
 * Everything is disabled for `prefers-reduced-motion` and inside the dashboard preview
 * where it would be meaningless.
 */
export default function useStudioMotion(ref, preview) {
  useEffect(() => {
    const page = ref.current;
    const screen = preview ? page.closest(".menna-iphone-scroll") : document.scrollingElement;
    if (!screen) return;
    const scroller = preview ? screen : window;
    const reduce = matchMedia("(prefers-reduced-motion: reduce)");
    const pointer = matchMedia("(hover: hover) and (pointer: fine)");
    const cursor = page.querySelector(".ep-cursor");
    let frame = 0;
    let card;
    let point;
    let magnet;
    let spyState = "";
    const mouse = { x: -100, y: -100, rx: -100, ry: -100, seen: false };

    function clearCard() {
      if (card) {
        card.style.removeProperty("--lean-x");
        card.style.removeProperty("--lean-y");
        card.style.removeProperty("--shine-x");
        card.style.removeProperty("--shine-y");
      }
      card = null;
      point = null;
    }
    function clearMagnet() {
      if (magnet) {
        magnet.style.removeProperty("--mx");
        magnet.style.removeProperty("--my");
      }
      magnet = null;
    }

    function spy(viewportTop, viewportHeight) {
      const nav = page.querySelectorAll(".ep-header nav a");
      if (!nav.length) return;
      const sections = [...page.querySelectorAll("[data-spy][id]")];
      const line = viewportTop + viewportHeight * 0.38;
      let current = sections[0]?.id;
      for (const section of sections) {
        if (section.getBoundingClientRect().top <= line) current = section.id;
      }
      // Reaching the bottom should always light the last link (the footer is short).
      const atEnd = screen.scrollHeight - screen.scrollTop - screen.clientHeight < 4 && screen.scrollTop > 0;
      if (atEnd) current = sections[sections.length - 1]?.id;
      if (current === spyState) return;
      spyState = current;
      nav.forEach((a) => {
        if (a.hash.slice(1) === current) a.setAttribute("aria-current", "true");
        else a.removeAttribute("aria-current");
      });
    }

    function paint() {
      frame = 0;
      const distance = screen.scrollTop;
      const range = screen.scrollHeight - screen.clientHeight;
      const viewportHeight = screen.clientHeight || window.innerHeight;
      const viewportTop = preview ? screen.getBoundingClientRect().top : 0;
      page.style.setProperty("--read", range > 0 ? Math.min(1, Math.max(0, distance / range)) : 0);
      page.classList.toggle("ep-scrolled", distance > 40);
      page.classList.toggle("ep-show-top", distance > viewportHeight * 0.9);

      const hero = page.querySelector(".ep-hero");
      if (hero) hero.style.setProperty("--drift", reduce.matches ? "0px" : Math.min(distance * 0.18, hero.clientHeight * 0.07) + "px");

      if (!reduce.matches) {
        page.querySelectorAll("[data-parallax]").forEach((el) => {
          const host = el.parentElement.getBoundingClientRect();
          const shift = (host.top + host.height / 2 - viewportTop - viewportHeight / 2) * parseFloat(el.dataset.parallax);
          el.style.setProperty("--py", shift.toFixed(1) + "px");
        });
      }
      spy(viewportTop, viewportHeight);

      if (card && point) {
        const rect = card.getBoundingClientRect();
        const x = Math.max(0, Math.min(1, (point.x - rect.left) / rect.width));
        const y = Math.max(0, Math.min(1, (point.y - rect.top) / rect.height));
        card.style.setProperty("--lean-x", (x - 0.5) * 7 + "deg");
        card.style.setProperty("--lean-y", (0.5 - y) * 7 + "deg");
        card.style.setProperty("--shine-x", x * 100 + "%");
        card.style.setProperty("--shine-y", y * 100 + "%");
      }
    }
    function schedule() {
      if (!frame) frame = requestAnimationFrame(paint);
    }

    // Cursor ring runs its own light loop only while the pointer is moving.
    let cursorFrame = 0;
    function followCursor() {
      cursorFrame = 0;
      mouse.rx += (mouse.x - mouse.rx) * 0.2;
      mouse.ry += (mouse.y - mouse.ry) * 0.2;
      cursor.style.transform = `translate3d(${mouse.rx}px,${mouse.ry}px,0)`;
      if (Math.abs(mouse.x - mouse.rx) > 0.3 || Math.abs(mouse.y - mouse.ry) > 0.3) {
        cursorFrame = requestAnimationFrame(followCursor);
      }
    }

    function move(event) {
      if (reduce.matches || !pointer.matches || event.pointerType === "touch") return;
      const target = event.target;
      const next = target.closest(".ep-tile");
      if (next !== card) clearCard();
      if (next) {
        card = next;
        point = { x: event.clientX, y: event.clientY };
        schedule();
      }
      const action = target.closest(".ep-action");
      if (action !== magnet) clearMagnet();
      if (action) {
        magnet = action;
        const dot = action.querySelector("i");
        if (dot) {
          const r = dot.getBoundingClientRect();
          const dx = event.clientX - (r.left + r.width / 2);
          const dy = event.clientY - (r.top + r.height / 2);
          const pull = Math.min(1, 90 / (Math.hypot(dx, dy) || 1));
          action.style.setProperty("--mx", dx * 0.22 * pull + "px");
          action.style.setProperty("--my", dy * 0.22 * pull + "px");
        }
      }
      if (cursor) {
        mouse.x = event.clientX;
        mouse.y = event.clientY;
        if (!mouse.seen) {
          mouse.seen = true;
          mouse.rx = mouse.x;
          mouse.ry = mouse.y;
          cursor.classList.add("is-on");
        }
        cursor.classList.toggle("is-view", !!next);
        cursor.classList.toggle("is-link", !next && !!target.closest("a,button,summary,input,textarea,label"));
        if (!cursorFrame) cursorFrame = requestAnimationFrame(followCursor);
      }
    }
    function leave() {
      clearCard();
      clearMagnet();
      cursor?.classList.remove("is-on");
      mouse.seen = false;
    }
    function preferenceChanged() {
      clearCard();
      clearMagnet();
      schedule();
    }

    const resize = new ResizeObserver(schedule);
    resize.observe(page);
    scroller.addEventListener("scroll", schedule, { passive: true });
    page.addEventListener("pointermove", move, { passive: true });
    page.addEventListener("pointerleave", leave);
    reduce.addEventListener("change", preferenceChanged);
    schedule();
    return () => {
      cancelAnimationFrame(frame);
      cancelAnimationFrame(cursorFrame);
      resize.disconnect();
      scroller.removeEventListener("scroll", schedule);
      page.removeEventListener("pointermove", move);
      page.removeEventListener("pointerleave", leave);
      reduce.removeEventListener("change", preferenceChanged);
      clearCard();
      clearMagnet();
    };
  }, [ref, preview]);
}

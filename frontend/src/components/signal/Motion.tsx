"use client";

import { useEffect, useRef } from "react";
import { usePathname } from "next/navigation";

// Draw only the small area around the pointer. The unmodified image is always behind it.
export function Portrait({ about = false }: { about?: boolean }) {
  const wrap = useRef<HTMLDivElement>(null);
  const layer = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const el = wrap.current,
      canvas = layer.current,
      ctx = canvas?.getContext("2d");
    if (!el || !canvas || !ctx) return;
    const allowed = matchMedia(
      "(hover:hover) and (pointer:fine) and (prefers-reduced-motion:no-preference)",
    );
    const source = new Image();
    source.src = about ? "/signal/satyapradip.jpeg" : "/signal/portrait.png";
    let frame = 0,
      x = 0,
      y = 0,
      strength = 0,
      target = 0;
    function paint() {
      if (!canvas || !ctx || !el) return;
      frame = 0;
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      if (!allowed.matches) return;
      strength += (target - strength) * 0.23;
      if (strength < 0.015 && !target) return;
      const radius = about ? 74 : 96,
        cell = 9;
      const sx = about ? 0 : 602,
        sy = about ? 0 : 51.5;
      const dx = (source.naturalWidth - sx) / canvas.width,
        dy = (about ? source.naturalHeight : 851) / canvas.height;
      ctx.imageSmoothingEnabled = false;
      for (
        let i = Math.floor((x - radius) / cell);
        i < (x + radius) / cell;
        i++
      ) {
        for (
          let j = Math.floor((y - radius) / cell);
          j < (y + radius) / cell;
          j++
        ) {
          const left = i * cell,
            top = j * cell;
          const distance = Math.hypot(left - x, top - y) / radius;
          if (distance >= 1) continue;
          const falloff = (1 - distance) * strength;
          const shift = Math.sin(i * 49 + j * 31) * 12 * falloff;
          ctx.globalAlpha = Math.min(1, falloff * 1.8);
          ctx.drawImage(
            source,
            sx + (left + 4 + shift) * dx,
            sy + (top + 4) * dy,
            1,
            1,
            left,
            top,
            cell,
            cell,
          );
        }
      }
      ctx.globalAlpha = 1;
      if (Math.abs(strength - target) > 0.015)
        frame = requestAnimationFrame(paint);
    }
    function move(e: PointerEvent) {
      if (
        !el ||
        !canvas ||
        !allowed.matches ||
        !source.complete ||
        !source.naturalWidth ||
        e.pointerType === "touch"
      )
        return;
      const rect = el.getBoundingClientRect();
      if (
        canvas.width !== el.clientWidth ||
        canvas.height !== el.clientHeight
      ) {
        canvas.width = el.clientWidth;
        canvas.height = el.clientHeight;
      }
      x = e.clientX - rect.left;
      y = e.clientY - rect.top;
      target = 1;
      if (!frame) frame = requestAnimationFrame(paint);
    }
    function reset() {
      target = 0;
      if (!frame) frame = requestAnimationFrame(paint);
    }
    el.addEventListener("pointermove", move);
    el.addEventListener("pointerleave", reset);
    allowed.addEventListener("change", reset);
    window.addEventListener("resize", reset);
    return () => {
      cancelAnimationFrame(frame);
      el.removeEventListener("pointermove", move);
      el.removeEventListener("pointerleave", reset);
      allowed.removeEventListener("change", reset);
      window.removeEventListener("resize", reset);
    };
  }, [about]);
  return (
    <div
      ref={wrap}
      role="img"
      aria-label="Satyapradip Das"
      className={about ? "profile photo" : "portrait"}
    >
      <canvas ref={layer} aria-hidden="true" className="pixels" />
    </div>
  );
}

export function Motion({ replay }: { replay: number }) {
  const path = usePathname();
  const cursor = useRef<HTMLDivElement>(null);
  const loader = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const dot = cursor.current;
    if (!dot) return;
    const enabled = matchMedia(
      "(hover:hover) and (pointer:fine) and (prefers-reduced-motion:no-preference)",
    );
    let raf = 0,
      active: HTMLElement | null = null;
    const hide = () => {
      cancelAnimationFrame(raf);
      dot.style.opacity = "0";
    };
    const move = (e: PointerEvent) => {
      if (
        !enabled.matches ||
        e.pointerType === "touch" ||
        !(e.target instanceof Element)
      )
        return hide();
      const item = e.target.closest<HTMLElement>(
        "a,button,summary,input,textarea",
      );
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => {
        dot.style.opacity = item?.matches("input,textarea") ? "0" : "1";
        dot.style.transform =
          "translate3d(" + e.clientX + "px," + e.clientY + "px,0)";
        if (active !== item) {
          active?.style.removeProperty("--mx");
          active?.style.removeProperty("--my");
          active = item;
          dot.dataset.active = String(!!item);
        }
        if (item?.matches(".btn")) {
          const r = item.getBoundingClientRect();
          item.style.setProperty(
            "--mx",
            ((e.clientX - r.left) / r.width - 0.5) * 9 + "px",
          );
          item.style.setProperty(
            "--my",
            ((e.clientY - r.top) / r.height - 0.5) * 6 + "px",
          );
        }
      });
    };
    const observer = new IntersectionObserver((entries) => {
      for (const entry of entries)
        if (entry.isIntersecting) {
          entry.target.classList.add("reveal");
          observer.unobserve(entry.target);
        }
    });
    document
      .querySelectorAll(".signal .block,.signal .spread,.signal .cta")
      .forEach((el) => {
        if (el.getBoundingClientRect().top > innerHeight) observer.observe(el);
      });
    document.addEventListener("pointermove", move);
    document.addEventListener("pointerleave", hide);
    window.addEventListener("blur", hide);
    return () => {
      hide();
      observer.disconnect();
      document.removeEventListener("pointermove", move);
      document.removeEventListener("pointerleave", hide);
      window.removeEventListener("blur", hide);
    };
  }, [path]);
  useEffect(() => {
    const canvas = loader.current;
    const motion = matchMedia("(prefers-reduced-motion: reduce)");
    if (
      !canvas ||
      motion.matches ||
      (!replay && (location.pathname !== "/" || location.hash))
    )
      return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    let frame = 0;
    const endIntro = () => {
      cancelAnimationFrame(frame);
      canvas.hidden = true;
    };
    canvas.hidden = false;
    const scale = Math.min(devicePixelRatio, 2);
    canvas.width = innerWidth * scale;
    canvas.height = innerHeight * scale;
    const size = Math.min(innerWidth * 0.76, 560) * scale;
    ctx.translate(canvas.width / 2, canvas.height / 2);
    ctx.scale(size, size);
    const start = performance.now();
    const draw = (now: number) => {
      const t = Math.min(1, Math.max(0, (now - start) / 940));
      if (t >= 1) return endIntro();
      canvas.style.opacity = String(Math.min(1, (1 - t) * 4));
      ctx.clearRect(-1, -1, 2, 2);
      const point = (x: number, edge: number): [number, number] => {
        const a = 9 * x - 4 * t;
        const z = 0.13 * Math.cos(a) + edge * 0.064 * Math.sin(a);
        const y = 0.094 * Math.sin(a) + edge * 0.064 * Math.cos(a);
        return [x / (1 - z), y / (1 - z)];
      };
      for (let i = 0; i < 180 * Math.min(1, t * 2.2); i++) {
        const x = i / 180 - 0.5;
        ctx.beginPath();
        ctx.moveTo(...point(x, -1));
        ctx.lineTo(...point(x, 1));
        ctx.lineTo(...point(x + 0.0065, 1));
        ctx.lineTo(...point(x + 0.0065, -1));
        ctx.fillStyle =
          "hsl(6 92% " + (40 + 13 * Math.cos(9 * x - t * 4)) + "%)";
        ctx.fill();
      }
      frame = requestAnimationFrame(draw);
    };
    draw(start);
    const events = ["pointerdown", "keydown", "wheel", "touchstart", "resize"];
    events.forEach((name) =>
      window.addEventListener(name, endIntro, { passive: true }),
    );
    motion.addEventListener("change", endIntro);
    return () => {
      endIntro();
      events.forEach((name) => window.removeEventListener(name, endIntro));
      motion.removeEventListener("change", endIntro);
    };
  }, [replay]);
  return (
    <>
      <div className="cursor" aria-hidden="true" ref={cursor} />
      <canvas id="ribbon" aria-hidden="true" hidden ref={loader} />
    </>
  );
}

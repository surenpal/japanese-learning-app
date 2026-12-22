"use client";
import { useEffect, useRef } from "react";
import { usePathname, useSearchParams } from "next/navigation";
import { useTheme } from "next-themes";
import { useEffectOn } from "@/lib/effects";
import { cn } from "@/lib/utils";
import { winterScene } from "@/lib/winter";

/** Snow behind the home pages and menus. Which pages: src/lib/winter.ts. Needs a Suspense boundary. */
export function WinterBackground() {
  const on = useEffectOn("winter");
  const scene = winterScene(usePathname(), useSearchParams().size > 0);
  if (!on || !scene) return null;

  return (
    <div aria-hidden className="pointer-events-none fixed inset-0 -z-10 animate-winter-in overflow-hidden bg-linear-to-b from-(--winter-sky) to-paper">
      {scene === "home" && <Landscape />}
      {scene === "today" && (
        <>
          <Landscape className="lg:hidden" />
          <Peak />
        </>
      )}
      <Snow />
    </div>
  );
}

const MOUNTAIN = "M190 470C420 400 560 250 655 92Q664 78 680 82L700 76 722 84 744 76 762 82Q776 80 785 92C880 250 1020 400 1250 470V520H190Z";
const SNOWCAP =
  "M655 92Q664 78 680 82L700 76 722 84 744 76 762 82Q776 80 785 92 820 152 860 208L836 200 846 252 806 214 790 282 757 218 733 306 704 222 672 272 655 212 616 246 618 198 580 208Q620 152 655 92Z";

function Mountain() {
  return (
    <>
      <path fill="var(--winter-fuji)" d={MOUNTAIN} />
      <path fill="var(--winter-snow)" d={SNOWCAP} />
    </>
  );
}

/** Mt. Fuji along the bottom of the window. On wide screens the peak stands between the text and the sign. */
function Landscape({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 1440 520" preserveAspectRatio="xMidYMax slice" className={cn("absolute inset-x-0 bottom-0 h-[46vh] w-full overflow-visible", className)}>
      <path fill="var(--winter-far)" d="M0 400 130 352 250 384 400 330 560 392H900L1050 338 1190 380 1320 344 1440 378V520H0Z" />
      <g className="lg:-translate-x-[105px]">
        <Mountain />
      </g>
      <path fill="var(--winter-ground)" d="M0 446C220 408 420 452 640 444S1080 410 1440 452V520H0Z" />
    </svg>
  );
}

/** On wide screens the cards of the Today page cover the bottom, so the peak rises behind the top ones. */
function Peak() {
  return (
    <svg viewBox="190 60 1060 460" className="absolute right-[5%] top-18 hidden w-160 lg:block">
      <Mountain />
    </svg>
  );
}

/** Room below the sign on phones, where the cards would otherwise hide the mountain. */
export function WinterView() {
  return useEffectOn("winter") ? <div aria-hidden className="h-64 lg:hidden" /> : null;
}

const FRAME = 1000 / 30;
type Flake = { x: number; y: number; r: number; speed: number; sway: number; phase: number };

/** Drawn at 30 frames a second with few flakes, so cheap phones keep up. Hidden tabs draw nothing. */
function Snow() {
  const ref = useRef<HTMLCanvasElement>(null);
  const { resolvedTheme } = useTheme();

  useEffect(() => {
    const canvas = ref.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx) return;
    const still = window.matchMedia("(prefers-reduced-motion: reduce)");
    const scale = Math.min(window.devicePixelRatio || 1, 1.5);
    let flakes: Flake[] = [];
    let width = 0;
    let height = 0;
    let frame = 0;
    let last = 0;

    function resize() {
      const { clientWidth, clientHeight } = canvas!;
      // Phones resize the page while their address bar slides away. Keep the flakes that are falling.
      const fresh = clientWidth !== width;
      width = clientWidth;
      height = clientHeight;
      canvas!.width = width * scale;
      canvas!.height = height * scale;
      ctx!.scale(scale, scale);
      const style = getComputedStyle(canvas!);
      ctx!.fillStyle = style.color;
      // A faint blue edge, so white snow shows on a pale sky.
      ctx!.strokeStyle = style.borderColor;
      ctx!.lineWidth = 1;
      if (!fresh) return;
      const count = Math.round(Math.min(90, Math.max(32, (width * height) / 14000)));
      flakes = Array.from({ length: count }, () => {
        const near = Math.random() ** 2;
        return { x: Math.random() * width, y: Math.random() * height, r: 1.5 + near * 3, speed: 16 + near * 30, sway: 6 + Math.random() * 14, phase: Math.random() * 6.28 };
      });
    }

    function draw(now: number) {
      frame = requestAnimationFrame(draw);
      const passed = now - last;
      if (passed < FRAME - 2) return;
      last = now;
      const seconds = Math.min(passed, 100) / 1000;
      ctx!.clearRect(0, 0, width, height);
      for (const f of flakes) {
        f.y += f.speed * seconds;
        if (f.y > height + f.r) {
          f.y = -f.r;
          f.x = Math.random() * width;
        }
        ctx!.globalAlpha = 0.6 + f.r / 10;
        ctx!.beginPath();
        ctx!.arc(f.x + Math.sin(now / 2200 + f.phase) * f.sway, f.y, f.r, 0, 6.29);
        ctx!.stroke();
        ctx!.fill();
      }
    }

    function start() {
      cancelAnimationFrame(frame);
      ctx!.clearRect(0, 0, width, height);
      if (!still.matches) frame = requestAnimationFrame(draw);
    }

    resize();
    start();
    const observer = new ResizeObserver(resize);
    observer.observe(canvas);
    still.addEventListener("change", start);
    return () => {
      cancelAnimationFrame(frame);
      observer.disconnect();
      still.removeEventListener("change", start);
    };
  }, [resolvedTheme]);

  return <canvas ref={ref} className="absolute inset-0 h-full w-full border-(--winter-flake-edge) text-(--winter-flake)" />;
}

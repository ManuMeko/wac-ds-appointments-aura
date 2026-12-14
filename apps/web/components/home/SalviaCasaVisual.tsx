"use client";

import Image from "next/image";
import { useEffect, useRef } from "react";

import { usePrefersReducedMotion } from "@/components/sequence/useFrameSequence";

const SCALE = 1.16;

export function SalviaCasaVisual({ src, alt }: { src: string; alt: string }) {
  const frameRef = useRef<HTMLDivElement>(null);
  const photoRef = useRef<HTMLDivElement>(null);
  const reduced = usePrefersReducedMotion();

  useEffect(() => {
    const photo = photoRef.current;
    const frame = frameRef.current;
    if (!photo || !frame) return;

    if (reduced) {
      photo.style.transform = `scale(${SCALE})`;
      return;
    }

    let raf = 0;
    let current = 0;

    const tick = () => {
      const rect = frame.getBoundingClientRect();
      const view = window.innerHeight || 1;
      const progress = (view - rect.top) / (view + rect.height);
      const clamped = Math.min(1, Math.max(0, progress));
      const target = (clamped - 0.5) * 36;
      current += (target - current) * 0.08;
      const settled = Math.abs(target - current) < 0.06;
      if (settled) current = target;
      photo.style.transform = `translate3d(0, ${current.toFixed(2)}px, 0) scale(${SCALE})`;
      raf = settled ? 0 : requestAnimationFrame(tick);
    };

    const onScroll = () => {
      if (raf) return;
      raf = requestAnimationFrame(tick);
    };

    tick();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      photo.style.transform = "";
    };
  }, [reduced]);

  return (
    <div
      ref={frameRef}
      className="relative aspect-[4/5] overflow-hidden rounded-[1.75rem] bg-[#E7E1D6] shadow-[0_28px_70px_rgba(28,27,24,0.12)] sm:rounded-[2rem]"
    >
      <div ref={photoRef} className="salvia-casa-photo absolute inset-0">
        <Image
          src={src}
          alt={alt}
          fill
          sizes="(min-width: 1024px) 40vw, 100vw"
          className="object-cover object-[64%_center]"
        />
      </div>
    </div>
  );
}

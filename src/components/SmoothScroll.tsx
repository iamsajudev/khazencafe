"use client";

import { ReactLenis } from 'lenis/react';
import { useEffect } from 'react';
import { useLenis } from 'lenis/react';
import { usePathname } from 'next/navigation';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

function ScrollSync({ pathname }: { pathname: string }) {
  const lenis = useLenis();

  useEffect(() => {
    if (!lenis) return;

    lenis.on('scroll', ScrollTrigger.update);

    const updateLenis = (time: number) => {
      lenis.raf(time * 1000);
    };
    gsap.ticker.add(updateLenis);
    gsap.ticker.lagSmoothing(0);

    return () => {
      lenis.off('scroll', ScrollTrigger.update);
      gsap.ticker.remove(updateLenis);
    };
  }, [lenis]);

  useEffect(() => {
    if (!lenis) return;

    let secondFrame = 0;
    const firstFrame = requestAnimationFrame(() => {
      secondFrame = requestAnimationFrame(() => {
        lenis.resize();
        ScrollTrigger.refresh();
      });
    });

    return () => {
      cancelAnimationFrame(firstFrame);
      cancelAnimationFrame(secondFrame);
    };
  }, [lenis, pathname]);

  return null;
}

export default function SmoothScroll({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();

  return (
    <ReactLenis
      root
      options={{
        autoRaf: false,
        smoothWheel: true,
        lerp: 0.1,
        naiveDimensions: true,
      }}
    >
      <ScrollSync pathname={pathname} />
      {children}
    </ReactLenis>
  );
}
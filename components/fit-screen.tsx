"use client";

import { usePathname } from "next/navigation";
import { useEffect, useRef } from "react";

// Marks pages whose content leaves the bottom quarter of the screen free. Phones stop those from scrolling.
export function FitScreen() {
  const screenRef = useRef<HTMLDivElement>(null);
  const pathname = usePathname();

  useEffect(() => {
    const screen = screenRef.current!;
    const content = document.querySelector("main > *")!;
    const resize = new ResizeObserver(() => {
      const bottom = content.getBoundingClientRect().bottom + scrollY;
      const fits = document.documentElement.toggleAttribute("data-fits", bottom <= screen.offsetHeight * 0.75);
      if (fits && innerWidth <= 820) scrollTo(0, 0);
    });
    resize.observe(screen);
    resize.observe(content);
    return () => resize.disconnect();
  }, [pathname]);

  return <div ref={screenRef} className="screen" />;
}

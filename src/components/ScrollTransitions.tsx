"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";

/** Adds one lightweight, reusable viewport entrance to photos and feature cards. */
export default function ScrollTransitions() {
  const pathname = usePathname();

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const elements = Array.from(
      document.querySelectorAll<HTMLElement>(
        ".site-frame main [data-scroll-drop], .site-frame main .image-story"
      )
    );
    if (elements.length === 0) return;

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("scroll-drop-in");
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12, rootMargin: "0px 0px -30px" }
    );
    elements.forEach((element, index) => {
      if (element.classList.contains("scroll-drop-in")) return;
      element.classList.add("scroll-drop-ready");
      element.style.transitionDelay = `${Math.min(index % 4, 3) * 55}ms`;
      observer.observe(element);
    });
    return () => observer.disconnect();
  }, [pathname]);

  return null;
}

"use client";

import { useEffect } from "react";

/** Adds one lightweight, reusable viewport entrance to photos and feature cards. */
export default function ScrollTransitions() {
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const elements = Array.from(document.querySelectorAll<HTMLElement>(
      ".site-frame main img, .site-frame [data-scroll-drop], .site-frame .image-story"
    ));
    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("scroll-drop-in");
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12, rootMargin: "0px 0px -30px" });
    elements.forEach((element, index) => {
      element.classList.add("scroll-drop-ready");
      element.style.transitionDelay = `${Math.min(index % 4, 3) * 55}ms`;
      observer.observe(element);
    });
    return () => observer.disconnect();
  }, []);
  return null;
}

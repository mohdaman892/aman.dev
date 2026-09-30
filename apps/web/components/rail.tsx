"use client";

import { useEffect, useState } from "react";

const LINKS = [
  ["01", "Profile", "#profile"],
  ["02", "Record", "#record"],
  ["03", "System", "#system"],
  ["04", "Work", "#work"],
  ["05", "Signal", "#signal"],
];

export function Rail() {
  const [active, setActive] = useState("profile");

  useEffect(() => {
    const nodes = LINKS.map(([, , href]) => document.querySelector(href)).filter(
      (node): node is Element => Boolean(node),
    );
    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((entry) => entry.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0];
        if (visible?.target.id) setActive(visible.target.id);
      },
      { rootMargin: "-30% 0px -55% 0px", threshold: [0.1, 0.4] },
    );
    nodes.forEach((node) => observer.observe(node));
    return () => observer.disconnect();
  }, []);

  return (
    <aside className="rail">
      <a className="rail-mark" href="#profile">
        aman.dev
      </a>
      <nav aria-label="Sections">
        {LINKS.map(([index, label, href]) => (
          <a
            key={href}
            href={href}
            data-active={active === href.slice(1)}
            aria-label={label}
          >
            {index}
          </a>
        ))}
      </nav>
      <span className="rail-led" aria-hidden="true" />
    </aside>
  );
}

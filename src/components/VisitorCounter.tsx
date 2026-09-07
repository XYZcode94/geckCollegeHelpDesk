"use client";

import { useEffect, useState } from "react";
import { Users } from "lucide-react";

export default function VisitorCounter() {
  const [count, setCount] = useState<number | null>(null);

  useEffect(() => {
    // Only increment once per session so page reloads don't inflate the number
    const sessionTracked = sessionStorage.getItem("gec_visit_recorded");
    const endpoint = sessionTracked
      ? "https://api.counterapi.dev/v1/gec-kishanganj-bihar/visits" // read only
      : "https://api.counterapi.dev/v1/gec-kishanganj-bihar/visits/up"; // count new visitor

    fetch(endpoint)
      .then((res) => res.json())
      .then((data) => {
        if (data?.count) {
          setCount(data.count);
          sessionStorage.setItem("gec_visit_recorded", "true");
        }
      })
      .catch(() => setCount(null));
  }, []);

  return (
    <div className="inline-flex items-center gap-1.5 rounded-full border border-white/10 bg-white/5 px-3 py-1 text-xs text-[#b6c2d7]">
      <Users className="h-3.5 w-3.5 text-[#e7b64b]" />
      <span>Total Visitors:</span>
      <span className="font-mono font-bold text-white">
        {count !== null ? count.toLocaleString() : "..."}
      </span>
    </div>
  );
}
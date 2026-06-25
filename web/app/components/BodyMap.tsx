"use client";

import { useState } from "react";

export default function BodyMap({
  onSelect,
}: {
  onSelect: (part: string) => void;
}) {
  const [active, setActive] = useState("");

  const handleClick = (part: string) => {
    setActive(part);
    onSelect(part);
  };

  return (
    <div className="bg-gray-800 p-4 rounded-lg">
      <h2 className="text-xl mb-4">Interactive Body Map</h2>

      <svg
        viewBox="0 0 200 400"
        className="w-full max-w-xs mx-auto"
        fill="none"
        stroke="white"
        strokeWidth="2"
      >
        {/* HEAD / BRAIN */}
        <circle
          cx="100"
          cy="50"
          r="30"
          fill={active === "brain" ? "red" : "transparent"}
          onClick={() => handleClick("brain")}
          style={{ cursor: "pointer" }}
        />

        {/* CHEST / HEART */}
        <rect
          x="70"
          y="100"
          width="60"
          height="60"
          fill={active === "heart" ? "red" : "transparent"}
          onClick={() => handleClick("heart")}
          style={{ cursor: "pointer" }}
        />

        {/* LUNGS */}
        <rect
          x="50"
          y="170"
          width="40"
          height="60"
          fill={active === "lungs" ? "red" : "transparent"}
          onClick={() => handleClick("lungs")}
          style={{ cursor: "pointer" }}
        />

        <rect
          x="110"
          y="170"
          width="40"
          height="60"
          fill={active === "lungs" ? "red" : "transparent"}
          onClick={() => handleClick("lungs")}
          style={{ cursor: "pointer" }}
        />

        {/* ABDOMEN / BONES */}
        <rect
          x="70"
          y="250"
          width="60"
          height="80"
          fill={active === "bones" ? "red" : "transparent"}
          onClick={() => handleClick("bones")}
          style={{ cursor: "pointer" }}
        />
      </svg>

      <p className="text-center mt-3 text-gray-300">
        Selected: <b>{active || "None"}</b>
      </p>
    </div>
  );
}
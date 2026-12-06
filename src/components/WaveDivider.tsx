import React from "react";

interface WaveDividerProps {
  fromColor: string;
  toColor: string;
  flip?: boolean;
}

export function WaveDivider({
  fromColor,
  toColor,
  flip = false,
}: WaveDividerProps) {
  return (
    <div
      className="w-full overflow-hidden leading-none select-none -my-px"
      style={{ backgroundColor: fromColor }}
      aria-hidden="true"
    >
      <svg
        viewBox="0 0 1440 48"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        preserveAspectRatio="none"
        className={`w-full h-5 sm:h-8 lg:h-10 block ${flip ? "scale-x-[-1]" : ""}`}
      >
        <path
          d="M0,20 C240,48 480,0 720,24 C960,48 1200,6 1440,26 L1440,48 L0,48 Z"
          fill={toColor}
        />
      </svg>
    </div>
  );
}

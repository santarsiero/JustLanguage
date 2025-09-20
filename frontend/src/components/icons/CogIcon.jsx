import React from "react";

export default function CogIcon({
  size = 22,
  className = "",
  strokeWidth = 2,
  ...rest
}) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 24 24"
      width={size}
      height={size}
      className={className}
      fill="none"
      stroke="currentColor"
      strokeWidth={strokeWidth}
      strokeLinecap="round"
      strokeLinejoin="round"
      {...rest}
    >
      {/* Outer gear teeth */}
      <path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 1 1-4 0v-.09a1.65 1.65 0 0 0-1-1.51 1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 1 1 0-4h.09c.7 0 1.31-.4 1.51-1a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33h.09c.61-.2 1-.81 1-1.51V3a2 2 0 1 1 4 0v.09c0 .7.39 1.31 1 1.51h.09c.61.2 1.31-.02 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06c-.4.51-.53 1.21-.33 1.82v.09c.2.61.81 1 1.51 1H21a2 2 0 1 1 0 4h-.09c-.7 0-1.31.39-1.51 1z"/>
      {/* Inner circle (hub) */}
      <circle cx="12" cy="12" r="3" />
    </svg>
  );
}

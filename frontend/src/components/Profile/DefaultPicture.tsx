import React from "react";

const DefaultPicture: React.FC = () => {
  return (
    <svg
      viewBox="0 0 40 40"
      fill="currentColor"
      aria-hidden="true"
      className="h-full w-full rounded-full bg-(--loader) text-(--text)"
    >
      <circle cx="20" cy="16" r="8.5" />
      <circle cx="20" cy="42" r="15" />
    </svg>
  );
};

export default DefaultPicture;

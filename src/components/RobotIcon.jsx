// RobotIcon: a cute little robot drawn with SVG (no image file needed).
// Props: size = width in pixels.

function RobotIcon({ size = 64 }) {
  return (
    <svg
      className="robot-svg"
      width={size}
      height={size}
      viewBox="0 0 100 100"
      aria-hidden="true"
    >
      {/* antenna */}
      <line x1="50" y1="14" x2="50" y2="26" stroke="#0d3b66" strokeWidth="4" strokeLinecap="round" />
      <circle className="robot-bulb" cx="50" cy="11" r="6" fill="#ffd23f" stroke="#0d3b66" strokeWidth="3" />

      {/* ears */}
      <rect x="9" y="43" width="9" height="20" rx="4.5" fill="#0d3b66" />
      <rect x="82" y="43" width="9" height="20" rx="4.5" fill="#0d3b66" />

      {/* head */}
      <rect x="16" y="26" width="68" height="56" rx="22" fill="#ffffff" stroke="#0d3b66" strokeWidth="4" />

      {/* face screen */}
      <rect x="26" y="37" width="48" height="33" rx="14" fill="#0d3b66" />

      {/* eyes (they blink) */}
      <ellipse className="robot-eye" cx="39" cy="53" rx="5.5" ry="7" fill="#5ef0c0" />
      <ellipse className="robot-eye" cx="61" cy="53" rx="5.5" ry="7" fill="#5ef0c0" />

      {/* smile */}
      <path d="M43 63 Q50 69 57 63" stroke="#5ef0c0" strokeWidth="3" fill="none" strokeLinecap="round" />

      {/* rosy cheeks */}
      <circle cx="30" cy="62" r="3.5" fill="#ff8fa3" opacity="0.8" />
      <circle cx="70" cy="62" r="3.5" fill="#ff8fa3" opacity="0.8" />
    </svg>
  );
}

export default RobotIcon;

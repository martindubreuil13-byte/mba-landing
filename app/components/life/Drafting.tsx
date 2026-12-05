import styles from "./life.module.css";

/** Construction lines behind the opening: decoration only. */
export default function Drafting() {
  return (
    <svg aria-hidden="true" focusable="false" className={styles.drafting} viewBox="0 0 1200 760" preserveAspectRatio="xMidYMid slice" fill="none" stroke="#6f655d" strokeWidth="1">
      <g className={styles.draw}>
        <circle pathLength={1} cx="600" cy="360" r="330" />
        <circle pathLength={1} cx="600" cy="360" r="468" />
        <path pathLength={1} d="M0 360H150M1050 360H1200M600 0V54M600 690V760" />
        <path pathLength={1} d="M30 0L330 300M1170 0L870 300M30 760L300 490M1170 760L900 490" />
        <path pathLength={1} d="M64 96H232M64 90v12M88 92v8M112 92v8M136 92v8M160 92v8M184 92v8M208 92v8M232 90v12" />
        <path pathLength={1} d="M968 664h168v24H968zM992 664v24M1016 664v24M1040 664v24M1064 664v24M1088 664v24M1112 664v24" />
      </g>
      <rect x="1112" y="664" width="24" height="24" fill="#6b1f1f" stroke="none" />
    </svg>
  );
}

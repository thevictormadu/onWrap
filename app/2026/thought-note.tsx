import styles from "./recap.module.css";

export function ThoughtNote({line,title}: {line: string; title?: string}) {
  return <div className={styles.thoughtNote}>
    <span className={styles.catMark} aria-hidden="true">
      <svg className={styles.catHead} viewBox="0 0 32 32" width="29" height="29" fill="none" focusable="false">
        <path d="M5.6 15.1 5.2 5.7a.9.9 0 0 1 1.5-.7l7.1 5.5a14 14 0 0 1 4.4 0L25.3 5a.9.9 0 0 1 1.5.7l-.4 9.4a9.3 9.3 0 0 1 2.1 5.6c0 5.2-5.6 8.3-12.5 8.3S3.5 25.9 3.5 20.7a9.3 9.3 0 0 1 2.1-5.6Z" fill="#0b0f13" stroke="#a8b3bf" strokeWidth="1.15" strokeLinejoin="round"/>
        <path d="m7.6 8.4 3.3 3.1-2.9 1.7zm16.8 0-3.3 3.1 2.9 1.7z" fill="#39434b"/>
        <g className={styles.catEyes}>
          <path d="M8.4 18.9q2.4-1.8 5 .4-2.6 2.4-5-.4Zm15.2 0q-2.4-1.8-5 .4 2.6 2.4 5-.4Z" fill="#91e6a9"/>
          <path className={styles.catPupils} d="M11.2 18.9v1m9.6-1v1" stroke="#0b0f13" strokeLinecap="round"/>
        </g>
        <path d="m14.5 23 1.5 1.4 1.5-1.4M2.7 21.8l4.5 1m-3.7 2.7 3.8-.8m22-2.9-4.5 1m3.7 2.7-3.8-.8" stroke="#a8b3bf" strokeWidth=".9" strokeLinecap="round" strokeLinejoin="round"/>
      </svg>
    </span>
    <div className={styles.thoughtBubble}>
      {title && <h2>{title}</h2>}
      <p>{line}</p>
    </div>
  </div>;
}

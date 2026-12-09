import styles from "./recap.module.css";

export function RabbitNote({line,title}: {line: string; title?: string}) {
  return <div className={styles.rabbitNote}>
    <span className={styles.rabbitMark} aria-hidden="true">
      <svg viewBox="0 0 32 32" width="29" height="29" fill="none" focusable="false">
        <path d="M10 14V6a2 2 0 0 1 4 0v6h4V6a2 2 0 0 1 4 0v8l3 3v7l-3 3H10l-3-3v-7z" fill="currentColor"/>
        <path d="M12 7v5m8-5v5" stroke="#23683d" strokeWidth="1.4" strokeLinecap="round"/>
        <path d="M12 20h.01m8 0h.01" stroke="#0d1c14" strokeWidth="2.2" strokeLinecap="round"/>
        <path d="M15 23.5h2l-1 1z" fill="#23683d"/>
      </svg>
    </span>
    <div className={styles.rabbitBubble}>
      {title && <h2>{title}</h2>}
      <p>{line}</p>
    </div>
  </div>;
}

import styles from './EmptyState.module.css';

// Flat on purpose: it often sits inside a card or a table's frame.
export function EmptyState({ icon, title, description, action }) {
  return (
    <div className={styles.wrap}>
      {icon ? <div className={styles.icon}>{icon}</div> : null}
      {title ? <h3 className={styles.title}>{title}</h3> : null}
      {description ? <p className={styles.description}>{description}</p> : null}
      {action ? <div className={styles.action}>{action}</div> : null}
    </div>
  );
}

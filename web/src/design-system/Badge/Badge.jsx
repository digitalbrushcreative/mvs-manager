import clsx from 'clsx';
import styles from './Badge.module.css';

/**
 * Variants: neutral (default), info, success, warning, danger, gold
 * Or pass a `colour` prop to render with a specific colour.
 */
// Raw values such as "in-progress" read as "In progress".
function label(children) {
  if (typeof children !== 'string' || !/^[a-z][a-z-]*$/.test(children)) return children;
  const words = children.replace(/-/g, ' ');
  return words.charAt(0).toUpperCase() + words.slice(1);
}

export function Badge({ variant = 'neutral', colour, children, className, ...rest }) {
  const style = colour ? { background: colour, color: '#fff' } : undefined;
  return (
    <span className={clsx(styles.badge, styles[`badge_${variant}`], className)} style={style} {...rest}>
      {label(children)}
    </span>
  );
}

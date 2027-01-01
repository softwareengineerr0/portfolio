import { Button } from '@/components/ui/button';
import { Icon } from '@/components/ui/icon';
import styles from './nav-toggle.module.css';

type NavToggleProps = { menuOpen: boolean; onClick: () => void };

/** The menu button on phones */
export function NavToggle({ menuOpen, onClick }: NavToggleProps) {
  return (
    <Button
      iconOnly
      className={styles.toggle}
      data-sound={menuOpen ? 'menuClose' : 'menuOpen'}
      aria-label="Menu"
      aria-expanded={menuOpen}
      onClick={onClick}
    >
      <span className={styles.inner}>
        <Icon className={styles.icon} data-menu data-open={menuOpen} icon="menu" />
        <Icon className={styles.icon} data-close data-open={menuOpen} icon="close" />
      </span>
    </Button>
  );
}

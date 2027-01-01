import { Icon } from '@/components/ui/icon';
import { socialLinks } from '@/content/site';
import { classes } from '@/lib/style';
import styles from './social-links.module.css';

type SocialLinksProps = { className?: string; inNavbar?: boolean };

export function SocialLinks({ className, inNavbar }: SocialLinksProps) {
  return (
    <div className={classes(styles.links, className)}>
      {socialLinks.map(({ label, href, icon }) => (
        <a
          key={label}
          data-navbar-item={inNavbar || undefined}
          className={styles.link}
          aria-label={label}
          href={href}
          target="_blank"
          rel="noopener noreferrer"
        >
          <Icon className={styles.icon} icon={icon} />
        </a>
      ))}
    </div>
  );
}

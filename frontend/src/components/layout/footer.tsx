import { SocialLinks } from './social-links';
import { Text } from '@/components/ui/text';
import { site } from '@/content/site';
import { classes } from '@/lib/style';
import styles from './footer.module.css';

export function Footer({ className }: { className?: string }) {
  return (
    <footer className={classes(styles.footer, className)}>
      <SocialLinks className={styles.social} />
      <Text size="s" align="center">
        <span className={styles.date} suppressHydrationWarning>
          {`© ${new Date().getFullYear()} ${site.name}`}
        </span>
      </Text>
    </footer>
  );
}

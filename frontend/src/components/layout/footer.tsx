import { Link } from '@/components/ui/link';
import { Text } from '@/components/ui/text';
import { site } from '@/content/site';
import { classes } from '@/lib/style';
import styles from './footer.module.css';

export function Footer({ className }: { className?: string }) {
  return (
    <footer className={classes(styles.footer, className)}>
      <Text size="s" align="center">
        <span className={styles.date} suppressHydrationWarning>
          {`© ${new Date().getFullYear()} ${site.name}.`}
        </span>
        <Link
          secondary
          className={styles.link}
          href="https://github.com/HamishMW/portfolio"
        >
          Design based on Hamish Williams
        </Link>
      </Text>
    </footer>
  );
}

import type { MDXComponents } from 'mdx/types';
import type { ComponentPropsWithoutRef } from 'react';
import { Code } from '@/components/ui/code';
import { Heading } from '@/components/ui/heading';
import { Icon } from '@/components/ui/icon';
import { Link } from '@/components/ui/link';
import { List, ListItem } from '@/components/ui/list';
import { Text } from '@/components/ui/text';
import styles from './article-markdown.module.css';

type HeadingProps = ComponentPropsWithoutRef<'h2'>;

const createHeading = (Tag: 'h1' | 'h2' | 'h3' | 'h4', level: 2 | 3 | 4 | 5) =>
  function ArticleHeading({ id, children, ...rest }: HeadingProps) {
    return (
      <Heading className={styles.heading} id={id} level={level} as={Tag} {...rest}>
        {id && (
          <a
            className={styles.headingLink}
            href={`#${id}`}
            aria-label="Link to this heading"
          >
            <Icon icon="link" />
          </a>
        )}
        {children}
      </Heading>
    );
  };

/** How every part of an article looks */
export const articleMarkdown: MDXComponents = {
  h1: createHeading('h1', 2),
  h2: createHeading('h2', 3),
  h3: createHeading('h3', 4),
  h4: createHeading('h4', 5),
  p: props => <Text className={styles.paragraph} size="l" as="p" {...props} />,
  a: ({ href = '', ...props }: ComponentPropsWithoutRef<'a'>) => (
    <Link href={href} {...props} />
  ),
  ul: props => <List className={styles.list} {...props} />,
  ol: props => <List className={styles.list} ordered {...props} />,
  li: props => <ListItem {...props} />,
  pre: props => (
    <div className={styles.pre}>
      <Code {...props} />
    </div>
  ),
  code: props => <code className={styles.code} {...props} />,
  blockquote: props => <blockquote className={styles.blockquote} {...props} />,
  hr: props => <hr className={styles.hr} {...props} />,
  strong: props => <strong className={styles.strong} {...props} />,
};

'use client';

import { useEffect, useRef, useState, type ComponentPropsWithoutRef } from 'react';
import { Button } from './button';
import { Icon } from './icon';
import { Transition } from './transition';
import styles from './code.module.css';

/** A block of code with a copy button */
export function Code(props: ComponentPropsWithoutRef<'pre'>) {
  const [copied, setCopied] = useState(false);
  const preRef = useRef<HTMLPreElement>(null);

  useEffect(() => {
    if (!copied) return;
    const timer = setTimeout(() => setCopied(false), 2000);
    return () => clearTimeout(timer);
  }, [copied]);

  const handleCopy = async () => {
    await navigator.clipboard.writeText(preRef.current?.textContent ?? '');
    setCopied(true);
  };

  return (
    <div className={styles.code}>
      <pre ref={preRef} {...props} />
      <div className={styles.actions}>
        <Button iconOnly onClick={handleCopy} aria-label="Copy">
          <span className={styles.copyIcon}>
            <Transition in={!copied}>
              {({ visible }) => <Icon icon="copy" data-visible={visible} />}
            </Transition>
            <Transition in={copied}>
              {({ visible }) => <Icon icon="check" data-visible={visible} />}
            </Transition>
          </span>
        </Button>
      </div>
    </div>
  );
}

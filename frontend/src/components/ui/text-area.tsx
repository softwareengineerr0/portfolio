'use client';

import { useEffect, useRef, type ComponentPropsWithoutRef } from 'react';
import { classes } from '@/lib/style';
import styles from './text-area.module.css';

/** A message box that grows while someone types */
export function TextArea({
  className,
  value,
  ...rest
}: ComponentPropsWithoutRef<'textarea'>) {
  const textAreaRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    const textArea = textAreaRef.current;
    if (!textArea) return;
    textArea.style.height = 'auto';
    textArea.style.height = `${textArea.scrollHeight}px`;
  }, [value]);

  return (
    <textarea
      className={classes(styles.textarea, className)}
      ref={textAreaRef}
      rows={1}
      value={value}
      {...rest}
    />
  );
}

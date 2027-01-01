'use client';

import {
  useId,
  useState,
  type ChangeEventHandler,
  type CSSProperties,
  type FocusEvent,
  type FocusEventHandler,
  type FormEventHandler,
} from 'react';
import { classes, msToNum } from '@/lib/style';
import { tokens } from '@/lib/theme';
import { Icon } from './icon';
import { TextArea } from './text-area';
import { Transition } from './transition';
import styles from './input.module.css';

type Field = HTMLInputElement | HTMLTextAreaElement;

type InputProps = {
  label: string;
  name: string;
  value: string;
  onChange: ChangeEventHandler<Field>;
  onBlur?: FocusEventHandler<Field>;
  onInvalid?: FormEventHandler<Field>;
  error?: string;
  type?: 'text' | 'email';
  multiline?: boolean;
  required?: boolean;
  maxLength?: number;
  autoComplete?: string;
  tabIndex?: number;
  className?: string;
  style?: CSSProperties;
  'data-status'?: string;
  'aria-hidden'?: boolean;
};

export function Input({
  label,
  name,
  value,
  onChange,
  onBlur,
  onInvalid,
  error,
  type = 'text',
  multiline,
  required,
  maxLength,
  autoComplete,
  tabIndex,
  className,
  ...rest
}: InputProps) {
  const [focused, setFocused] = useState(false);
  const id = useId();
  const errorId = `${id}-error`;

  const fieldProps = {
    className: styles.input,
    id,
    name,
    value,
    onChange,
    onInvalid,
    required,
    maxLength,
    autoComplete,
    tabIndex,
    'aria-invalid': !!error,
    'aria-describedby': error ? errorId : undefined,
    onFocus: () => setFocused(true),
    onBlur: (event: FocusEvent<Field>) => {
      setFocused(false);
      onBlur?.(event);
    },
  };

  return (
    <div className={classes(styles.container, className)} data-error={!!error} {...rest}>
      <div className={styles.content}>
        <label
          className={styles.label}
          data-focused={focused}
          data-filled={!!value}
          htmlFor={id}
        >
          {label}
        </label>
        {multiline ? <TextArea {...fieldProps} /> : <input type={type} {...fieldProps} />}
        <div className={styles.underline} data-focused={focused} />
      </div>
      <Transition unmount in={!!error} timeout={msToNum(tokens.base.durationM)}>
        {({ visible }) => (
          <div className={styles.error} data-visible={visible} id={errorId} role="alert">
            <div className={styles.errorMessage}>
              <Icon icon="error" />
              {error}
            </div>
          </div>
        )}
      </Transition>
    </div>
  );
}

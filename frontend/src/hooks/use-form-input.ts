'use client';

import { useState, type ChangeEvent, type FocusEvent, type FormEvent } from 'react';

type Field = HTMLInputElement | HTMLTextAreaElement;

/** Keeps the value and the error message of one form field */
export function useFormInput(initialValue = '') {
  const [value, setValue] = useState(initialValue);
  const [error, setError] = useState<string>();
  const [isDirty, setIsDirty] = useState(false);

  return {
    value,
    error,
    onChange: (event: ChangeEvent<Field>) => {
      setValue(event.target.value);
      setIsDirty(true);
      if (error && event.target.checkValidity()) setError(undefined);
    },
    onBlur: (event: FocusEvent<Field>) => {
      if (isDirty) event.target.checkValidity();
    },
    onInvalid: (event: FormEvent<Field>) => {
      // Show our own message, not the one from the browser
      event.preventDefault();
      setError(event.currentTarget.validationMessage);
    },
  };
}

import { useCallback, useState } from 'react';

/**
 * Per-field validation for forms built with FormField.
 *
 *   const fe = useFieldErrors();
 *   if (!fe.check({ name: !form.name.trim() && 'Enter a name.' })) return;
 *   <FormField label="Name" error={fe.errors.name}>…
 *
 * check() keeps the messages that are truthy, shows them under their fields
 * and moves focus to the first invalid field. It returns true when all pass.
 */
export function useFieldErrors() {
  const [errors, setErrors] = useState({});

  const check = useCallback((rules) => {
    const found = Object.fromEntries(Object.entries(rules).filter(([, message]) => message));
    setErrors(found);
    const ok = Object.keys(found).length === 0;
    if (!ok) {
      requestAnimationFrame(() => {
        const dialogs = document.querySelectorAll('[role="dialog"]');
        const scope = dialogs.length ? dialogs[dialogs.length - 1] : document;
        scope.querySelector('[aria-invalid="true"]')?.focus();
      });
    }
    return ok;
  }, []);

  const clear = useCallback((key) => {
    setErrors((prev) => {
      if (!(key in prev)) return prev;
      const next = { ...prev };
      delete next[key];
      return next;
    });
  }, []);

  const reset = useCallback(() => setErrors({}), []);

  return { errors, check, clear, reset };
}

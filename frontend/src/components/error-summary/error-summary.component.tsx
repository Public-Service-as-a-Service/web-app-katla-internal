'use client';

import type { FormFieldError } from '@components/json/utils/error-summary';
import { Alert } from '@sk-web-gui/react';
import { focusInvalidField } from '@utils/focus-first-error';
import { forwardRef } from 'react';
import { useTranslation } from 'react-i18next';

interface ErrorSummaryProps {
  errors: FormFieldError[];
}

/**
 * The list of what stops the form from being sent, above the form. Focus moves here when Skicka
 * finds errors, and each line links to its field.
 */
export const ErrorSummary = forwardRef<HTMLDivElement, ErrorSummaryProps>(function ErrorSummary({ errors }, ref) {
  const { t } = useTranslation();

  return (
    <div ref={ref} tabIndex={-1} className="outline-none" data-cy="error-summary">
      <Alert type="error">
        <Alert.Icon />
        <Alert.Content>
          <Alert.Content.Title>{t('forms:summary.title', { count: errors.length })}</Alert.Content.Title>
          <ul className="m-0 mt-8 list-disc pl-20">
            {errors.map((error) => (
              <li key={error.fieldId}>
                <a
                  href={`#${error.fieldId}`}
                  className="underline"
                  onClick={(event) => {
                    event.preventDefault();
                    focusInvalidField(error.fieldId);
                  }}
                >
                  {error.label}: {error.message}
                </a>
              </li>
            ))}
          </ul>
        </Alert.Content>
      </Alert>
    </div>
  );
});

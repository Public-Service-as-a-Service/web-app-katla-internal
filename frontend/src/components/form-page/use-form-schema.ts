import type { SchemaResponseDTO } from '@data-contracts/backend/data-contracts';
import { FormSchemaNotFoundError, getLatestFormSchema } from '@services/form-schema-service';
import { useCallback, useEffect, useState } from 'react';

type FormSchemaState =
  { status: 'loading' } | { status: 'ready'; form: SchemaResponseDTO } | { status: 'not-found' } | { status: 'failed' };

/**
 * The latest version of a form's schema and ui schema. A form that does not exist is told apart
 * from one that could not be fetched, because only the latter is worth retrying.
 */
export function useFormSchema(formId: string) {
  const [state, setState] = useState<FormSchemaState>({ status: 'loading' });
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    let active = true;
    setState({ status: 'loading' });

    getLatestFormSchema(formId)
      .then((form) => {
        if (active) setState({ status: 'ready', form });
      })
      .catch((error: unknown) => {
        if (active) setState({ status: error instanceof FormSchemaNotFoundError ? 'not-found' : 'failed' });
      });

    return () => {
      active = false;
    };
  }, [formId, attempt]);

  const retry = useCallback(() => {
    setAttempt((current) => current + 1);
  }, []);

  return { state, retry };
}

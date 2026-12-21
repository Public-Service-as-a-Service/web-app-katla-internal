import { type FormSummary, listForms } from '@services/form-schema-service';
import { useCallback, useEffect, useState } from 'react';

type FormListState = { status: 'loading' } | { status: 'ready'; forms: FormSummary[] } | { status: 'failed' };

/** The forms a signed-in user can fill in, with a way to try again when they could not be fetched. */
export function useFormList() {
  const [state, setState] = useState<FormListState>({ status: 'loading' });
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    let active = true;
    setState({ status: 'loading' });

    listForms()
      .then((forms) => {
        if (active) setState({ status: 'ready', forms });
      })
      .catch(() => {
        if (active) setState({ status: 'failed' });
      });

    return () => {
      active = false;
    };
  }, [attempt]);

  const retry = useCallback(() => {
    setAttempt((current) => current + 1);
  }, []);

  return { state, retry };
}

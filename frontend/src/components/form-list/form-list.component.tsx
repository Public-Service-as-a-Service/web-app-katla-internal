'use client';

import { Alert, Button, Spinner } from '@sk-web-gui/react';
import { ChevronRight } from 'lucide-react';
import NextLink from 'next/link';
import { useTranslation } from 'react-i18next';

import { useFormList } from './use-form-list';

/**
 * Every form, to choose one to fill in. A stand-in for the kommun's Min startsida until it works,
 * and removed then.
 */
export function FormList() {
  const { t } = useTranslation();
  const { state, retry } = useFormList();

  return (
    <section className="flex flex-col gap-20 w-full max-w-[960px] mx-auto">
      <header className="flex flex-col gap-8">
        <h1 className="m-0">{t('forms:list.title')}</h1>
        <p className="m-0">{t('forms:list.description')}</p>
      </header>

      {state.status === 'loading' && (
        <div className="flex justify-center py-64" aria-busy="true">
          <Spinner size={4} aria-label={t('forms:list.loading')} />
        </div>
      )}

      {state.status === 'failed' && (
        <div className="flex flex-col gap-24">
          <Alert type="error">
            <Alert.Icon />
            <Alert.Content>
              <Alert.Content.Title>{t('forms:list.load_error.title')}</Alert.Content.Title>
              <Alert.Content.Description>{t('forms:list.load_error.text')}</Alert.Content.Description>
            </Alert.Content>
          </Alert>
          <div>
            <Button variant="secondary" onClick={retry}>
              {t('forms:list.load_error.retry')}
            </Button>
          </div>
        </div>
      )}

      {state.status === 'ready' && state.forms.length === 0 && <p className="m-0">{t('forms:list.empty')}</p>}

      {state.status === 'ready' && state.forms.length > 0 && (
        <ul className="m-0 flex list-none flex-col gap-12 p-0">
          {state.forms.map(({ formKey, name, description }) => (
            <li key={formKey}>
              <NextLink
                href={`/formular/${encodeURIComponent(formKey)}`}
                className="flex items-center justify-between gap-16 rounded-16 border-1 border-divider bg-background-content p-24 text-dark-primary no-underline hover:bg-background-200 focus-visible:ring"
              >
                <span className="flex flex-col gap-4">
                  <strong className="text-large">{name}</strong>
                  {description && <span className="text-dark-secondary">{description}</span>}
                </span>
                <ChevronRight className="shrink-0" aria-hidden />
              </NextLink>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}

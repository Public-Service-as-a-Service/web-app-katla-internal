'use client';

import { ErrorSummary } from '@components/error-summary/error-summary.component';
import SchemaForm from '@components/json/schema/schema-form.component';
import type { FormFieldError } from '@components/json/utils/error-summary';
import type { RJSFSchema, UiSchema } from '@rjsf/utils';
import { Alert, Breadcrumb, Button, Link, Spinner } from '@sk-web-gui/react';
import { startPageUrl } from '@utils/start-page-url';
import { useEffect, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';

import { FormRenderBoundary } from './form-render-boundary.component';
import { useFormSchema } from './use-form-schema';

interface FormPageProps {
  formId: string;
}

/** The id of the form element, so the buttons above and below the form can submit it. */
const FORM_ELEMENT_ID = 'schema-form';

/** The start page may be outside this app, so Avbryt leaves with a full page load. */
const leaveForm = () => {
  window.location.assign(startPageUrl);
};

function FormActions() {
  const { t } = useTranslation();
  return (
    <div className="flex gap-12">
      <Button variant="secondary" size="sm" rounded onClick={leaveForm}>
        {t('forms:page.cancel')}
      </Button>
      <Button variant="primary" size="sm" rounded type="submit" form={FORM_ELEMENT_ID}>
        {t('forms:submit_button_default')}
      </Button>
    </div>
  );
}

function ErrorMessage({ title, text }: { title: string; text: string }) {
  return (
    <Alert type="error">
      <Alert.Icon />
      <Alert.Content>
        <Alert.Content.Title>{title}</Alert.Content.Title>
        <Alert.Content.Description>{text}</Alert.Content.Description>
      </Alert.Content>
    </Alert>
  );
}

/** One form, fetched by its id (the schema name) and rendered with the form engine. */
export function FormPage({ formId }: FormPageProps) {
  const { t } = useTranslation();
  const { state, retry } = useFormSchema(formId);

  const [errors, setErrors] = useState<FormFieldError[]>([]);
  const [submitAttempt, setSubmitAttempt] = useState(0);
  const summaryRef = useRef<HTMLDivElement>(null);

  // Every failed Skicka moves focus to the summary, also when the errors are the same as last time.
  useEffect(() => {
    if (errors.length > 0) summaryRef.current?.focus();
  }, [errors, submitAttempt]);

  if (state.status === 'loading') {
    return (
      <section className="flex justify-center py-64" aria-busy="true">
        <Spinner size={4} aria-label={t('forms:page.loading')} />
      </section>
    );
  }

  if (state.status === 'not-found') {
    return (
      <section className="flex flex-col gap-24 w-full max-w-[960px] mx-auto">
        <ErrorMessage title={t('forms:page.not_found.title')} text={t('forms:page.not_found.text')} />
        <div>
          <Link href={startPageUrl}>← {t('layout:header.start_page')}</Link>
        </div>
      </section>
    );
  }

  if (state.status === 'failed') {
    return (
      <section className="flex flex-col gap-24 w-full max-w-[960px] mx-auto">
        <ErrorMessage title={t('forms:page.load_error.title')} text={t('forms:page.load_error.text')} />
        <div>
          <Button variant="secondary" onClick={retry}>
            {t('forms:page.load_error.retry')}
          </Button>
        </div>
      </section>
    );
  }

  const { schemaId } = state.form;
  const schema = state.form.schema as RJSFSchema;
  // A schema without a title still needs a heading and a breadcrumb, so its name stands in.
  const title = typeof schema.title === 'string' && schema.title.trim() ? schema.title : (state.form.name ?? formId);
  const uiSchema = state.form.uiSchema as UiSchema<Record<string, unknown>>;
  // The page shows the description under the title, so the form does not repeat it at the top.
  const formUiSchema = { ...uiSchema, 'ui:options': { ...uiSchema['ui:options'], hideDescription: true } };

  return (
    <section className="flex flex-col gap-20 w-full max-w-[960px] mx-auto">
      <Breadcrumb>
        <Breadcrumb.Item>
          <Breadcrumb.Link href={startPageUrl}>{t('layout:header.start_page')}</Breadcrumb.Link>
        </Breadcrumb.Item>
        <Breadcrumb.Item currentPage>
          <Breadcrumb.Link href="#">{title}</Breadcrumb.Link>
        </Breadcrumb.Item>
      </Breadcrumb>

      <header className="flex flex-col gap-20">
        <div className="flex flex-wrap items-center justify-between gap-16">
          <h1 className="m-0">{title}</h1>
          <FormActions />
        </div>
        {schema.description && <p className="m-0">{schema.description}</p>}
        {errors.length > 0 && <ErrorSummary ref={summaryRef} errors={errors} />}
      </header>

      <div className="rounded-16 border-1 border-divider bg-background-content p-16 md:p-32">
        <FormRenderBoundary
          // The form's state belongs to one schema version; a new version starts it over.
          key={schemaId}
          fallback={
            <div className="flex flex-col gap-16">
              <ErrorMessage title={t('forms:page.render_error.title')} text={t('forms:page.render_error.text')} />
              <div>
                <Link href={startPageUrl}>← {t('layout:header.start_page')}</Link>
              </div>
            </div>
          }
        >
          <SchemaForm
            id={FORM_ELEMENT_ID}
            schemaId={schemaId}
            schema={schema}
            uiSchema={formUiSchema}
            hideSubmitButton
            onErrors={(next) => {
              setErrors(next);
              setSubmitAttempt((current) => current + 1);
            }}
          />
        </FormRenderBoundary>
      </div>

      <div className="flex justify-end">
        <FormActions />
      </div>
    </section>
  );
}

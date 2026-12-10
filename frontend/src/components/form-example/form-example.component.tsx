'use client';

import SchemaForm from '@components/json/schema/schema-form.component';
import type { SchemaResponseDTO } from '@data-contracts/backend/data-contracts';
import type { UiSchema } from '@rjsf/utils';
import { getLatestFormSchema } from '@services/form-schema-service';
import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';

// TODO: byt mot schemanamnet som finns i JSON-schema-tjänsten
const SCHEMA_NAME = 'aot_alcohol_serving_permit_application_permanent_serving';

export const FormExample = () => {
  const { t } = useTranslation();
  const [bundle, setBundle] = useState<SchemaResponseDTO | null>(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    let active = true;
    getLatestFormSchema(SCHEMA_NAME)
      .then((res) => {
        if (active) setBundle(res);
      })
      .catch(() => {
        if (active) setFailed(true);
      });
    return () => {
      active = false;
    };
  }, []);

  if (failed) return <p role="alert">{t('form-example:load_error')}</p>;
  if (!bundle) return <p>{t('form-example:loading')}</p>;

  return (
    <section className="flex flex-col gap-16 max-w-screen-lg">
      <h1>{bundle.name ?? t('form-example:title')}</h1>
      <SchemaForm
        schemaId={bundle.schemaId}
        schema={bundle.schema}
        uiSchema={bundle.uiSchema as UiSchema<Record<string, unknown>>}
      />
    </section>
  );
};

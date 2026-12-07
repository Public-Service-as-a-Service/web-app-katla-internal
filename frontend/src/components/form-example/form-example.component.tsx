'use client';

import type { SchemaResponseDTO } from '@data-contracts/backend/data-contracts';
import Form from '@rjsf/core';
import validator from '@rjsf/validator-ajv8';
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
      <Form schema={bundle.schema} validator={validator} />
    </section>
  );
};

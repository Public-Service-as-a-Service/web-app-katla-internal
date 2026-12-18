/**
 * The form engine in components/json is copied from web-app-katla-external,
 * frontend/src/components/json, branch develop, commit 8dbf56f (2026-12-07).
 *
 * Changed from the source:
 * - utils/schema-utils.ts is removed (AOT's errand handling)
 * - utils/schema-stops.ts has no validateErrandStops; stops are checked on submit
 * - ObjectFieldTemplate has no ErrandContentLock, SectionStatusLabel, appConfig or
 *   "mark as done"; ErrorAlert is replaced with sk-web-gui's Alert
 * - locales/sv/forms.json and validation.json only hold the keys the engine uses
 * - SchemaForm calls focusFirstInvalidField on submit (in external the errand page does)
 * - `??` instead of `||` in schema-form-error-handling.ts (lint rule here)
 * - Unused AOT functions are removed (fieldTitleFromSchema, getJsonValueSchemaValidator), and
 *   exports only used within their own file are no longer exported (knip)
 * - SchemaForm takes an `id` for the form element, so buttons outside the form can submit it
 * - SchemaForm reports errors and active x-stops through onErrors, for an error summary
 * - AJV's `if` errors ("must match then schema") are dropped; the `required` error names the field
 * - Validation goes live after the first submit attempt, also when it fails (in external only
 *   after a valid one)
 * - A list's description is drawn under its title by ArrayFieldTemplate, through the shared
 *   FieldDescription (in external FieldTemplate draws it, so it lands above the title)
 * - Table rows are titled from `ui:options.itemTitle` ("Period 1"), so ArrayFieldTemplate draws
 *   its rows itself instead of through the ArrayFieldItemTemplate in the registry
 * - Fields defined only in if/then branches are found too, so their conditions also work in tables
 * - An unknown `ui:widget` name falls back to the default widget instead of crashing the form
 * Compare with the source using this list before pulling in new changes from it.
 */

'use client';
import { ArrayFieldTemplate } from '@components/json/fields/array-field-template.component';
import { FieldTemplate } from '@components/json/fields/field-template.component';
import { ObjectFieldTemplate } from '@components/json/fields/object-field-template.component';
import { SubmitButtonFieldTemplate } from '@components/json/fields/submit-button-field-template.component';
import { withKnownWidgets } from '@components/json/utils/known-widgets';
import { ROW_INDEX_PLACEHOLDER } from '@components/json/utils/row-index-placeholder';
import { stripHiddenFields } from '@components/json/utils/schema-conditions';
import { jsonWidgets } from '@components/json/widgets';
import Form, { IChangeEvent } from '@rjsf/core';
import type { RJSFSchema, RJSFValidationError, UiSchema } from '@rjsf/utils';
import { focusFirstInvalidField } from '@utils/focus-first-error';
import { activeStops, stopAnchor, stopsOfSchema } from '@utils/schema-stops';
import { useCallback, useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';

import { errorSummaryOf, type FormFieldError } from '../utils/error-summary';
import createJsonErrorTransformer from '../utils/schema-form-error-handling';
import { getFormSchemaValidator } from './form-schema-validator';

/**
 * An object's properties, including those that only exist in its if/then branches. A schema may
 * define a conditional field there instead of in `properties`.
 */
function allPropertiesOf(schema: RJSFSchema): [string, RJSFSchema][] {
  const branches = Array.isArray(schema.allOf) ? (schema.allOf as RJSFSchema[]) : [];
  const parts = [schema, schema.then, ...branches.map((branch) => branch.then)].filter(
    (part): part is RJSFSchema => typeof part === 'object' && part !== null
  );
  return parts.flatMap((part) => Object.entries((part.properties ?? {}) as Record<string, RJSFSchema>));
}

/**
 * RJSF names a nested field `${parentId}_${propertyName}`. The ids are built here rather than
 * parsed back, because a property name may itself contain the separator (`ansokan_6116`).
 */
function collectSchemasById(schema: RJSFSchema, id = 'root', collected: Record<string, RJSFSchema> = {}) {
  collected[id] = schema;
  for (const [name, child] of allPropertiesOf(schema)) {
    const childId = `${id}_${name}`;
    if (child.type === 'object') collectSchemasById(child, childId, collected);
    // Every row of a dynamic table renders from the same item schema, but RJSF numbers the rows in
    // the id. The row number is not known here, so the schema is stored under the placeholder the
    // lookup below puts back.
    const items = child.items as RJSFSchema | undefined;
    if (child.type === 'array' && items?.type === 'object') {
      collectSchemasById(items, `${childId}_${ROW_INDEX_PLACEHOLDER}`, collected);
    }
  }
  return collected;
}

interface SchemaFormProps {
  /** The id of the `<form>` element, so buttons outside the form can submit it (`form` attribute). */
  id?: string;
  schemaId: string;
  schema: RJSFSchema;
  uiSchema?: UiSchema<Record<string, unknown>>;
  formData?: Record<string, unknown>;
  onChange?: (data: Record<string, unknown>, e?: IChangeEvent) => void;
  onSubmit?: (payload: Record<string, unknown>, e: IChangeEvent) => void;
  /**
   * Called on every submit attempt with what is wrong, or an empty list when the form was sent.
   * When given, the caller shows the errors and moves focus; the form does not.
   */
  onErrors?: (errors: FormFieldError[]) => void;
  hideSubmitButton?: boolean;
  showValidation?: boolean;
  disabled?: boolean;
  compact?: boolean;
}

export default function SchemaForm({
  id,
  schemaId,
  schema,
  uiSchema = {},
  formData,
  onChange,
  onSubmit,
  onErrors,
  hideSubmitButton = false,
  showValidation,
  disabled = false,
  compact = false,
}: SchemaFormProps) {
  const { t } = useTranslation('validation');
  const { t: tForms } = useTranslation();
  const [localData, setLocalData] = useState<Record<string, unknown>>({});
  const [hasSubmitted, setHasSubmitted] = useState(false);

  const data = formData ?? localData;
  const shouldValidate = showValidation ?? hasSubmitted;
  const validator = useMemo(() => getFormSchemaValidator(schemaId), [schemaId]);

  // A branch the user has navigated away from must not keep submitting its answers, so the data of
  // fields that are no longer visible is dropped as it changes.
  const handleChange = useCallback(
    (e: IChangeEvent<Record<string, unknown>>) => {
      const fd = stripHiddenFields(schema, e.formData);
      if (formData !== undefined) {
        onChange?.(fd, e);
      } else {
        setLocalData(fd);
      }
    },
    [formData, onChange, schema]
  );

  const reportErrors = useCallback(
    (errors: FormFieldError[]) => {
      setHasSubmitted(true);
      if (onErrors) {
        onErrors(errors);
        return;
      }
      // The error marks render in the next update, so focus moves once they are in place.
      requestAnimationFrame(() => {
        focusFirstInvalidField();
      });
    },
    [onErrors]
  );

  const handleSubmit = useCallback(
    (e: IChangeEvent<Record<string, unknown>>) => {
      const answers = e.formData ?? {};

      // A stop is an answer the form cannot be sent with. The schema itself is valid, so the stops
      // are checked here, after the engine's own validation has passed.
      const stops = activeStops(stopsOfSchema(schema), answers).flatMap((stop) => {
        const anchor = stopAnchor(stop);
        if (!anchor) return [];
        const title = (schema.properties?.[anchor] as RJSFSchema | undefined)?.title;
        return [{ fieldId: `root_${anchor}`, label: title ?? anchor, message: stop.text }];
      });
      if (stops.length > 0) {
        reportErrors(stops);
        return;
      }

      setHasSubmitted(true);
      onErrors?.([]);
      onSubmit?.(answers, e);
    },
    [onErrors, onSubmit, reportErrors, schema]
  );

  const handleError = useCallback(
    (errors: RJSFValidationError[]) => {
      reportErrors(errorSummaryOf(errors, schema, tForms, uiSchema));
    },
    [reportErrors, schema, tForms, uiSchema]
  );

  // A widget name this app does not have must not take the form down: the field gets the default
  // widget for its type, and the name is logged so the schema can be fixed.
  const knownUiSchema = useMemo(
    () =>
      withKnownWidgets(uiSchema, jsonWidgets, (widget, path) => {
        console.warn(`Unknown widget '${widget}' at ${path} in schema ${schemaId}; using the default widget`);
      }),
    [uiSchema, schemaId]
  );

  const errorTransformer = useMemo(() => createJsonErrorTransformer(schema, t), [schema, t]);

  // Passes the original schema through formContext so ObjectFieldTemplate can read the
  // conditionals. `schemaById` is keyed the way RJSF builds field ids, so a nested object is
  // matched to its own sub-schema rather than to the root's.
  const schemaById = useMemo(() => collectSchemasById(schema), [schema]);
  const formContext = useMemo(
    () => ({ originalSchema: schema, schemaById, compact, validationActive: shouldValidate }),
    [schema, schemaById, compact, shouldValidate]
  );

  return (
    <Form
      id={id}
      schema={schema}
      uiSchema={knownUiSchema}
      formData={data}
      formContext={formContext}
      onChange={handleChange}
      onSubmit={handleSubmit}
      onError={handleError}
      validator={validator}
      widgets={jsonWidgets}
      templates={{
        // ArrayFieldTemplate draws its rows with its own ArrayFieldItemTemplate, to pass on the itemTitle
        ArrayFieldTemplate,
        FieldTemplate,
        ObjectFieldTemplate,
        ButtonTemplates: {
          SubmitButton: hideSubmitButton ? () => null : SubmitButtonFieldTemplate,
        },
      }}
      // A `oneOf` of consts is how the schemas state a choice; RJSF would otherwise default every
      // such question to its first alternative, filing answers the citizen never gave and
      // revealing the fields that depend on them.
      experimental_defaultFormStateBehavior={{ constAsDefaults: 'skipOneOf' }}
      transformErrors={errorTransformer}
      noHtml5Validate
      showErrorList={false}
      liveValidate={shouldValidate}
      disabled={disabled}
    />
  );
}

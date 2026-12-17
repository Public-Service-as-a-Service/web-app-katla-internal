import type { RJSFSchema, RJSFValidationError } from '@rjsf/utils';
import type { TFunction } from 'i18next';

import { itemTitleOf, rowTitle, uiSchemaBelow } from './row-title';

/** One line in the error summary: which field, what is wrong, and where to go to fix it. */
export interface FormFieldError {
  /** The RJSF id of the field, e.g. `root_sickNotePeriods_0_usesTimeCare`. */
  fieldId: string;
  label: string;
  message: string;
}

const isSchema = (value: unknown): value is RJSFSchema =>
  typeof value === 'object' && value !== null && !Array.isArray(value);

/** A property's schema, including properties that only exist in an if/then branch. */
function propertySchemaOf(schema: RJSFSchema, name: string): RJSFSchema | undefined {
  const branches = Array.isArray(schema.allOf) ? schema.allOf.filter(isSchema) : [];
  const parts = [schema, ...[schema.then, ...branches.map((branch) => branch.then)].filter(isSchema)];

  for (const part of parts) {
    const property: unknown = (part.properties as Record<string, unknown> | undefined)?.[name];
    if (isSchema(property)) return property;
  }
  return undefined;
}

/** `.sickNotePeriods.0.usesTimeCare` → `['sickNotePeriods', '0', 'usesTimeCare']` */
const pathOf = (property: string | undefined) => (property ?? '').split('.').filter(Boolean);

/**
 * What to do about a missing answer, phrased for the kind of question: a date, a time, a choice
 * or free text.
 */
function requiredAction(field: RJSFSchema | undefined, t: TFunction): string {
  if (field?.format === 'date') return t('forms:summary.required_date');
  if (field?.format === 'time') return t('forms:summary.required_time');
  if (Array.isArray(field?.oneOf) || Array.isArray(field?.enum)) return t('forms:summary.required_choice');
  return t('forms:summary.required_text');
}

const isStringArray = (value: unknown): value is string[] =>
  Array.isArray(value) && value.every((item) => typeof item === 'string');

/** The order of the questions on the page: `ui:order`, or else the fields of the sections in turn. */
function pageOrderOf(uiSchema: Record<string, unknown>): string[] {
  const order = uiSchema['ui:order'];
  if (isStringArray(order)) return order;

  const sections = uiSchema['ui:sections'];
  if (!Array.isArray(sections)) return [];
  return sections.flatMap((section: unknown) => {
    const fields = (section as { fields?: unknown } | null)?.fields;
    return isStringArray(fields) ? fields : [];
  });
}

/**
 * Turns the form engine's validation errors into summary lines. The label is the field's title,
 * prefixed with the row for fields in a table: "Rad 1, Från och med", or "Period 1, Från och med"
 * when the table's ui schema has an `itemTitle`. One line per field, in the order the questions
 * appear on the page (`ui:order`), not the order the validator found them.
 */
export function errorSummaryOf(
  errors: RJSFValidationError[],
  schema: RJSFSchema,
  t: TFunction,
  uiSchema: Record<string, unknown> = {}
): FormFieldError[] {
  const order = pageOrderOf(uiSchema);
  const rank = (error: RJSFValidationError) => {
    const index = order.indexOf(pathOf(error.property)[0] ?? '');
    return index === -1 ? order.length : index;
  };
  const sorted = [...errors].sort((a, b) => rank(a) - rank(b));

  const lines = new Map<string, FormFieldError>();

  for (const error of sorted) {
    const path = pathOf(error.property);
    if (path.length === 0) continue;

    const fieldId = ['root', ...path].join('_');
    if (lines.has(fieldId)) continue;

    const labelParts: string[] = [];
    let current: RJSFSchema | undefined = schema;
    let currentUi: unknown = uiSchema;
    for (const segment of path) {
      if (/^\d+$/.test(segment)) {
        const position = Number(segment) + 1;
        labelParts.push(rowTitle(itemTitleOf(currentUi), position, t('forms:array.row', { position })));
        current = isSchema(current?.items) ? current.items : undefined;
        currentUi = uiSchemaBelow(currentUi, 'items');
      } else {
        current = current ? propertySchemaOf(current, segment) : undefined;
        currentUi = uiSchemaBelow(currentUi, segment);
      }
    }
    labelParts.push(typeof current?.title === 'string' ? current.title : (path.at(-1) ?? ''));

    const message = error.name === 'required' ? requiredAction(current, t) : (error.message ?? '');
    lines.set(fieldId, { fieldId, label: labelParts.join(', '), message });
  }

  return [...lines.values()];
}

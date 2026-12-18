import type { RJSFSchema, RJSFValidationError } from '@rjsf/utils';
import type { TFunction } from 'i18next';
import { describe, expect, it } from 'vitest';

import { errorSummaryOf } from './error-summary';

// Returns the key, with the row number, so the tests can see which text was chosen.
const t = ((key: string, options?: { position?: number }) =>
  options?.position === undefined ? key : `${key} ${options.position}`) as unknown as TFunction;

const schema: RJSFSchema = {
  type: 'object',
  properties: {
    name: { type: 'string', title: 'Namn' },
    payType: { type: 'string', title: 'Löneform', oneOf: [{ const: 'MONTHLY', title: 'Månadsavlönad' }] },
  },
  allOf: [
    {
      if: { properties: { payType: { const: 'MONTHLY' } } },
      then: {
        properties: {
          firstSickDay: { type: 'string', format: 'date', title: 'Första sjukdag' },
          periods: {
            type: 'array',
            items: { type: 'object', properties: { from: { type: 'string', format: 'time', title: 'Från' } } },
          },
        },
      },
    },
  ],
};

const error = (name: string, property: string, message = 'Obligatoriskt fält'): RJSFValidationError => ({
  name,
  property,
  message,
  stack: message,
});

describe('errorSummaryOf', () => {
  it('names the field by its title and says what to do for each kind of question', () => {
    expect(
      errorSummaryOf(
        [error('required', '.name'), error('required', '.payType'), error('required', '.firstSickDay')],
        schema,
        t
      )
    ).toEqual([
      { fieldId: 'root_name', label: 'Namn', message: 'forms:summary.required_text' },
      { fieldId: 'root_payType', label: 'Löneform', message: 'forms:summary.required_choice' },
      { fieldId: 'root_firstSickDay', label: 'Första sjukdag', message: 'forms:summary.required_date' },
    ]);
  });

  it('prefixes a field in a table with its row', () => {
    expect(errorSummaryOf([error('required', '.periods.1.from')], schema, t)).toEqual([
      { fieldId: 'root_periods_1_from', label: 'forms:array.row 2, Från', message: 'forms:summary.required_time' },
    ]);
  });

  it("names the row by the table's itemTitle", () => {
    const uiSchema = { periods: { 'ui:options': { itemTitle: 'Period' } } };
    expect(errorSummaryOf([error('required', '.periods.1.from')], schema, t, uiSchema)).toEqual([
      { fieldId: 'root_periods_1_from', label: 'Period 2, Från', message: 'forms:summary.required_time' },
    ]);
  });

  it('keeps the message of other errors, and lists each field once', () => {
    expect(
      errorSummaryOf([error('pattern', '.name', 'Fel format'), error('minLength', '.name', 'För kort')], schema, t)
    ).toEqual([{ fieldId: 'root_name', label: 'Namn', message: 'Fel format' }]);
  });

  it('lists the fields in the order of the page, not of the validator', () => {
    const lines = errorSummaryOf([error('required', '.firstSickDay'), error('required', '.name')], schema, t, {
      'ui:order': ['name', 'payType', 'firstSickDay'],
    });
    expect(lines.map((line) => line.fieldId)).toEqual(['root_name', 'root_firstSickDay']);
  });

  it('uses the order of the sections when there is no ui:order', () => {
    const lines = errorSummaryOf([error('required', '.firstSickDay'), error('required', '.name')], schema, t, {
      'ui:sections': [
        { id: 'a', title: 'A', fields: ['name'] },
        { id: 'b', title: 'B', fields: ['firstSickDay'] },
      ],
    });
    expect(lines.map((line) => line.fieldId)).toEqual(['root_name', 'root_firstSickDay']);
  });

  it('skips errors on the form as a whole', () => {
    expect(errorSummaryOf([error('if', '', 'must match "then" schema')], schema, t)).toEqual([]);
  });
});

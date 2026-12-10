import SchemaForm from '@components/json/schema/schema-form.component';
import type { RJSFSchema, UiSchema } from '@rjsf/utils';
import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import { getMockFormSchema } from './mock-form-schemas';

describe('mock form schemas', () => {
  it('has the sick leave form and nothing under unknown names', () => {
    expect(getMockFormSchema('lop_sick_leave')?.schemaId).toBe('mock_lop_sick_leave_1.0');
    expect(getMockFormSchema('unknown')).toBeUndefined();
  });

  it('renders the sick leave form with the form engine', () => {
    const mock = getMockFormSchema('lop_sick_leave');
    if (!mock) throw new Error('mock missing');

    render(
      <SchemaForm
        schemaId={mock.schemaId}
        schema={mock.schema as RJSFSchema}
        uiSchema={mock.uiSchema as UiSchema<Record<string, unknown>>}
      />
    );

    expect(screen.getByText('Medarbetaren')).toBeInTheDocument();
    expect(screen.queryByText('Sjukfrånvaro')).not.toBeInTheDocument();

    fireEvent.click(screen.getByRole('radio', { name: 'Månadsavlönad' }));
    expect(screen.getByText('Sjukfrånvaro')).toBeInTheDocument();
    expect(screen.getByText('Sjukfrånvaron avser')).toBeInTheDocument();
  });
});

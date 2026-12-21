import SchemaForm from '@components/json/schema/schema-form.component';
import type { RJSFSchema, UiSchema } from '@rjsf/utils';
import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import { getMockFormSchema, listMockForms } from './mock-form-schemas';

describe('mock form schemas', () => {
  it('has the sick leave form and nothing under unknown names', () => {
    expect(getMockFormSchema('lia-test-sick-leave')?.schemaId).toBe('mock_lia-test-sick-leave_1.0');
    expect(getMockFormSchema('unknown')).toBeUndefined();
  });

  it('lists the forms by the title and description in their schema', () => {
    expect(listMockForms()).toContainEqual({
      formKey: 'lia-test-sick-leave',
      name: 'Anmälan om sjukfrånvaro',
      description: expect.stringContaining('För dig som chef.') as unknown,
    });
  });

  it('renders the sick leave form with the form engine', () => {
    const mock = getMockFormSchema('lia-test-sick-leave');
    if (!mock) throw new Error('mock missing');

    render(
      <SchemaForm
        schemaId={mock.schemaId}
        schema={mock.schema as RJSFSchema}
        uiSchema={mock.uiSchema as UiSchema<Record<string, unknown>>}
      />
    );

    expect(screen.getByText('Medarbetaren')).toBeInTheDocument();
    expect(screen.queryByText('Sjukfrånvaro, månadsavlönad')).not.toBeInTheDocument();

    fireEvent.click(screen.getByRole('radio', { name: 'Månadsavlönad' }));
    expect(screen.getByText('Sjukfrånvaro, månadsavlönad')).toBeInTheDocument();
    expect(screen.queryByText('Sjukfrånvaro, timavlönad')).not.toBeInTheDocument();
    expect(screen.getByText('Sjukfrånvaron avser')).toBeInTheDocument();
  });
});

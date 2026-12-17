import { fireEvent, render } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';

import { TEST_SCHEMAS } from '../../../mocks/schemas/test/test-schemas';
import SchemaForm from './schema-form.component';

describe.each(TEST_SCHEMAS)('SchemaForm with $name', ({ name, schema, uiSchema }) => {
  it('renders without crashing and shows its fields', () => {
    const { container } = render(<SchemaForm schemaId={name} schema={schema} uiSchema={uiSchema} />);

    expect(container.querySelector('form')).toBeInTheDocument();
    expect(container.querySelectorAll('input, select, textarea, [contenteditable="true"]').length).toBeGreaterThan(0);
  });

  it('either reports errors or submits when Skicka is pressed', () => {
    const onErrors = vi.fn();
    const onSubmit = vi.fn();
    const { container } = render(
      <SchemaForm schemaId={name} schema={schema} uiSchema={uiSchema} onErrors={onErrors} onSubmit={onSubmit} />
    );

    const form = container.querySelector('form');
    if (!form) throw new Error('No form');
    fireEvent.submit(form);

    expect(onErrors.mock.calls.length + onSubmit.mock.calls.length).toBeGreaterThan(0);
  });
});

describe('SchemaForm conditions', () => {
  it('hides a conditional field in a table, also when the table itself is defined in then.properties', () => {
    const thenProperties = TEST_SCHEMAS.find((test) => test.name.startsWith('conditional fields in then.properties'));
    if (!thenProperties) throw new Error('Test schema missing');

    const { getByRole, queryByText } = render(
      <SchemaForm schemaId="then-properties" schema={thenProperties.schema} uiSchema={thenProperties.uiSchema} />
    );
    fireEvent.click(getByRole('radio', { name: 'Månadsavlönad' }));

    // TimeCare is only asked when the extent is under 100 %, and no extent is chosen yet.
    expect(queryByText('Använder verksamheten TimeCare för planering av schema?')).not.toBeInTheDocument();
  });
});

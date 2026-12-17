import SchemaForm from '@components/json/schema/schema-form.component';
import type { RJSFSchema } from '@rjsf/utils';
import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

const listSchema: RJSFSchema = {
  type: 'object',
  properties: {
    periods: {
      title: 'Sjukskrivningsperioder',
      description: 'En rad per period i läkarintyget.',
      type: 'array',
      items: {
        type: 'object',
        properties: { from: { title: 'Från och med', type: 'string' } },
      },
    },
  },
};

describe('ArrayFieldTemplate', () => {
  it("puts a list's description under its title, once", () => {
    render(<SchemaForm schemaId="test_1.0" schema={listSchema} uiSchema={{}} />);

    const title = screen.getByText('Sjukskrivningsperioder');
    // getByText fails if the description is drawn more than once
    const description = screen.getByText('En rad per period i läkarintyget.');

    expect(title.compareDocumentPosition(description) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
  });

  it('describes the list for screen readers with its description', () => {
    render(<SchemaForm schemaId="test_1.0" schema={listSchema} uiSchema={{}} />);

    expect(screen.getByRole('group', { name: 'Sjukskrivningsperioder' })).toHaveAccessibleDescription(
      'En rad per period i läkarintyget.'
    );
  });

  it('leaves the description out with hideDescription', () => {
    render(
      <SchemaForm
        schemaId="test_1.0"
        schema={listSchema}
        uiSchema={{ periods: { 'ui:options': { hideDescription: true } } }}
      />
    );

    expect(screen.queryByText('En rad per period i läkarintyget.')).not.toBeInTheDocument();

    it("numbers the rows with the table's itemTitle", () => {
      render(
        <SchemaForm
          schemaId="test_1.0"
          schema={listSchema}
          uiSchema={{ periods: { 'ui:options': { itemTitle: 'Period' } } }}
        />
      );

      const add = screen.getByRole('button', { name: 'array.add' });
      fireEvent.click(add);
      fireEvent.click(add);

      expect(screen.getByText('Period 1')).toBeInTheDocument();
      expect(screen.getByText('Period 2')).toBeInTheDocument();
    });

    it('uses the generic row title without an itemTitle', () => {
      render(<SchemaForm schemaId="test_1.0" schema={listSchema} uiSchema={{}} />);

      fireEvent.click(screen.getByRole('button', { name: 'array.add' }));

      expect(screen.getByText('array.row')).toBeInTheDocument();
      expect(screen.queryByText(/^Period/)).not.toBeInTheDocument();
    });
  });
});

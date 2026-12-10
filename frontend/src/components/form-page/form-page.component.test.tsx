import { getLatestFormSchema } from '@services/form-schema-service';
import { render, screen } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { FormPage } from './form-page.component';

vi.mock('@services/form-schema-service', async (importOriginal) => ({
  ...(await importOriginal<typeof import('@services/form-schema-service')>()),
  getLatestFormSchema: vi.fn(),
}));

const getLatest = vi.mocked(getLatestFormSchema);

const form = {
  schemaId: 'test_1.0',
  schema: {
    title: 'Anmälan om sjukfrånvaro',
    description: 'För dig som chef.',
    type: 'object',
    properties: { name: { type: 'string', title: 'Namn' } },
  },
  uiSchema: {},
};

describe('FormPage actions', () => {
  beforeEach(() => {
    getLatest.mockReset();
    getLatest.mockResolvedValue(form);
  });

  it('has breadcrumbs back to the start page, ending in the form name', async () => {
    render(<FormPage formId="lop_sick_leave" />);

    const breadcrumbs = await screen.findByRole('navigation', { name: /breadcrumb/i });
    expect(breadcrumbs).toHaveTextContent(/start_page/);
    expect(breadcrumbs).toHaveTextContent('Anmälan om sjukfrånvaro');
  });

  it('has Avbryt and Skicka above and below the form, both submitting the form', async () => {
    render(<FormPage formId="lop_sick_leave" />);
    await screen.findByRole('heading', { name: 'Anmälan om sjukfrånvaro' });

    const submitButtons = screen.getAllByRole('button', { name: /submit_button_default/ });
    expect(submitButtons).toHaveLength(2);
    for (const button of submitButtons) expect(button).toHaveAttribute('form', 'schema-form');
    expect(screen.getAllByRole('button', { name: /cancel/ })).toHaveLength(2);
    expect(document.querySelector('form#schema-form')).toBeInTheDocument();
  });
});

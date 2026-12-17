import { FormSchemaNotFoundError, getLatestFormSchema } from '@services/form-schema-service';
import { fireEvent, render, screen } from '@testing-library/react';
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

describe('FormPage', () => {
  beforeEach(() => {
    getLatest.mockReset();
  });

  it('shows the title and description from the schema, and the form', async () => {
    getLatest.mockResolvedValue(form);
    render(<FormPage formId="lop_sick_leave" />);

    expect(await screen.findByRole('heading', { name: 'Anmälan om sjukfrånvaro' })).toBeInTheDocument();
    expect(screen.getByText('För dig som chef.')).toBeInTheDocument();
    expect(screen.getByText('Namn')).toBeInTheDocument();
    expect(getLatest).toHaveBeenCalledWith('lop_sick_leave');
  });

  it('says the form does not exist, with a link back to the start page', async () => {
    getLatest.mockRejectedValue(new FormSchemaNotFoundError('unknown'));
    render(<FormPage formId="unknown" />);

    expect(await screen.findByText(/not_found.title/)).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /start_page/ })).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: /retry/ })).not.toBeInTheDocument();
  });

  it('offers a retry when the fetch fails, and fetches again', async () => {
    getLatest.mockRejectedValueOnce(new Error('network')).mockResolvedValueOnce(form);
    render(<FormPage formId="lop_sick_leave" />);

    fireEvent.click(await screen.findByRole('button', { name: /retry/ }));

    expect(await screen.findByRole('heading', { name: 'Anmälan om sjukfrånvaro' })).toBeInTheDocument();
    expect(getLatest).toHaveBeenCalledTimes(2);
  });
});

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

const clickFirstSubmit = () => {
  const [submit] = screen.getAllByRole('button', { name: /submit_button_default/ });
  if (!submit) throw new Error('No Skicka button');
  fireEvent.click(submit);
};

describe('FormPage error summary', () => {
  beforeEach(() => {
    getLatest.mockReset();
    getLatest.mockResolvedValue({
      ...form,
      schema: { ...form.schema, required: ['name'] },
    });
  });

  it('lists what is wrong above the form when Skicka finds errors, and moves focus there', async () => {
    render(<FormPage formId="lop_sick_leave" />);
    await screen.findByRole('heading', { name: 'Anmälan om sjukfrånvaro' });

    clickFirstSubmit();

    const summary = await screen.findByText(/summary.title/);
    const link = screen.getByRole('link', { name: /Namn: .*required_text/ });
    expect(link).toHaveAttribute('href', '#root_name');
    await vi.waitFor(() => {
      expect(summary.closest('[data-cy="error-summary"]')).toHaveFocus();
    });
  });

  it('shows no summary once the form is valid', async () => {
    render(<FormPage formId="lop_sick_leave" />);
    await screen.findByRole('heading', { name: 'Anmälan om sjukfrånvaro' });

    fireEvent.change(screen.getByRole('textbox'), { target: { value: 'Anna' } });
    clickFirstSubmit();

    await vi.waitFor(() => {
      expect(screen.queryByText(/summary.title/)).not.toBeInTheDocument();
    });
  });

  describe('FormPage with unusual schemas', () => {
    beforeEach(() => {
      getLatest.mockReset();
    });

    it('uses the schema name as heading and breadcrumb when the schema has no title', async () => {
      getLatest.mockResolvedValue({
        ...form,
        name: 'lia-test-sick-leave',
        schema: { ...form.schema, title: undefined },
      });
      render(<FormPage formId="lia-test-sick-leave" />);

      expect(await screen.findByRole('heading', { name: 'lia-test-sick-leave' })).toBeInTheDocument();
      expect(screen.getByRole('navigation', { name: /breadcrumb/i })).toHaveTextContent('lia-test-sick-leave');
    });

    it('shows a message instead of crashing when the form cannot be rendered', async () => {
      vi.spyOn(console, 'error').mockImplementation(() => undefined);
      getLatest.mockResolvedValue({
        ...form,
        // A reference to a definition that does not exist makes the form engine throw.
        schema: { ...form.schema, properties: { name: { $ref: '#/$defs/missing' } } },
      });
      render(<FormPage formId="lia-test-sick-leave" />);

      expect(await screen.findByText(/render_error.title/)).toBeInTheDocument();
      expect(screen.getByRole('heading', { name: 'Anmälan om sjukfrånvaro' })).toBeInTheDocument();
      expect(screen.getAllByRole('link', { name: /start_page/ }).length).toBeGreaterThan(0);
    });
  });
});

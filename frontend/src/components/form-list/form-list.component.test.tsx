import { listForms } from '@services/form-schema-service';
import { fireEvent, render, screen } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { FormList } from './form-list.component';

vi.mock('@services/form-schema-service', async (importOriginal) => ({
  ...(await importOriginal<typeof import('@services/form-schema-service')>()),
  listForms: vi.fn(),
}));

const list = vi.mocked(listForms);

describe('FormList', () => {
  beforeEach(() => {
    list.mockReset();
  });

  it('links each form to its page, with its name and description', async () => {
    list.mockResolvedValue([
      { formKey: 'lia-test-sick-leave', name: 'Anmälan om sjukfrånvaro', description: 'För dig som chef.' },
      { formKey: 'test-lop-publicerad', name: 'LoP testformulär' },
    ]);
    render(<FormList />);

    const sickLeave = await screen.findByRole('link', { name: /Anmälan om sjukfrånvaro/ });
    expect(sickLeave).toHaveAttribute('href', '/formular/lia-test-sick-leave');
    expect(sickLeave).toHaveTextContent('För dig som chef.');
    expect(screen.getByRole('link', { name: 'LoP testformulär' })).toHaveAttribute(
      'href',
      '/formular/test-lop-publicerad'
    );
  });

  it('says so when there are no forms', async () => {
    list.mockResolvedValue([]);
    render(<FormList />);

    expect(await screen.findByText('forms:list.empty')).toBeInTheDocument();
    expect(screen.queryByRole('link')).not.toBeInTheDocument();
  });

  it('shows an error and tries again when the forms could not be fetched', async () => {
    list.mockRejectedValueOnce(new Error('down')).mockResolvedValueOnce([{ formKey: 'a', name: 'Formulär A' }]);
    render(<FormList />);

    fireEvent.click(await screen.findByRole('button', { name: 'forms:list.load_error.retry' }));

    expect(await screen.findByRole('link', { name: 'Formulär A' })).toBeInTheDocument();
    expect(list).toHaveBeenCalledTimes(2);
  });
});

import type { SchemaResponseDTO } from '@data-contracts/backend/data-contracts';
import axios from 'axios';

import { apiService } from './api-service';

/** The schema does not exist, as opposed to a fetch that failed and is worth retrying. */
export class FormSchemaNotFoundError extends Error {
  constructor(schemaName: string) {
    super(`Form schema not found: ${schemaName}`);
    this.name = 'FormSchemaNotFoundError';
  }
}

const useMocks = process.env.NEXT_PUBLIC_USE_MOCKS === 'true';

async function getMockFormSchemaOrThrow(schemaName: string): Promise<SchemaResponseDTO> {
  // Imported on demand, so the mock schemas stay out of the bundle when mocks are off.
  const { getMockFormSchema } = await import('../mocks/mock-form-schemas');
  const mock = getMockFormSchema(schemaName);
  if (!mock) throw new FormSchemaNotFoundError(schemaName);
  return mock;
}

export const getLatestFormSchema = async (schemaName: string): Promise<SchemaResponseDTO> => {
  if (useMocks) return getMockFormSchemaOrThrow(schemaName);

  try {
    const res = await apiService.get<SchemaResponseDTO>(`schemas/latest/${encodeURIComponent(schemaName)}`);
    return res.data;
  } catch (error) {
    if (axios.isAxiosError(error) && error.response?.status === 404) throw new FormSchemaNotFoundError(schemaName);
    throw error;
  }
};

/** A form as the form list shows it. `formKey` is its id in the route, /formular/{formKey}. */
export interface FormSummary {
  formKey: string;
  name: string;
  description?: string;
}

/**
 * Every form a signed-in user can fill in. There is no API for the list yet, so without mocks the
 * list cannot be fetched and the page says so.
 */
export const listForms = async (): Promise<FormSummary[]> => {
  if (!useMocks) throw new Error('There is no API for the form list yet');

  const { listMockForms } = await import('../mocks/mock-form-schemas');
  return listMockForms();
};

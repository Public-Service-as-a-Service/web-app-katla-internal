import type { SchemaResponseDTO } from '@data-contracts/backend/data-contracts';

import { apiService } from './api-service';

export const getLatestFormSchema = async (schemaName: string): Promise<SchemaResponseDTO> => {
  const res = await apiService.get<SchemaResponseDTO>(`schemas/latest/${encodeURIComponent(schemaName)}`);
  return res.data;
};

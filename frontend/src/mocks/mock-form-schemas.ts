import type { SchemaResponseDTO } from '@data-contracts/backend/data-contracts';

import sickLeaveSchema from './schemas/lop_sick_leave.schema.json';
import sickLeaveUiSchema from './schemas/lop_sick_leave.ui-schema.json';

/**
 * Local stand-ins for the JsonSchema API, used while NEXT_PUBLIC_USE_MOCKS is true. Each entry is
 * shaped like the backend's answer, so the page cannot tell a mock from the real thing.
 *
 * A new form: add its two files under ./schemas and one entry here. The key is the schema name,
 * which is also the form's id in the route (/formular/lop_sick_leave).
 */
const MOCK_FORM_SCHEMAS: Record<string, SchemaResponseDTO> = {
  lop_sick_leave: {
    schemaId: 'mock_lop_sick_leave_1.0',
    name: 'lop_sick_leave',
    version: '1.0',
    schema: sickLeaveSchema,
    uiSchema: sickLeaveUiSchema,
  },
};

export const getMockFormSchema = (schemaName: string): SchemaResponseDTO | undefined => MOCK_FORM_SCHEMAS[schemaName];

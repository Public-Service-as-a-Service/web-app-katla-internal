import type { SchemaResponseDTO } from '@data-contracts/backend/data-contracts';
import type { FormSummary } from '@services/form-schema-service';

import sickLeaveSchema from './schemas/lia-test-sick-leave.schema.json';
import sickLeaveUiSchema from './schemas/lia-test-sick-leave.ui-schema.json';

/**
 * Local stand-ins for the JsonSchema API, used while NEXT_PUBLIC_USE_MOCKS is true. Each entry is
 * shaped like the backend's answer, so the page cannot tell a mock from the real thing.
 *
 * A new form: add its two files under ./schemas and one entry here. The key is the schema name,
 * which is also the form's id in the route (/formular/lia-test-sick-leave).
 */
const MOCK_FORM_SCHEMAS: Record<string, SchemaResponseDTO> = {
  'lia-test-sick-leave': {
    schemaId: 'mock_lia-test-sick-leave_1.0',
    name: 'lia-test-sick-leave',
    version: '1.0',
    schema: sickLeaveSchema,
    uiSchema: sickLeaveUiSchema,
  },
};

export const getMockFormSchema = (schemaName: string): SchemaResponseDTO | undefined => MOCK_FORM_SCHEMAS[schemaName];

/** The mock forms as the form list shows them: name and description come from the schema. */
export const listMockForms = (): FormSummary[] =>
  Object.entries(MOCK_FORM_SCHEMAS).map(([formKey, form]) => {
    const { title, description } = form.schema as { title?: unknown; description?: unknown };
    return {
      formKey,
      name: typeof title === 'string' ? title : (form.name ?? formKey),
      description: typeof description === 'string' ? description : undefined,
    };
  });

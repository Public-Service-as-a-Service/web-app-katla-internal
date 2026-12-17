import type { RJSFSchema, UiSchema } from '@rjsf/utils';

import sickLeaveSchema from '../lia-test-sick-leave.schema.json';
import sickLeaveUiSchema from '../lia-test-sick-leave.ui-schema.json';
import folkolSchema from './aot-alcohol-folkol-folkol-sales-notification.schema.json';
import folkolUiSchema from './aot-alcohol-folkol-folkol-sales-notification.ui-schema.json';
import servingSchema from './aot-alcohol-serving-permit-application-permanent-serving.schema.json';
import servingUiSchema from './aot-alcohol-serving-permit-application-permanent-serving.ui-schema.json';
import tobaccoSchema from './aot-tobacco-sales-permit-application.schema.json';
import tobaccoUiSchema from './aot-tobacco-sales-permit-application.ui-schema.json';
import minimalSchema from './minimal.schema.json';
import thenPropertiesSchema from './then-properties.schema.json';
import thenPropertiesUiSchema from './then-properties.ui-schema.json';
import unknownWidgetsSchema from './unknown-widgets.schema.json';
import unknownWidgetsUiSchema from './unknown-widgets.ui-schema.json';

export interface TestSchema {
  name: string;
  schema: RJSFSchema;
  uiSchema?: UiSchema<Record<string, unknown>>;
}

// JSON imports get literal types that do not match the rjsf types, so they are cast here once.
const testSchema = (name: string, schema: unknown, uiSchema?: unknown): TestSchema => ({
  name,
  schema: schema as RJSFSchema,
  uiSchema: uiSchema as UiSchema<Record<string, unknown>> | undefined,
});

/**
 * Schemas of different shapes that the form view must render without crashing: real schemas from
 * katla-external, both versions of the sick leave schema, and made-up edge cases.
 */
export const TEST_SCHEMAS: TestSchema[] = [
  testSchema('lia-test-sick-leave', sickLeaveSchema, sickLeaveUiSchema),
  testSchema(
    'conditional fields in then.properties (first sick leave draft)',
    thenPropertiesSchema,
    thenPropertiesUiSchema
  ),
  testSchema('katla-external: folköl sales notification', folkolSchema, folkolUiSchema),
  testSchema('katla-external: permanent serving permit', servingSchema, servingUiSchema),
  testSchema('katla-external: tobacco sales permit', tobaccoSchema, tobaccoUiSchema),
  testSchema('minimal, no title and no ui schema', minimalSchema),
  testSchema('unknown widgets, options and extensions', unknownWidgetsSchema, unknownWidgetsUiSchema),
];

import { Controller, Get, Param, UseBefore } from 'routing-controllers';
import { OpenAPI, ResponseSchema } from 'routing-controllers-openapi';

import { MUNICIPALITY_ID } from '@/config';
import { getApiBase } from '@/config/api-config';
import { JsonSchema, UiSchema } from '@/data-contracts/jsonschema/data-contracts';
import { HttpException } from '@/exceptions/HttpException';
import authMiddleware from '@/middlewares/auth.middleware';
import { SchemaResponseDTO } from '@/responses/schema.response';
import ApiService from '@/services/api.service';
import { logger } from '@/utils/logger';
import { mapSchemaResponse, mapUiSchema } from '@/utils/schema-response-mapping';

/**
 * Gives the frontend everything it needs to draw a form: the JSON schema (the data and its rules)
 * and the UI schema (layout, widgets and sections), fetched from the JsonSchema API in one call.
 */
@Controller()
export class SchemaController {
  private apiService = new ApiService();
  private apiBase = getApiBase('jsonschema');

  /**
   * The ui schema decides layout, widgets and sections. A form without one still renders with
   * default widgets, so a missing ui schema is returned as an empty object.
   */
  private async fetchUiSchema(schemaId: string): Promise<Record<string, unknown>> {
    try {
      const uiRes = await this.apiService.get<UiSchema>({
        url: `${this.apiBase}/${MUNICIPALITY_ID}/schemas/${schemaId}/ui-schema`,
      });
      return mapUiSchema(uiRes.data);
    } catch (error) {
      // Only a missing ui schema is optional. Anything else — upstream failure, malformed body —
      // must not silently render the form without sections and widgets.
      if (error instanceof HttpException && error.status === 404) {
        logger.info(`No UI schema found for ${schemaId}, using empty object`);
        return {};
      }
      throw error;
    }
  }

  private async toResponse(schema: JsonSchema, requestedSchemaId?: string): Promise<SchemaResponseDTO> {
    const result = mapSchemaResponse(schema, requestedSchemaId);

    return {
      schema: result.schema,
      schemaId: result.schemaId,
      name: result.name,
      version: result.version,
      uiSchema: await this.fetchUiSchema(result.schemaId),
    };
  }

  @Get('/schemas/:schemaId')
  @OpenAPI({ summary: 'Get a JSON schema by immutable schema ID' })
  @UseBefore(authMiddleware)
  @ResponseSchema(SchemaResponseDTO)
  async getSchemaById(@Param('schemaId') schemaId: string): Promise<SchemaResponseDTO> {
    const schema = (
      await this.apiService.get<JsonSchema>({
        url: `${this.apiBase}/${MUNICIPALITY_ID}/schemas/${schemaId}`,
      })
    ).data;

    return this.toResponse(schema, schemaId);
  }

  @Get('/schemas/latest/:schemaName')
  @OpenAPI({ summary: 'Get the latest version of a named JSON schema' })
  @UseBefore(authMiddleware)
  @ResponseSchema(SchemaResponseDTO)
  async getLatestSchema(@Param('schemaName') schemaName: string): Promise<SchemaResponseDTO> {
    const latest = (
      await this.apiService.get<JsonSchema>({
        url: `${this.apiBase}/${MUNICIPALITY_ID}/schemas/${schemaName}/versions/latest`,
      })
    ).data;

    return this.toResponse(latest);
  }
}

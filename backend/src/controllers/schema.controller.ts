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
      return (uiRes.data.value as Record<string, unknown> | undefined) ?? {};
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

  private async toResponse(schema: JsonSchema): Promise<SchemaResponseDTO> {
    if (!schema.id || !schema.value) {
      throw new HttpException(502, 'Invalid JSON schema response: missing schema id or definition');
    }

    return {
      schema: schema.value as Record<string, unknown>,
      schemaId: schema.id,
      name: schema.name,
      version: schema.version,
      uiSchema: await this.fetchUiSchema(schema.id),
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

    return this.toResponse(schema);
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

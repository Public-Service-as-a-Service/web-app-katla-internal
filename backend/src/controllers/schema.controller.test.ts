import { beforeEach, describe, expect, it, vi } from 'vitest';

import { HttpException } from '@/exceptions/HttpException';

const schemaMocks = vi.hoisted(() => ({
  get: vi.fn(),
  logger: { info: vi.fn(), warn: vi.fn(), error: vi.fn() },
}));

vi.mock('@/config', () => ({ MUNICIPALITY_ID: '2281' }));
vi.mock('@/config/api-config', () => ({ getApiBase: vi.fn(() => 'jsonschema/1.0') }));
vi.mock('@/services/api.service', () => ({
  default: class ApiServiceStub {
    public get = schemaMocks.get;
  },
}));
vi.mock('@/utils/logger', () => ({ logger: schemaMocks.logger }));

import { SchemaController } from './schema.controller';

const jsonSchema = {
  id: '2281_lop_salary_extra_disbursement_1.0',
  name: 'lop_salary_extra_disbursement',
  version: '1.0',
  value: {
    $schema: 'https://json-schema.org/draft/2020-12/schema',
    type: 'object',
    properties: { date: { type: 'string', format: 'date' } },
  },
};

describe('SchemaController', () => {
  beforeEach(() => {
    schemaMocks.get.mockReset();
    schemaMocks.logger.info.mockReset();
  });

  it('returns the latest version of a named schema together with its UI schema', async () => {
    schemaMocks.get
      .mockResolvedValueOnce({ data: jsonSchema, message: 'success' })
      .mockResolvedValueOnce({ data: { value: { 'ui:order': ['date'] } }, message: 'success' });

    await expect(new SchemaController().getLatestSchema('lop_salary_extra_disbursement')).resolves.toEqual({
      schema: jsonSchema.value,
      schemaId: jsonSchema.id,
      name: jsonSchema.name,
      version: '1.0',
      uiSchema: { 'ui:order': ['date'] },
    });

    expect(schemaMocks.get).toHaveBeenNthCalledWith(1, {
      url: 'jsonschema/1.0/2281/schemas/lop_salary_extra_disbursement/versions/latest',
    });
    expect(schemaMocks.get).toHaveBeenNthCalledWith(2, {
      url: 'jsonschema/1.0/2281/schemas/2281_lop_salary_extra_disbursement_1.0/ui-schema',
    });
  });

  it('returns a schema by its immutable id', async () => {
    schemaMocks.get
      .mockResolvedValueOnce({ data: jsonSchema, message: 'success' })
      .mockResolvedValueOnce({ data: { value: {} }, message: 'success' });

    const result = await new SchemaController().getSchemaById(jsonSchema.id);

    expect(result.schemaId).toBe(jsonSchema.id);
    expect(schemaMocks.get).toHaveBeenNthCalledWith(1, {
      url: 'jsonschema/1.0/2281/schemas/2281_lop_salary_extra_disbursement_1.0',
    });
  });

  it('reports a bad gateway when JsonSchema returns a schema without id or definition', async () => {
    schemaMocks.get.mockResolvedValueOnce({ data: { name: 'broken' }, message: 'success' });

    await expect(new SchemaController().getLatestSchema('broken')).rejects.toMatchObject({ status: 502 });
  });

  it.each([null, 'not an object', ['an', 'array']])('reports a bad gateway when the schema definition is %j', async value => {
    schemaMocks.get.mockResolvedValueOnce({ data: { ...jsonSchema, value }, message: 'success' });

    await expect(new SchemaController().getLatestSchema('lop_salary_extra_disbursement')).rejects.toMatchObject({ status: 502 });
  });

  it.each([null, 'not an object', ['an', 'array']])('reports a bad gateway when the UI schema is %j', async value => {
    schemaMocks.get.mockResolvedValueOnce({ data: jsonSchema, message: 'success' }).mockResolvedValueOnce({ data: { value }, message: 'success' });

    await expect(new SchemaController().getLatestSchema('lop_salary_extra_disbursement')).rejects.toMatchObject({ status: 502 });
  });

  it('reports a bad gateway when JsonSchema returns another schema than the one requested', async () => {
    schemaMocks.get.mockResolvedValueOnce({ data: jsonSchema, message: 'success' });

    await expect(new SchemaController().getSchemaById('2281_other_schema_1.0')).rejects.toMatchObject({ status: 502 });
  });

  it('returns an empty UI schema when the form has none', async () => {
    schemaMocks.get.mockResolvedValueOnce({ data: jsonSchema, message: 'success' }).mockRejectedValueOnce(new HttpException(404, 'Not found'));

    const result = await new SchemaController().getLatestSchema('lop_salary_extra_disbursement');

    expect(result.uiSchema).toEqual({});
    expect(schemaMocks.logger.info).toHaveBeenCalledOnce();
  });

  it('does not hide other failures when fetching the UI schema', async () => {
    schemaMocks.get
      .mockResolvedValueOnce({ data: jsonSchema, message: 'success' })
      .mockRejectedValueOnce(new HttpException(500, 'Internal server error from gateway'));

    await expect(new SchemaController().getLatestSchema('lop_salary_extra_disbursement')).rejects.toMatchObject({
      status: 500,
    });
  });

  it('passes on 404 when the schema does not exist', async () => {
    schemaMocks.get.mockRejectedValueOnce(new HttpException(404, 'Not found'));

    await expect(new SchemaController().getLatestSchema('missing_schema')).rejects.toMatchObject({ status: 404 });
  });
});

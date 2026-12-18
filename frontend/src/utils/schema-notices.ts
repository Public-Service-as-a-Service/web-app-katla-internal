import { matchesSchemaCondition, type SchemaCondition } from '@components/json/utils/schema-conditions';
import type { RJSFSchema } from '@rjsf/utils';

const isJsonObject = (value: unknown): value is Record<string, unknown> =>
  typeof value === 'object' && value !== null && !Array.isArray(value);

/**
 * A reminder declared by the schema under `x-notices`. While `when` matches the root answers,
 * `text` is shown under the question it concerns. Unlike `x-stops` it never blocks submitting.
 */
export interface SchemaNotice {
  when: SchemaCondition;
  text: string;
}

const NOTICES_KEYWORD = 'x-notices';

// `when.required` is both the pairing the condition rules demand and where the text is shown.
const isSchemaNotice = (value: unknown): value is SchemaNotice =>
  isJsonObject(value) &&
  typeof value.text === 'string' &&
  isJsonObject(value.when) &&
  Array.isArray(value.when.required) &&
  value.when.required.length > 0;

/** Malformed entries are skipped, as with `x-stops`. */
export const noticesOfSchema = (schema: RJSFSchema | null | undefined): SchemaNotice[] => {
  const declared: unknown = schema?.[NOTICES_KEYWORD];
  return Array.isArray(declared) ? (declared as unknown[]).filter(isSchemaNotice) : [];
};

export const activeNotices = (notices: readonly SchemaNotice[], answers: unknown): SchemaNotice[] =>
  notices.filter((notice) => matchesSchemaCondition(notice.when, answers));

/** The field a notice is shown under: the last one its condition requires. */
export const noticeAnchor = (notice: SchemaNotice): string | undefined => notice.when.required?.at(-1);

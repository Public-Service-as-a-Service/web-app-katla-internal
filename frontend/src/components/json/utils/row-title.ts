const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === 'object' && value !== null && !Array.isArray(value);

/** A table's row title from its ui schema, `ui:options.itemTitle` ("Period"), if it has one. */
export function itemTitleOf(uiSchema: unknown): string | undefined {
  const options = isRecord(uiSchema) ? uiSchema['ui:options'] : undefined;
  const itemTitle = isRecord(options) ? options.itemTitle : undefined;
  return typeof itemTitle === 'string' && itemTitle.trim() ? itemTitle.trim() : undefined;
}

/** The ui schema below a property or `items`, if there is one. */
export const uiSchemaBelow = (uiSchema: unknown, key: string): unknown =>
  isRecord(uiSchema) ? uiSchema[key] : undefined;

/**
 * The heading of a table row: the item title and the row number ("Period 2"), or else the generic
 * title the caller has translated ("Rad 2").
 */
export const rowTitle = (itemTitle: string | undefined, position: number, genericTitle: string): string =>
  itemTitle ? `${itemTitle} ${position}` : genericTitle;

/**
 * A row title as it reads inside a sentence, "Ta bort period 2". A title that starts with an
 * abbreviation keeps its capitals ("Ta bort LAS-period 2").
 */
export function rowTitleInSentence(title: string): string {
  const firstLetters = /^\p{L}+/u.exec(title)?.[0] ?? '';
  if (firstLetters.length > 1 && firstLetters === firstLetters.toLocaleUpperCase('sv')) return title;
  return title.charAt(0).toLocaleLowerCase('sv') + title.slice(1);
}

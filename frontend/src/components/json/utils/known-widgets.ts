/**
 * Names RJSF resolves on its own for some type, without a registered widget (see `getWidget` in
 * @rjsf/utils). A name that is neither one of these nor in the registry makes RJSF throw
 * ("No widget 'X' for type 'string'") and takes the whole page down.
 */
const RJSF_RESERVED_WIDGET_NAMES = new Set([
  'alt-date',
  'alt-datetime',
  'checkbox',
  'checkboxes',
  'color',
  'data-url',
  'date',
  'date-time',
  'datetime',
  'email',
  'file',
  'files',
  'hidden',
  'hostname',
  'ipv4',
  'ipv6',
  'password',
  'radio',
  'range',
  'select',
  'text',
  'textarea',
  'time',
  'updown',
  'uri',
]);

const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === 'object' && value !== null && !Array.isArray(value);

/**
 * The ui schema with every `ui:widget` that neither the registry nor RJSF knows removed, so the
 * field falls back to the default widget for its type instead of crashing the form. `onUnknown` is
 * told about each one, so a misspelt name in a schema is still noticed.
 */
export function withKnownWidgets<T extends object | undefined>(
  uiSchema: T,
  registry: Record<string, unknown>,
  onUnknown: (widget: string, path: string) => void
): T {
  const visit = (node: unknown, path: string): unknown => {
    if (Array.isArray(node)) return node.map((item, index) => visit(item, `${path}/${index}`));
    if (!isRecord(node)) return node;

    return Object.fromEntries(
      Object.entries(node).flatMap(([key, value]) => {
        if (key === 'ui:widget' && typeof value === 'string') {
          if (Object.hasOwn(registry, value) || RJSF_RESERVED_WIDGET_NAMES.has(value)) return [[key, value]];
          onUnknown(value, path || '/');
          return [];
        }
        return [[key, visit(value, `${path}/${key}`)]];
      })
    );
  };

  return visit(uiSchema, '') as T;
}

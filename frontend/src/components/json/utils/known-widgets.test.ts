import { describe, expect, it, vi } from 'vitest';

import { withKnownWidgets } from './known-widgets';

const registry = { TextWidget: () => null, RadiobuttonWidget: () => null };

describe('withKnownWidgets', () => {
  it('keeps registered widgets and names RJSF knows itself', () => {
    const uiSchema = { name: { 'ui:widget': 'TextWidget' }, secret: { 'ui:widget': 'password' } };
    expect(withKnownWidgets(uiSchema, registry, vi.fn())).toEqual(uiSchema);
  });

  it('removes unknown widgets, also in tables, and keeps the other ui options', () => {
    const onUnknown = vi.fn();
    const result = withKnownWidgets(
      {
        note: { 'ui:widget': 'MarkdownWidget', 'ui:placeholder': 'Skriv här' },
        periods: { items: { when: { 'ui:widget': 'CalendarWidget' } } },
      },
      registry,
      onUnknown
    );

    expect(result).toEqual({ note: { 'ui:placeholder': 'Skriv här' }, periods: { items: { when: {} } } });
    expect(onUnknown).toHaveBeenCalledWith('MarkdownWidget', '/note');
    expect(onUnknown).toHaveBeenCalledWith('CalendarWidget', '/periods/items/when');
  });

  it('leaves everything that is not a widget name alone', () => {
    const uiSchema = { 'ui:sections': [{ id: 'a', fields: ['x'] }], x: { 'ui:options': { widget: 'Nope' } } };
    expect(withKnownWidgets(uiSchema, registry, vi.fn())).toEqual(uiSchema);
  });
});

import { describe, expect, it } from 'vitest';

import { itemTitleOf, rowTitle, rowTitleInSentence } from './row-title';

describe('itemTitleOf', () => {
  it('reads itemTitle from ui:options', () => {
    expect(itemTitleOf({ 'ui:options': { itemTitle: ' Period ' } })).toBe('Period');
  });

  it('gives nothing without a usable itemTitle', () => {
    expect(itemTitleOf(undefined)).toBeUndefined();
    expect(itemTitleOf({})).toBeUndefined();
    expect(itemTitleOf({ 'ui:options': { itemTitle: '' } })).toBeUndefined();
    expect(itemTitleOf({ 'ui:options': { itemTitle: 3 } })).toBeUndefined();
  });
});

describe('rowTitle', () => {
  it('numbers the item title', () => {
    expect(rowTitle('Pass', 2, 'Rad 2')).toBe('Pass 2');
  });

  it('falls back to the generic title', () => {
    expect(rowTitle(undefined, 2, 'Rad 2')).toBe('Rad 2');
  });
});

describe('rowTitleInSentence', () => {
  it('lowercases the first letter', () => {
    expect(rowTitleInSentence('Period 2')).toBe('period 2');
    expect(rowTitleInSentence('Rad 1')).toBe('rad 1');
  });

  it('keeps an abbreviation', () => {
    expect(rowTitleInSentence('LAS-period 2')).toBe('LAS-period 2');
  });
});

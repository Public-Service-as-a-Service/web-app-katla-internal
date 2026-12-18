import type { RJSFSchema } from '@rjsf/utils';
import { describe, expect, it } from 'vitest';

import { activeNotices, noticeAnchor, noticesOfSchema } from './schema-notices';

const notice = {
  when: { properties: { hasMedicalCertificate: { const: 'NO' } }, required: ['hasMedicalCertificate'] },
  text: 'Kom ihåg läkarintyget.',
};

describe('noticesOfSchema', () => {
  it('reads x-notices and skips malformed entries', () => {
    const schema = {
      'x-notices': [notice, { text: 'No condition' }, { when: { required: [] }, text: 'Nothing to show it under' }, 3],
    } as unknown as RJSFSchema;

    expect(noticesOfSchema(schema)).toEqual([notice]);
  });

  it('gives nothing without x-notices', () => {
    expect(noticesOfSchema({})).toEqual([]);
    expect(noticesOfSchema(undefined)).toEqual([]);
  });
});

describe('activeNotices', () => {
  it('keeps the notices whose condition the answers meet', () => {
    expect(activeNotices([notice], { hasMedicalCertificate: 'NO' })).toEqual([notice]);
    expect(activeNotices([notice], { hasMedicalCertificate: 'YES' })).toEqual([]);
    expect(activeNotices([notice], {})).toEqual([]);
  });
});

describe('noticeAnchor', () => {
  it('is the last field the condition requires', () => {
    expect(noticeAnchor({ ...notice, when: { required: ['a', 'b'] } })).toBe('b');
  });
});

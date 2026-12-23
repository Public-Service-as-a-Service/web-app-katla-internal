import { describe, expect, it } from 'vitest';

import { themeVariablesCss } from './theme-variables';

const variable = (css: string, name: string) => new RegExp(`${name}:([^;}]+)`).exec(css)?.[1];

describe('themeVariablesCss', () => {
  it('gives the light colours by default and the dark ones for a system set to dark', () => {
    const [light = '', dark = ''] = themeVariablesCss.split('@media (prefers-color-scheme: dark)');
    const name = '--sk-colors-background-content';

    expect(variable(light, name)).toBeDefined();
    expect(variable(dark, name)).toBeDefined();
    expect(variable(dark, name)).not.toBe(variable(light, name));
  });
});

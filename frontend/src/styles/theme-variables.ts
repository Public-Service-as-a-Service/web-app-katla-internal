import { defaultTheme, toCSSVar } from '@sk-web-gui/theme';

/**
 * sk-web-gui's GuiProvider sets the theme's CSS variables (`--sk-colors-*`, `--sk-spacing-*` and
 * so on) on <html> from a client effect. Until that effect has run, every Tailwind class that
 * reads one of them resolves to nothing, so a full page load shows the page unstyled for a moment.
 * Rendering the same variables on the server gives the first paint the right values. The app
 * follows the system's colour scheme, so the dark colours are given for a system set to dark.
 * GuiProvider overwrites them with identical ones once it runs.
 */

const { colorSchemes, ...theme } = defaultTheme;
const cssVarsFor = (scheme: 'light' | 'dark') => {
  const { __cssVars } = toCSSVar({ ...theme, colors: colorSchemes[scheme]?.colors }) as {
    __cssVars: Record<string, string>;
  };
  return Object.entries(__cssVars)
    .map(([name, value]) => `${name}:${value}`)
    .join(';');
};

export const themeVariablesCss = `:root{${cssVarsFor('light')}}@media (prefers-color-scheme: dark){:root{${cssVarsFor('dark')}}}`;

import { defaultTheme, toCSSVar } from '@sk-web-gui/theme';

/**
 * sk-web-gui's GuiProvider sets the theme's CSS variables (`--sk-colors-*`, `--sk-spacing-*` and
 * so on) on <html> from a client effect. Until that effect has run, every Tailwind class that
 * reads one of them resolves to nothing, so a full page load shows the page unstyled for a moment.
 *
 * Rendering the same variables on the server, for the light scheme the app is locked to, gives the
 * first paint the right values. GuiProvider overwrites them with identical ones once it runs.
 */
const { colorSchemes, ...theme } = defaultTheme;
const { __cssVars } = toCSSVar({ ...theme, colors: colorSchemes.light?.colors }) as {
  __cssVars: Record<string, string>;
};

export const themeVariablesCss = `:root{${Object.entries(__cssVars)
  .map(([name, value]) => `${name}:${value}`)
  .join(';')}}`;

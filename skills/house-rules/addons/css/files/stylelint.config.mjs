/**
 * house-rules `css` add-on: stylelint-config-recommended (possible errors only, no notation or layout
 * preferences: those would rewrite whole files on --fix) plus the add-on's own rules.
 */
export default {
  extends: ['stylelint-config-recommended'],
  // .astro, .vue, .svelte: their <style> blocks are read through postcss-html, installed by the profiles that need it (loaded only for these files).
  overrides: [{ files: ['**/*.astro', '**/*.vue', '**/*.svelte'], customSyntax: 'postcss-html' }],
  rules: {
    'selector-pseudo-class-no-unknown': [true, { ignorePseudoClasses: ['global', 'local'] }],
    'declaration-no-important': true,
  },
}

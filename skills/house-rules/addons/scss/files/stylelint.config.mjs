/**
 * house-rules `scss` add-on: stylelint-config-recommended-scss (possible errors only, no notation or layout
 * preferences: those would rewrite whole files on --fix) plus the add-on's own rules.
 */
export default {
  extends: ['stylelint-config-recommended-scss'],
  rules: {
    'selector-pseudo-class-no-unknown': [true, { ignorePseudoClasses: ['global', 'local', 'export'] }],
    'declaration-no-important': true,
    // @import is deprecated in Dart Sass and removed in Dart Sass 3: partials are loaded with @use.
    'at-rule-disallowed-list': ['import'],
    'max-nesting-depth': 3,
  },
}

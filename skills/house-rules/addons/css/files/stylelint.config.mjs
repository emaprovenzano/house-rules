/**
 * house-rules `css` add-on: stylelint-config-recommended (possible errors only, no notation or layout
 * preferences: those would rewrite whole files on --fix) plus the add-on's own rules.
 */
export default {
  extends: ['stylelint-config-recommended'],
  rules: {
    'selector-pseudo-class-no-unknown': [true, { ignorePseudoClasses: ['global', 'local'] }],
    'declaration-no-important': true,
  },
}

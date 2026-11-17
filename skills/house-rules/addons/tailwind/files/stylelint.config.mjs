/**
 * house-rules `tailwind` add-on: stylelint-config-recommended (possible errors only) with Tailwind v4's
 * at-rules and `@apply` syntax allowed, plus the add-on's own rules.
 */
export default {
  extends: ['stylelint-config-recommended'],
  rules: {
    'at-rule-no-unknown': [
      true,
      { ignoreAtRules: ['theme', 'apply', 'utility', 'variant', 'custom-variant', 'source', 'plugin', 'config', 'reference'] },
    ],
    'at-rule-prelude-no-invalid': null,
    'declaration-no-important': true,
  },
}

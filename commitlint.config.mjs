export default {
  extends: ['@commitlint/config-conventional'],
  rules: {
    'body-max-line-length': [2, 'always', 256],
    'header-max-length': [2, 'always', 72],
  },
}

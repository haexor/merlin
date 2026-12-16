// Conventional Commits, so releases and the changelog can be generated from the history.
// Format: type(scope)?: subject, for example "feat(checker): parse decimal commas".
export default {
  extends: ["@commitlint/config-conventional"],
  rules: {
    // Bodies hold URLs and pasted output; do not fail on their line length.
    "body-max-line-length": [0],
    "footer-max-line-length": [0],
    // Proper names and commands appear in subjects; do not force lower case.
    "subject-case": [0],
  },
};

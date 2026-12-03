export default [{
  files: ["**/*.js"],
  languageOptions: {
    ecmaVersion: "latest",
    sourceType: "module"
  },
  rules: {
    "no-unreachable": "error",
    "no-dupe-keys": "error",
    "no-constant-binary-expression": "error"
  }
}];

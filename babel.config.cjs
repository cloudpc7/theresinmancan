// Only Jest uses Babel. Vite compiles the site itself and ignores this file.

const GLOB = require.resolve('./src/test/importGlob.js');

// Vite provides import.meta.env and import.meta.glob. In tests, read those settings from process.env instead,
// and use importGlob.js to list files.
const viteEnv = ({ template }) => ({
  visitor: {
    MetaProperty(path) {
      path.replaceWith(template.expression.ast(`({
        env: process.env,
        glob: (pattern) => require(${JSON.stringify(GLOB)}).importGlob(__dirname)(pattern),
      })`));
    },
  },
});

module.exports = {
  presets: [['@babel/preset-env', { targets: { node: 'current' } }], '@babel/preset-react'],
  plugins: [viteEnv],
};

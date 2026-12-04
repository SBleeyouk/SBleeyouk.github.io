const path = require('path');
// Reuse the installed workspace toolchain without touching the legacy app.
process.chdir(path.resolve(__dirname, '..'));
process.env.BROWSER = 'none';
process.env.PORT = process.env.PORT || '3001';
process.env.HOST = process.env.HOST || '127.0.0.1';
process.env.BUILD_PATH = 'build';
const command = process.argv[2];
if (!['start', 'build'].includes(command)) throw new Error('Use start or build.');
require(require.resolve(`react-scripts/scripts/${command}`, { paths: [process.cwd()] }));

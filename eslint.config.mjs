import js from '@eslint/js';
import ts from 'typescript-eslint';
import globals from 'globals';
export default [ {ignores:['**/.wrangler/**','**/dist/**','**/node_modules/**','artifacts/**','apps/web/public/engines/**','playwright-report/**','test-results/**']}, js.configs.recommended, ...ts.configs.recommended, {files:['**/*.{js,mjs,ts,tsx}'],languageOptions:{globals:{...globals.browser,...globals.node,...globals.serviceworker}},rules:{'@typescript-eslint/no-unused-vars':['error',{argsIgnorePattern:'^_',varsIgnorePattern:'^_'}]} } ];

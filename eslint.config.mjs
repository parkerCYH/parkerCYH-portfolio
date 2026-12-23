import { defineConfig, globalIgnores } from 'eslint/config';
import nextVitals from 'eslint-config-next/core-web-vitals';
import nextTs from 'eslint-config-next/typescript';
import prettier from 'eslint-config-prettier/flat';

const eslintConfig = defineConfig([
    ...nextVitals,
    ...nextTs,
    prettier,
    {
        rules: {
            'no-restricted-syntax': [
                'error',
                {
                    selector:
                        "ImportDeclaration[source.value='react'] > ImportSpecifier[imported.name=/^(useEffect|useLayoutEffect)$/]",
                    message: 'Do not import useEffect or useLayoutEffect from react.',
                },
                {
                    selector:
                        "MemberExpression[object.name='React'][property.name=/^(useEffect|useLayoutEffect)$/]",
                    message: 'Do not call React.useEffect or React.useLayoutEffect directly.',
                },
            ],
        },
    },
    // Override default ignores of eslint-config-next.
    globalIgnores([
        // Default ignores of eslint-config-next:
        '.next/**',
        'out/**',
        'build/**',
        'next-env.d.ts',
        '.velite/**',
    ]),
]);

export default eslintConfig;

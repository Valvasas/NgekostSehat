import js from '@eslint/js';
import tseslint from 'typescript-eslint';

export default tseslint.config(
  {
    ignores: ['dist/**', 'node_modules/**', 'coverage/**'],
  },
  js.configs.recommended,
  ...tseslint.configs.recommended,
  {
    files: ['src/**/*.ts', 'tests/**/*.ts'],
    rules: {
      '@typescript-eslint/no-unused-vars': [
        'error',
        { argsIgnorePattern: '^_', varsIgnorePattern: '^_' },
      ],
      '@typescript-eslint/consistent-type-imports': 'error',
    },
  },
  {
    // Penjaga arsitektur: `src/services/` harus 100% fungsi murni tanpa DOM, jaringan, atau Supabase.
    files: ['src/services/**/*.ts'],
    rules: {
      'no-restricted-globals': [
        'error',
        { name: 'window', message: 'Lapisan services/ dilarang mengakses window.' },
        { name: 'document', message: 'Lapisan services/ dilarang mengakses document/DOM.' },
        { name: 'localStorage', message: 'Lapisan services/ dilarang mengakses localStorage.' },
        { name: 'sessionStorage', message: 'Lapisan services/ dilarang mengakses sessionStorage.' },
        { name: 'fetch', message: 'Lapisan services/ dilarang memanggil fetch.' },
      ],
      'no-restricted-imports': [
        'error',
        {
          patterns: [
            {
              group: [
                '@supabase/*',
                '*supabase*',
                '*/api/*',
                '*/lib/dom*',
                '*/components/*',
                '*/pages/*',
              ],
              message: 'Lapisan services/ harus murni tanpa ketergantungan DOM atau API.',
            },
          ],
        },
      ],
    },
  },
  {
    // Penjaga arsitektur: halaman tidak boleh memanggil client Supabase mentah, wajib lewat src/api/.
    files: ['src/pages/**/*.ts'],
    rules: {
      'no-restricted-imports': [
        'error',
        {
          patterns: [
            {
              group: ['@supabase/*', '*lib/supabase*'],
              message:
                'Halaman harus memanggil data lewat src/api/, bukan client Supabase langsung.',
            },
          ],
        },
      ],
    },
  },
);

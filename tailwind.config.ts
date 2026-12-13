import type { Config } from 'tailwindcss';
export default { content: ['./app/**/*.{ts,tsx}', './components/**/*.{ts,tsx}'], theme: { extend: { colors: { ink: '#090a0d', panel: '#111318', accent: '#ed2439' } } }, plugins: [] } satisfies Config;

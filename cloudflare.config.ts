import { bindings, defineConfig } from 'cf/config'
import * as entrypoint from './src/index.ts' with { type: 'cf-worker' }
export default defineConfig({
worker: {
name: 'davao-events-api',
compatibilityDate: '2026-12-08',
entrypoint,
env: {
APP_ENV: bindings.text('development'),
R2_PUBLIC_BASE_URL: bindings.text('https://media.example.com'),
DB: bindings.d1({
id: '00000000-0000-4000-8000-000000000001',
name: 'davao-events-db',
}),
EVENT_MEDIA: bindings.r2(),
JWT_SECRET: bindings.secret(),
},
},
})
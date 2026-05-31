// Allow side-effect CSS imports (e.g. `import '@/global.css'`) to typecheck.
// Metro handles the actual import per-platform (real CSS on web, no-op on native).
declare module '*.css';

// The app is a client-rendered SPA (adapter-static fallback). Rendering on the server would
// also pick the wrong language, since the locale lives in the browser's localStorage.
export const ssr = false;

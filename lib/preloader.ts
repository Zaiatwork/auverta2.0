// Shared by app/layout.tsx (server) and components/common/VideoPreloader.tsx (client).
export const PRELOADER_KEY = 'auverta-preloader-seen'

// Inline <head> script. Runs before first paint and sets html[data-preloader="on"] only when the intro video
// will actually play (first visit this session, no reduced motion). The CSS in app/globals.css uses it to:
//   1. hide the curtain on every other load (no dark flash before hydration), and
//   2. keep the hero intro paused until the curtain lifts, so the hero animates in instead of being already finished.
export const PRELOADER_FLAG_SCRIPT = `(function(){var s=0;try{s=sessionStorage.getItem('${PRELOADER_KEY}')}catch(e){}if(!s&&!matchMedia('(prefers-reduced-motion: reduce)').matches)document.documentElement.dataset.preloader='on'})()`

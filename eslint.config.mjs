import nextVitals from "eslint-config-next/core-web-vitals";

export default [...nextVitals, {ignores: [".next/**","node_modules/**","qa/**","next-env.d.ts"]}, {
  // The older 2025 flow still resets animation/auth state from effects.
  // Keep the diagnostic visible without blocking 2026 or refactoring legacy OAuth in a dependency upgrade.
  files:["app/page.tsx","components/IntroSlide.tsx","components/Slide.tsx","components/Slider.tsx","hooks/useMediaQuery.ts"],
  rules:{"react-hooks/set-state-in-effect":"warn"}
}];

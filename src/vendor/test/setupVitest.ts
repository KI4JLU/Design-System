// JLU: Base UI's test/setupVitest.ts for the vendored copy. Dropped: its date matcher (no tree
// test uses it) and the reset of the monorepo's source copies of `error` / `useAnimationFrame`
// (here only the package copy exists).
import { afterEach, chai, vi } from 'vitest';
import setupVitest from '@mui/internal-test-utils/setupVitest';
import chaiPlugin from '@mui/internal-test-utils/chaiPlugin';
import chaiDom from 'chai-dom';
import '@testing-library/jest-dom/vitest';
import { reset as resetBuiltError } from '@base-ui/utils/error';
import { resetAnimationFrameScheduler as resetBuiltScheduler } from '@base-ui/utils/useAnimationFrame';

declare global {
  // eslint-disable-next-line vars-on-top
  var BASE_UI_ANIMATIONS_DISABLED: boolean;
}

setupVitest();
// JLU: MUI's setup registers its matchers (toErrorDev, toWarnDev, …) on its own `chai`; under our
// Vitest 4 that isn't the instance `expect` uses, so register them on Vitest's too.
chai.use(chaiDom);
chai.use(chaiPlugin);

afterEach(() => {
  vi.resetAllMocks();
  globalThis.BASE_UI_ANIMATIONS_DISABLED = true;
  resetBuiltError();
  resetBuiltScheduler();
});

globalThis.BASE_UI_ANIMATIONS_DISABLED = true;

if (typeof window !== 'undefined' && window?.navigator?.userAgent?.includes('jsdom')) {
  globalThis.requestAnimationFrame = (cb) => {
    setTimeout(() => cb(0), 0);
    return 0;
  };
}

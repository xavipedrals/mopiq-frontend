import {
  authReady,
  getCurrentUser,
  onNewAccountSignIn,
  onSessionChange,
  readAuthenticatedUserMetadata,
  updateAuthenticatedUserMetadata,
} from '../auth/session';
import {
  createOnboardingStateStore,
  resolveAuthenticatedOnboardingRedirect,
  resolveOnboardingPageEntryRedirect,
  resolvePostLoginDestination,
  resolveUnauthenticatedRedirect,
  resolveWelcomePrimaryDestination,
  shouldCheckOnboardingForRoute,
} from './onboardingPolicy.js';

const onboardingStateStore = createOnboardingStateStore({
  authReady,
  getCurrentUser,
  readUserMetadata: readAuthenticatedUserMetadata,
  updateUserMetadata: updateAuthenticatedUserMetadata,
});

onSessionChange((user) => {
  onboardingStateStore.syncSessionUser(user);
});

onNewAccountSignIn(() => onboardingStateStore.markPending());

export const getOnboardingCompletion = (options) => onboardingStateStore.getCompletion(options);
export const requiresAccountOnboarding = (options) => onboardingStateStore.requiresOnboarding(options);
export const markOnboardingPending = () => onboardingStateStore.markPending();
export const markOnboardingCompleted = (statsId) => onboardingStateStore.markCompleted(statsId);
export const clearOnboardingCompletionCache = () => onboardingStateStore.clear();

export {
  resolveAuthenticatedOnboardingRedirect,
  resolveOnboardingPageEntryRedirect,
  resolvePostLoginDestination,
  resolveUnauthenticatedRedirect,
  resolveWelcomePrimaryDestination,
  shouldCheckOnboardingForRoute,
};

import { createRouter, createWebHistory, type RouteRecordRaw } from 'vue-router';
import { markArrivedViaShare } from './analytics';
import { authReady, isLoggedIn } from './auth/session';
import {
  getOnboardingCompletion,
  resolveAuthenticatedOnboardingRedirect,
  resolveUnauthenticatedRedirect,
  shouldCheckOnboardingForRoute,
} from './onboarding/onboardingState';
import { loadWebPricingEnabled } from './pricing/visibility';
import { GEO_LOCALES, buildLocalizedGeoPath } from './seo/geoLocales.js';
import { ALL_MARKETING_PAGES } from './seo/pages/index.js';
import { SUPPORT_LOCALES, buildSupportPath } from './seo/supportData.js';

const HomePage = () => import('./components/Home.vue');
const AboutPage = () => import('./components/About.vue');
const SupportPage = () => import('./components/Support.vue');
const FaqPage = () => import('./components/FaqPage.vue');
const MarketingPage = () => import('./components/marketing/MarketingPage.vue');
const SharedDeck = () => import('./components/SharedDeck.vue');
const NotFound = () => import('./components/404.vue');
const TermsOfService = () => import('./components/TermsOfService.vue');
const PrivacyPolicy = () => import('./components/PrivacyPolicy.vue');
const DeleteAccount = () => import('./components/DeleteAccount.vue');
const DeleteData = () => import('./components/DeleteData.vue');
const AppSplit = () => import('./components/AppSplit.vue');
const DeckPlaceholder = () => import('./components/DeckPlaceholder.vue');
const DeckDetailPage = () => import('./components/DeckDetail.vue');
const SettingsPreview = () => import('./components/SettingsPreview.vue');
const StudySessionPage = () => import('./components/StudySession.vue');
const QuizSessionPage = () => import('./components/QuizSession.vue');
const ProfilePage = () => import('./components/Profile.vue');
const PricingPage = () => import('./components/Pricing.vue');
const RefundPolicy = () => import('./components/RefundPolicy.vue');
const WelcomePage = () => import('./components/Welcome.vue');
const OnboardingPage = () => import('./components/Onboarding.vue');
const AuthActionPage = () => import('./components/AuthAction.vue');

const routes: RouteRecordRaw[] = [
  { path: '/', component: HomePage },
  {
    path: '/login',
    redirect: (to) => ({
      path: '/',
      query: { login: '1', ...(typeof to.query.next === 'string' ? { next: to.query.next } : {}) },
    }),
  },
  { path: '/decks/:deckId/study', component: StudySessionPage, meta: { requiresAuth: true, appShell: true } },
  { path: '/decks/:deckId/quiz', component: QuizSessionPage, meta: { requiresAuth: true, appShell: true } },
  {
    path: '/decks',
    component: AppSplit,
    meta: { requiresAuth: true, appShell: true },
    children: [
      { path: '', name: 'decks', component: DeckPlaceholder },
      { path: ':deckId', name: 'deck-detail', component: DeckDetailPage },
    ],
  },
  {
    path: '/profile',
    component: AppSplit,
    meta: { requiresAuth: true, appShell: true },
    children: [
      { path: '', name: 'profile', component: ProfilePage },
    ],
  },
  {
    path: '/library',
    component: AppSplit,
    meta: { requiresAuth: true, appShell: true },
    children: [
      { path: '', name: 'library', component: DeckPlaceholder },
    ],
  },
  ...(import.meta.env.DEV ? [
    {
      path: '/dev/deck-detail',
      component: DeckDetailPage,
      meta: { appShell: true, preview: true },
    },
    {
      path: '/dev/split',
      component: AppSplit,
      meta: { appShell: true, preview: true },
      children: [
        { path: '', component: DeckPlaceholder },
        { path: 'library', component: DeckPlaceholder },
        { path: 'settings', component: SettingsPreview },
        { path: 'profile', component: ProfilePage, meta: { preview: true } },
        { path: ':deckId', component: DeckDetailPage, meta: { preview: true } },
      ],
    },
  ] : []),
  { path: '/terms', component: TermsOfService },
  { path: '/privacy', component: PrivacyPolicy },
  { path: '/delete-account', component: DeleteAccount, meta: { skipAuthReady: true } },
  { path: '/delete-data', component: DeleteData, meta: { skipAuthReady: true } },
  { path: '/auth/action', component: AuthActionPage, meta: { skipAuthReady: true } },
  { path: '/refund', component: RefundPolicy },
  ...SUPPORT_LOCALES.map((loc) => ({
    path: buildSupportPath(loc.code),
    component: SupportPage,
    meta: { skipAuthReady: true },
  })),
  { path: '/pricing', component: PricingPage },
  { path: '/welcome', component: WelcomePage, meta: { requiresAuth: true, appShell: true } },
  { path: '/onboarding', component: OnboardingPage, meta: { requiresAuth: true, appShell: true } },
  ...GEO_LOCALES.flatMap((loc) => [
    { path: buildLocalizedGeoPath('/about', loc.code), component: AboutPage, meta: { skipAuthReady: true } },
    { path: buildLocalizedGeoPath('/faq', loc.code), component: FaqPage, meta: { skipAuthReady: true } },
    ...ALL_MARKETING_PAGES
      .filter((page) => page.path !== '/about' && page.path !== '/faq')
      .map((page) => ({
        path: buildLocalizedGeoPath(page.path, loc.code),
        component: MarketingPage,
        meta: { skipAuthReady: true },
      })),
  ]),
  { path: '/shared/:globalDeckId', component: SharedDeck },
  { path: '/:pathMatch(.*)*', component: NotFound },
];

const router = createRouter({
  history: createWebHistory(),
  routes,
  scrollBehavior(to, from, savedPosition) {
    if (savedPosition) {
      return savedPosition;
    }
    return { top: 0 };
  },
});

router.beforeEach(async (to) => {
  if (to.path === '/pricing' && !(await loadWebPricingEnabled())) {
    return { path: '/' };
  }
  if (to.path.startsWith('/shared/')) {
    markArrivedViaShare();
  }
  if (to.path === '/') {
    if (isLoggedIn()) return { path: '/decks' };
    return true;
  }
  if (to.meta.skipAuthReady) return true;
  await authReady;
  if (to.meta.requiresAuth && !isLoggedIn()) {
    return resolveUnauthenticatedRedirect(to);
  }
  if (to.meta.guestOnly && isLoggedIn()) {
    return { path: '/decks' };
  }
  if (to.meta.requiresAuth && isLoggedIn()) {
    if (shouldCheckOnboardingForRoute(to)) {
      const completion = await getOnboardingCompletion();
      const onboardingRedirect = resolveAuthenticatedOnboardingRedirect(to, completion);
      if (onboardingRedirect) {
        return onboardingRedirect;
      }
    }
    void import('./api/mopiq').then(({ hydrateLanguageFromProfile }) => hydrateLanguageFromProfile());
  }
  return true;
});

router.afterEach((to) => {
  document.body.classList.toggle('app-shell', Boolean(to.meta.appShell));
});

export default router;

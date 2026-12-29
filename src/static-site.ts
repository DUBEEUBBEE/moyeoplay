import './styles/tokens.css';
import './styles/base.css';
import './styles/static-site.css';
import './styles/clay-theme.css';
import {
  createDomAdsConsentAdapter,
  resolveAdsConsentAction,
  type AdsConsentState,
} from './ads-consent';

type AdQueue = Record<string, never>[];

declare global {
  interface Window {
    adsbygoogle?: AdQueue;
  }
}

const adSlots = Array.from(document.querySelectorAll<HTMLElement>('[data-adsense-slot]'));
let adScriptRequested = false;

function requestAdsAfterConsent(
  consentState: AdsConsentState,
  getCurrentConsentState: () => AdsConsentState,
): void {
  if (adScriptRequested || adSlots.length === 0) return;
  const firstSlot = adSlots[0];
  const clientId = firstSlot?.dataset.adsenseClient;
  const isTestMode = firstSlot?.dataset.adsenseTestMode === 'true';
  if (!clientId) return;

  const action = resolveAdsConsentAction(consentState, isTestMode);
  if (action === 'none') return;
  if (action === 'mark-test-ready') {
    for (const slot of adSlots) slot.dataset.adsenseConsentReady = 'true';
    return;
  }

  adScriptRequested = true;
  const script = document.createElement('script');
  script.async = true;
  script.crossOrigin = 'anonymous';
  script.src = `https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${encodeURIComponent(clientId)}`;
  script.addEventListener(
    'load',
    () => {
      if (getCurrentConsentState() !== 'granted') return;
      window.adsbygoogle ??= [];
      for (const slot of adSlots) {
        window.adsbygoogle.push({});
        slot.dataset.adsenseRequested = 'true';
      }
    },
    { once: true },
  );
  document.head.append(script);
}

if (adSlots.length > 0) {
  const consentAdapter = createDomAdsConsentAdapter(window);
  const unsubscribe = consentAdapter.subscribe((state) => {
    for (const slot of adSlots) slot.dataset.adsenseConsentState = state;
    requestAdsAfterConsent(state, () => consentAdapter.getState());
  });
  window.addEventListener(
    'pagehide',
    () => {
      unsubscribe();
      consentAdapter.dispose();
    },
    { once: true },
  );
}

const backToTop = document.querySelector<HTMLButtonElement>('[data-back-to-top]');
backToTop?.addEventListener('click', () => {
  window.scrollTo({
    top: 0,
    behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth',
  });
});

const filters = document.querySelector<HTMLElement>('[data-game-discovery] .filters');
if (filters) {
  const cards = document.querySelectorAll<HTMLElement>('[data-card]');
  const announcement = filters.nextElementSibling;
  for (const button of filters.querySelectorAll<HTMLButtonElement>('button')) {
    button.addEventListener('click', () => {
      const ids = button.dataset.filter?.split(' ').filter(Boolean) ?? [];
      for (const card of cards)
        card.hidden = ids.length > 0 && !ids.includes(card.dataset.card ?? '');
      for (const option of filters.querySelectorAll('button'))
        option.setAttribute('aria-pressed', String(button === option));
      if (announcement)
        announcement.textContent = `${String(ids.length || cards.length)}개 게임 표시`;
    });
  }
  filters.hidden = false;
}

export const SITE = {
  name: 'Kuberangold',
  legalName: 'Kuberangold',
  url: 'https://kuberangold.com',
  description:
    'Buy, hold, sell, and build savings in digital gold and silver in India with Kuberangold. Explore SIP from ₹10, coins and bars, and Kuberangold Palace jewellery.',
  locale: 'en_IN',
  themeColor: '#2B1B5E',
  /**
   * Existing Next.js application URLs.
   * Update APP_BASE_URL if the authenticated app lives on a subdomain (e.g. https://app.kuberangold.com).
   */
  appLinks: {
    signIn: 'https://kuberangold.com/login', // [TODO] confirm exact sign-in URL
    buyGold: 'https://kuberangold.com/buy-gold', // [TODO] confirm exact buy gold URL
    sellGold: 'https://kuberangold.com/sell-gold', // [TODO] confirm exact sell gold URL
    buySilver: 'https://kuberangold.com/buy-silver', // [TODO] confirm exact buy silver URL
    sellSilver: 'https://kuberangold.com/sell-silver', // [TODO] confirm exact sell silver URL
    startSip: 'https://kuberangold.com/sip-app', // [TODO] confirm exact SIP app URL
    store: 'https://kuberangold.com/store', // [TODO] confirm exact coins & bars store URL
    palace: 'https://kuberangold.com/palace', // [TODO] confirm exact Kuberangold Palace URL
  },
  /**
   * Live rates API endpoint.
   * Leave empty until the real endpoint and response schema are provided.
   * When empty or failing, the UI strictly displays "Rate unavailable" with no hardcoded fallback prices.
   */
  ratesApiUrl: '',
  /**
   * Optional analytics IDs. Leave blank to disable tracking scripts.
   */
  analytics: {
    gaMeasurementId: '', // [TODO] add GA4 ID e.g. G-XXXXXXXXXX
    gtmId: '', // [TODO] add GTM ID e.g. GTM-XXXXXXX
  },
  contact: {
    email: '[TODO] support@kuberangold.com',
    phone: '[TODO] +91 XXXXX XXXXX',
    address: '[TODO] Registered office address, India',
    hours: '[TODO] Support hours',
  },
  social: [
    // [TODO] Add verified official social profile URLs
  ] as string[],
} as const;

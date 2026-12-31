export interface NavItem {
  label: string;
  href: string;
}

export const PRIMARY_NAV: NavItem[] = [
  { label: 'Gold', href: '/gold' },
  { label: 'Silver', href: '/silver' },
  { label: 'SIP', href: '/sip' },
  { label: 'How it works', href: '/how-it-works' },
  { label: 'About', href: '/about' },
  { label: 'FAQ', href: '/faq' },
  { label: 'Contact', href: '/contact' },
];

export const FOOTER_COLUMNS = [
  {
    heading: 'Platform',
    links: [
      { label: 'Digital Gold', href: '/gold' },
      { label: 'Digital Silver', href: '/silver' },
      { label: 'SIP from ₹10', href: '/sip' },
      { label: 'How it works', href: '/how-it-works' },
    ],
  },
  {
    heading: 'Company',
    links: [
      { label: 'About Kuberangold', href: '/about' },
      { label: 'FAQ', href: '/faq' },
      { label: 'Contact', href: '/contact' },
    ],
  },
  {
    heading: 'Account',
    links: [
      { label: 'Sign in', href: 'https://kuberangold.com/login', external: true },
      { label: 'Buy Gold', href: 'https://kuberangold.com/buy-gold', external: true },
      { label: 'Sell Gold', href: 'https://kuberangold.com/sell-gold', external: true },
      { label: 'Coins & Bars Store', href: 'https://kuberangold.com/store', external: true },
    ],
  },
];

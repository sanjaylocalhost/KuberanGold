export interface FaqItem {
  question: string;
  answer: string;
}

export const HOME_FAQS: FaqItem[] = [
  {
    question: 'What is Kuberangold?',
    answer:
      'Kuberangold is a digital gold and silver platform in India where you can buy, hold, and sell gold and silver online, start a SIP from ₹10, explore coins and bars, and discover jewellery at Kuberangold Palace.',
  },
  {
    question: 'How much do I need to start a SIP?',
    answer:
      'You can start a gold or silver SIP on Kuberangold from ₹10. [TODO] Confirm exact SIP frequency options (daily, weekly, monthly) and any applicable terms.',
  },
  {
    question: 'How do the live gold and silver rates work?',
    answer:
      'Live buy and sell rates are loaded directly from our rates API so you never see stale or hardcoded figures. If the live feed is temporarily unreachable, the site displays "Rate unavailable".',
  },
  {
    question: 'How is my digital gold stored and secured?',
    answer:
      '[TODO] Add verified custody, purity, vault partner, and insurance details from Kuberangold before publishing.',
  },
  {
    question: 'Can I convert my digital balance into coins, bars, or jewellery?',
    answer:
      'You can explore physical coins and bars in the Kuberangold store and jewellery at Kuberangold Palace. [TODO] Add confirmed redemption steps, making charges, and delivery timelines.',
  },
  {
    question: 'Where do I sign in, buy, or sell?',
    answer:
      'All Buy, Sell, SIP, and Sign in buttons link directly to your existing Kuberangold account app so your account flow stays intact.',
  },
];

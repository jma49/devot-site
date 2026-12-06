import { capitalised, numberWord } from '../../lib/words.ts'
import { IPHONE_PRICE, LICENCE_PRICE, REFUND_DAYS, TRIAL_DAYS } from '../../site.ts'

const days = `${numberWord(TRIAL_DAYS)} days`

export const pricingCopy = {
  pricing: {
    label: 'Pricing',
    title: [`${capitalised(days)} with everything.`, 'Then pay once.'],
    lead: 'Open Devot and the trial starts, with editing, sync and AI included. After it, one purchase unlocks everything for good, on the Mac and the iPhone.',
    trial: {
      name: 'Trial',
      price: capitalised(days),
      terms: 'A free trial with everything included. It starts the first time you open Devot.',
      items: [
        'Writing, notebooks, tags and search',
        'End-to-end encrypted sync, through your iCloud or a relay you deploy',
        'AI with keys from your own provider',
        'Version history, backups and Markdown export',
      ],
    },
    licence: {
      name: 'Licence',
      price: LICENCE_PRICE,
      terms: 'One payment, tax included. No subscription, no renewal.',
      items: [
        'Everything in the trial, for good',
        'Every future version of Devot',
        'Up to three devices at a time, Mac or iPhone',
        'No account needed',
      ],
      buy: 'Buy a licence',
      refund: `${REFUND_DAYS}-day refund, no questions asked.`,
    },
    iphone: {
      title: 'On the iPhone',
      body: `Devot for iPhone is in public beta on TestFlight, with the same trial. Devot Pro unlocks it in the app for ${IPHONE_PRICE}, once. A Mac licence unlocks the iPhone too, and an iPhone purchase brings a Mac licence key.`,
    },
    after: {
      title: 'When the trial ends',
      body: 'Without a licence, Devot turns read-only: you can still read, search, copy and export every note, but not create or edit one, and sync and AI stop. Nothing is deleted, and export always works. Add a licence and everything unlocks again.',
    },
    selfBuild: {
      title: 'Rather not pay?',
      body: 'The source is public. Build Devot from it yourself and every feature works without a licence, under FSL-1.1-MIT, as long as you do not sell it or offer it as a competing product. The licence pays for the signed app, automatic updates and the work on Devot.',
      link: 'How to build Devot',
    },
    delivery:
      'After paying, your key shows on the page and arrives by email, with a link that opens it in Devot. Payments are processed by Stripe through Stripe Managed Payments, a merchant of record service.',
    links: {
      label: 'About buying',
      terms: 'Terms of sale',
      refunds: 'Refund policy',
      lostKey: 'Lost your licence key?',
      compare: 'How Devot compares',
    },
  },
}

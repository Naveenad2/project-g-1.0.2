/**
 * Gieom's CRM (LeadConnector): the demo booking calendar and the three website forms.
 * To swap a form, change its id here and every page that shows it follows.
 */

/** The booking calendar: every "Book a demo" button and the demo page. */
export const BOOKING_URL = 'https://api.leadconnectorhq.com/widget/bookings/gieom-cloud';

/** The CRM's embed script. It sizes each form's frame to the form and hands the page's UTM tags to the CRM. */
export const FORM_SCRIPT = 'https://link.msgsndr.com/js/form_embed.js';

export const formUrl = (id: string) => `https://api.leadconnectorhq.com/widget/form/${id}`;

/**
 * `height` is each form's height in px, measured from the live forms: on a phone, and in the form column from 1024px
 * up. The frame starts at that size, and from 1024px the space is held from the first paint, so the page (and the
 * light behind it) does not move when the form arrives. The embed script then fits the frame to the form exactly; if
 * the script is blocked, the whole form still shows. Re-measure if fields are added to a form in the CRM.
 */
export const LEAD_FORMS = {
  /** Every "Start free trial" button and the trial page. */
  trial: { id: 'sjrGvabIsFKMD0KwgG2L', title: 'Start your free trial', height: { phone: 1530, desktop: 1490 } },
  /** The contact page. */
  contact: { id: '13mbqGDF6qdyQPGFnKQz', title: 'Contact Gieom', height: { phone: 965, desktop: 815 } },
  /** "Apply to partner" on the partner page. */
  partner: { id: 'JqeCKztxJtVZwuCgq6WC', title: 'Apply to partner', height: { phone: 910, desktop: 825 } },
} as const;

export type LeadFormName = keyof typeof LEAD_FORMS;

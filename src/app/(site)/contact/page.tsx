import type { Metadata } from 'next';
import Link from 'next/link';
import { ContactForm } from '@/components/forms/ContactForm';
import { routes } from '@/lib/routes';
import l from '@/styles/lead.module.css';
import { GradientBg } from '@/components/ui/GradientBg';

export const metadata: Metadata = {
  title: 'Contact Gieom',
  description: 'Sales, support, partnerships, press or security. We reply within two business days.',
};

const SUPPORT = 'support@gieom.cloud';
const PARTNERS = 'partners@gieom.cloud';
const mail = (to: string) => <a href={`mailto:${to}`}>{to}</a>;

const ways: { title: string; body: React.ReactNode }[] = [
  {
    title: 'Sales and demos',
    body: (
      <>
        For pricing, procurement and a walkthrough on your regulators. <Link href={routes.demo}>Book a demo →</Link>
      </>
    ),
  },
  {
    title: 'Support',
    body: <>Technical issues, product assistance and customer support: {mail(SUPPORT)}.</>,
  },
  {
    title: 'Security',
    body: (
      <>
        Report a vulnerability or request the security pack: {mail(SUPPORT)}. See <Link href={routes.trust}>Trust &amp; Security</Link>.
      </>
    ),
  },
  {
    title: 'Partnerships',
    body: (
      <>
        Consultants, channel partners, resellers and strategic partnerships: <Link href={routes.partners}>the partner programme</Link>, or
        write to {mail(PARTNERS)}.
      </>
    ),
  },
];

export default function ContactPage() {
  return (
    <section className={l.lead}>
      <div className={l.panel}>
        <GradientBg variant="hero" horizon />
        <div className={`container ${l.grid}`}>
          <div>
            <p className="eyebrow">Contact</p>
            <h1 className={l.title}>Talk to a person.</h1>
            <p className={`lede ${l.lede}`}>
              Sales, support, partnerships, press or security. Pick the route and we will reply within two business days and usually sooner.
            </p>
            <ul className={l.ways}>
              {ways.map((w) => (
                <li key={w.title}>
                  <div>
                    <b>{w.title}</b>
                    <p>{w.body}</p>
                  </div>
                </li>
              ))}
            </ul>
          </div>
          <div className={`is-light ${l.formCol}`}>
            <ContactForm />
          </div>
        </div>
      </div>
    </section>
  );
}

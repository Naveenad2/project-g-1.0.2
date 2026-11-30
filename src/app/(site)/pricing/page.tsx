import type { Metadata } from 'next';
import Link from 'next/link';
import { Faq } from '@/components/blocks/Faq';
import { PageHero } from '@/components/blocks/PageHero';
import { TrialPlan } from '@/components/pricing/TrialPlan';
import { Ph, Section } from '@/components/ui/Section';
import { routes } from '@/lib/routes';
import { TRIAL_DAYS } from '@/lib/trial';
import styles from '@/styles/page.module.css';

export const metadata: Metadata = {
  title: 'Pricing',
  description: `Try Gieom.cloud free for ${TRIAL_DAYS} days. Work email only, no card.`,
};

export default function PricingPage() {
  return (
    <>
      <PageHero
        eyebrow="Pricing"
        title="Start with one team. Grow to the whole organisation, or to every client."
        titleWidth="wide"
        lede={`Try Gieom.cloud free for ${TRIAL_DAYS} days. Work email only, no card, and you land in a working account with sample content already loaded.`}
      >
        <div className="container">
          <TrialPlan />
        </div>
      </PageHero>

      <Section tone="peach" bordered>
        <div className={styles.split}>
          <div className={`${styles.stickyHead} reveal`}>
            <h2>The questions procurement asks before signing.</h2>
            <p className="lede" style={{ marginTop: '1rem' }}>
              If yours is not here, <Link href={routes.contact}>ask us</Link> and we will add it.
            </p>
          </div>
          <Faq
            items={[
              {
                q: 'What happens at the end of the trial?',
                a: (
                  <>
                    Nothing automatic. Your trial workspace stays readable for <Ph>[period]</Ph>; choose a tier to keep it with everything
                    you built carried over.
                  </>
                ),
              },
              {
                q: 'Can we export our data if we leave?',
                a: (
                  <>
                    Yes. Documents, registers, assessments and audit histories export in standard formats (DOCX, PDF, CSV, JSON) at any time
                    from the admin console on every tier. On termination you have <Ph>[period]</Ph> to export before deletion.
                  </>
                ),
              },
              {
                q: 'How are users counted?',
                a: (
                  <>
                    A user is anyone who logs in. Staff who only acknowledge policies through &ldquo;Published to me&rdquo; count as{' '}
                    <Ph>[reader seats, priced separately / included]</Ph>. Consultants&apos; client users are counted within the
                    client&apos;s deployment.
                  </>
                ),
              },
              {
                q: 'Where is the data hosted?',
                a: (
                  <>
                    In <Ph>[default region]</Ph> by default. Enterprise customers choose their region. Details on the{' '}
                    <Link href={routes.trust}>Trust &amp; Security</Link> page.
                  </>
                ),
              },
              {
                q: 'Do you offer discounts for non-profits or public bodies?',
                a: (
                  <>
                    <Ph>[Policy]</Ph>. Ask on the demo call.
                  </>
                ),
              },
            ]}
          />
        </div>
      </Section>
    </>
  );
}

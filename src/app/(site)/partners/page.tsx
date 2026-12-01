import type { Metadata } from 'next';
import { PageHero } from '@/components/blocks/PageHero';
import { Tiles } from '@/components/blocks/Tiles';
import { LeadForm } from '@/components/crm/CrmFrame';
import { ButtonLink } from '@/components/ui/ButtonLink';
import { Section, SectionLabel } from '@/components/ui/Section';
import { routes } from '@/lib/routes';
import styles from '@/styles/page.module.css';
import pt from './partners.module.css';

export const metadata: Metadata = {
  title: 'Partner programme',
  description: 'Consultants are how governance gets built. We built the programme around that.',
};

export default function PartnersPage() {
  return (
    <>
      <PageHero
        eyebrow="Partner programme"
        title="Consultants are how governance gets built. We built the programme around that."
        lede="Advisory, audit and GRC consulting firms refer, resell and deliver Gieom.cloud for their clients. The programme gives you the platform, the commercial terms and the marketing to go with it."
        actions={
          <>
            <ButtonLink href="#apply" arrow>
              Apply to partner
            </ButtonLink>
            <ButtonLink href={routes.solConsultants} variant="secondary">
              The consultant model
            </ButtonLink>
          </>
        }
        visual={
          <Tiles
            columns={2}
            variant="cards"
            className={pt.heroTiles}
            items={[
              {
                title: 'Refer',
                body: 'Introduce a client, we run the sale and the onboarding. You earn a referral fee on the first year.',
              },
              {
                title: 'Resell',
                body: 'Sell Gieom.cloud as part of your engagement at partner pricing. You own the relationship and the invoice.',
              },
              {
                title: 'Deliver',
                body: "Run clients' governance on your partner account: workspaces, templates, white-label reports.",
              },
              { title: 'Co-market', body: "Joint webinars, guides and case studies with your firm's name beside ours." },
            ]}
          />
        }
      />

      <Section tone="deep">
        <Tiles
          columns={3}
          items={[
            {
              title: 'A platform built for client work',
              body: "A separate deployment for each client and one set of templates you carry between them. The product was designed around the consultant's week.",
            },
            {
              title: 'Certification',
              body: 'A short programme for your consultants on the lifecycle, linkage, RCSA and workflow builder with a credential you can show clients.',
            },
            {
              title: 'A retained relationship',
              body: 'Clients who run their governance on a system you set up keep you as reviewer, assessor or advisor after the engagement.',
            },
            {
              title: 'Marketing with you in it',
              body: 'Webinars, guides and case studies co-branded with your firm, aimed at your prospects.',
            },
            { title: 'Sales support', body: 'Demos, security packs and pricing conversations handled with you rather than around you.' },
            {
              title: 'A roadmap you can see',
              body: 'Delivery and strategic partners see what is coming and tell us which registers and modules matter.',
            },
          ]}
        />
      </Section>

      <Section id="apply" tone="subtle" bordered>
        <SectionLabel>Apply</SectionLabel>
        <div className={styles.split}>
          <div className={`${styles.stickyHead} reveal`}>
            <h2>Tell us about your practice.</h2>
            <p className="lede" style={{ marginTop: '1rem' }}>
              We reply within two business days with the programme guide and a call to work out the right tier.
            </p>
          </div>
          <LeadForm form="partner" className="reveal reveal--late" />
        </div>
      </Section>
    </>
  );
}

import type { Metadata } from 'next';
import Image from 'next/image';
import { CtaBand } from '@/components/blocks/CtaBand';
import { PageHero } from '@/components/blocks/PageHero';
import { Tiles } from '@/components/blocks/Tiles';
import { Standards } from '@/components/home/Standards';
import { TrustedBrands } from '@/components/home/TrustedBrands';
import { ButtonLink } from '@/components/ui/ButtonLink';
import { Icon } from '@/components/ui/Icon';
import { Section, SectionHeader } from '@/components/ui/Section';
import { routes } from '@/lib/routes';
import styles from '@/styles/page.module.css';
import a from './about.module.css';

export const metadata: Metadata = {
  title: 'About Gieom',
  description: 'We build the systems regulated organisations run their governance on.',
};

/** The team and offices as gieom.com lists them. Photos live in /public/team. */
const team: { name: string; roles: string[]; photo: string }[] = [
  { name: 'John Santhosh', roles: ['Founder', 'Chief Executive Officer'], photo: 'john-santhosh' },
  { name: 'Bhavana Mallesh', roles: ['Co-Founder', 'Chief Technology Officer'], photo: 'bhavana-mallesh' },
  { name: 'Vinod Menon', roles: ['Chief Product Officer', 'Mumbai, India'], photo: 'vinod-menon' },
  { name: 'Mohammed Shakir', roles: ['Chief Business Officer', 'Dubai, UAE'], photo: 'mohammed-shakir' },
  { name: 'Ajhas Ashok', roles: ['R&D Head, Labs'], photo: 'ajhas-ashok' },
  { name: 'Himanshu Srivastava', roles: ['Product Head, Risk Central'], photo: 'himanshu-srivastava' },
  { name: 'Karthik Radhakrishna', roles: ['Product Head, Digital Validator'], photo: 'karthik-radhakrishna' },
];

const offices = [
  {
    place: 'Bengaluru, India',
    line: 'Navami Arcade, #18, 4th Floor, 1st Main Road, 3rd Block, 3rd Stage, Basaveshwaranagar, Bengaluru 560079',
  },
  { place: 'Sharjah, UAE', line: 'GIEOM Business Solutions (FZE), SAIF Zone, P.O. Box 122800' },
  { place: 'Working across', line: 'India, UAE, Saudi Arabia, Bahrain, Qatar, Kuwait, Oman' },
];

export default function AboutPage() {
  return (
    <>
      <PageHero
        eyebrow="About Gieom"
        title="We build the systems regulated organisations run their governance on."
        titleWidth="wide"
        lede={
          <>
            Gieom has worked with banks, insurers and regulators across India and the Middle East for more than a decade, on the unglamorous
            work of policies, procedures, risk and compliance. Gieom.cloud is that experience turned into a cloud platform.
          </>
        }
      />

      <Section>
        <div className={styles.split}>
          <h2 className={`${styles.stickyHead} reveal`}>
            The spreadsheet was never the problem. The gap between the policy and the proof was.
          </h2>
          <div className={`${styles.article} reveal reveal--late`}>
            <p>
              Every compliance team we have worked with has the same three files: the policies, the regulatory mapping, and the approval
              emails. They live apart, they drift apart, and the week before an inspection someone reconciles them by hand.
            </p>
            <p>
              Gieom.cloud started from one question: what if the link between a clause and the rule it satisfies was part of the document
              itself, visible to the reviewer, the approver and the auditor? Everything else on the platform, the registers, the workflow
              engine, the assessments, the reporting, follows from making that link real and keeping it current.
            </p>
            <p>
              We built it for the regulators we know, RBI, SEBI, IRDAI, CBUAE, DFSA, ADGM, and for the two people who carry the work: the
              compliance officer who has to prove it, and the consultant who has to set it up for many clients at once.
            </p>
          </div>
        </div>
      </Section>

      {/* GIEOM, the company behind Gieom.cloud */}
      <Section tone="deep">
        <div className={a.gieom}>
          <p className={`${a.gieomLead} reveal`}>
            Gieom.cloud is built by GIEOM, a trusted technology provider serving over 100 customers globally across banking, financial
            services, insurance, government and other industries.
          </p>
          <div className={`${a.gieomBody} reveal reveal--late`}>
            <p>
              Drawing on more than a decade of experience in supporting organisations operating in highly regulated environments, we bring
              the same commitment to security, data privacy and operational resilience to businesses of every size.
            </p>
            <a href="https://www.gieom.com" target="_blank" rel="noopener" className={`link-arrow ${a.gieomLink}`}>
              Log on to gieom.com
              <Icon name="arrowRight" size={15} strokeWidth={2} />
            </a>
          </div>
        </div>
      </Section>

      {/* Trusted by Leading Brands and the certifications, as on the home page */}
      <TrustedBrands />
      <Standards />

      <Section>
        <Tiles
          columns={3}
          items={[
            {
              title: 'Evidence over assertion',
              body: 'A control that cannot be shown is not a control. We build so that the record is produced by doing the work rather than by writing it up afterwards.',
            },
            {
              title: "The region's regulators, specifically",
              body: 'We maintain the registers for India and the GCC ourselves. Generic GRC tools treat them as an import; we treat them as the product.',
            },
            {
              title: 'Consultants as partners',
              body: "Advisory firms are a channel and an audience. We build the consultant's model with them rather than around them.",
            },
          ]}
        />
      </Section>

      {/* The team, as on gieom.com */}
      <Section tone="subtle" bordered>
        <SectionHeader title="Meet the team." />
        <ul className={a.people}>
          {team.map((p) => (
            <li key={p.name} className={`${a.person} reveal`}>
              <Image className={a.photo} src={`/team/${p.photo}.webp`} alt={p.name} width={360} height={360} />
              <b>{p.name}</b>
              {p.roles.map((r) => (
                <span key={r}>{r}</span>
              ))}
            </li>
          ))}
        </ul>
      </Section>

      <Section tight>
        <ul className={a.offices}>
          {offices.map((o) => (
            <li key={o.place} className="reveal">
              <b>{o.place}</b>
              <span>{o.line}</span>
            </li>
          ))}
        </ul>
      </Section>

      <CtaBand
        title="Work with us, or work for us."
        lede="Partner firms, careers and a contact form are one click away."
        actions={
          <>
            <ButtonLink href={routes.partners} arrow>
              Partner programme
            </ButtonLink>
            <ButtonLink href={routes.careers} variant="secondary">
              Careers
            </ButtonLink>
            <ButtonLink href={routes.contact} variant="secondary">
              Contact
            </ButtonLink>
          </>
        }
      />
    </>
  );
}

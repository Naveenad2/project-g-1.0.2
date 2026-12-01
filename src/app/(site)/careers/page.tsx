import type { Metadata } from 'next';
import { CtaBand } from '@/components/blocks/CtaBand';
import { PageHero } from '@/components/blocks/PageHero';
import { Tiles } from '@/components/blocks/Tiles';
import { ButtonLink } from '@/components/ui/ButtonLink';
import { Section } from '@/components/ui/Section';
import { EMAIL, mailto } from '@/lib/contact';
import { routes } from '@/lib/routes';

export const metadata: Metadata = {
  title: 'Careers at Gieom',
  description: 'Build the software that regulated organisations trust with their rulebook.',
};

export default function CareersPage() {
  return (
    <>
      <PageHero
        eyebrow="Careers"
        title="Build the software that regulated organisations trust with their rulebook."
        titleWidth="wide"
        lede="A small team across India and the UAE, working on a product where correctness matters more than novelty and the users are specialists who notice."
      />

      <Section>
        <Tiles
          columns={3}
          items={[
            {
              title: 'Problems with consequences',
              body: 'A bug in a consumer app is an annoyance. A bug in a policy approval chain is an audit finding. The work rewards care.',
            },
            {
              title: 'Expert users',
              body: 'Our users are compliance officers, risk managers and auditors. They know their domain, they tell us plainly when we get it wrong, and they notice when we get it right.',
            },
            {
              title: 'Two regions, one team',
              body: 'Offices in Bengaluru and Sharjah, with customers across India and the Middle East. Hybrid working; travel between the two when it helps.',
            },
            {
              title: 'Depth over sprawl',
              body: 'One platform built deliberately: registers, workflow, documents, reporting. We would rather make linkage excellent than ship a feature nobody asked for.',
            },
            {
              title: 'Design is a first-class discipline',
              body: 'Information-dense screens for specialists need real design. We hire for it and we listen to it.',
            },
          ]}
        />
      </Section>

      <CtaBand
        title="Want to work with us?"
        lede="We are always glad to hear from engineers, designers, product people and GRC specialists who care about getting the details right. Send your CV and a few lines about the work you want to do."
        actions={
          <>
            <ButtonLink href={mailto(EMAIL.careers, 'Careers at Gieom')} arrow>
              Email {EMAIL.careers}
            </ButtonLink>
            <ButtonLink href={routes.about} variant="secondary">
              About Gieom
            </ButtonLink>
          </>
        }
      />
    </>
  );
}

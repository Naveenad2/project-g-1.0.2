import fs from 'node:fs';
import path from 'node:path';
import type { Metadata } from 'next';
import Link from 'next/link';
import { PageHero } from '@/components/blocks/PageHero';
import { Tiles } from '@/components/blocks/Tiles';
import { ButtonLink } from '@/components/ui/ButtonLink';
import { Icon } from '@/components/ui/Icon';
import { Section, SectionLabel } from '@/components/ui/Section';
import { routes } from '@/lib/routes';
import r from '@/styles/resources.module.css';

export const metadata: Metadata = {
  title: 'Data processing agreement and sub-processors',
  description: 'The DPA applies to every customer and forms part of the terms. Current sub-processor list.',
};

/** The approved DPA as a PDF. The download button shows only once the file is at public/documents/gieom-dpa.pdf. */
const DPA_PDF = '/documents/gieom-dpa.pdf';
const hasDpaPdf = fs.existsSync(path.join(process.cwd(), 'public', DPA_PDF));

const subs: [string, string, string, string][] = [
  ['Microsoft Azure', 'Hosting, storage, backups, key management, monitoring', 'All customer content and account data', 'United States'],
  [
    'Microsoft (Azure Communication Services)',
    'Account set-up, notifications and trial reminders',
    'Names, email addresses, notification content',
    'United States',
  ],
  [
    'Microsoft (Azure OpenAI, Azure AI Document Intelligence)',
    'Magpie AI drafting, suggestions and document processing',
    'Prompts and the document content submitted to the co-pilot; prompts may be kept by the provider for up to 30 days for abuse monitoring and are never used for training',
    'United States',
  ],
];

export default function DpaPage() {
  return (
    <>
      <PageHero
        compact
        eyebrow="Legal"
        title="Data processing agreement and sub-processors"
        lede={
          <>
            The DPA applies to every customer and forms part of the terms. The sub-processor list below is current as of 1 December 2026;
            changes are notified 30 days in advance to account administrators.
          </>
        }
        actions={
          <>
            {hasDpaPdf && (
              <a href={DPA_PDF} className="btn btn--dark" download>
                <Icon name="download" size={16} strokeWidth={2} />
                Download the DPA (PDF)
              </a>
            )}
            <ButtonLink href={`${routes.trust}#docs`} variant="secondary">
              Request the signed version
            </ButtonLink>
          </>
        }
      />

      <Section>
        <SectionLabel>Sub-processors</SectionLabel>
        <div className={`${r.tableWrap} reveal`}>
          <table className={r.table}>
            <thead>
              <tr>
                <th scope="col">Sub-processor</th>
                <th scope="col">Purpose</th>
                <th scope="col">Data processed</th>
                <th scope="col">Location</th>
              </tr>
            </thead>
            <tbody>
              {subs.map(([who, purpose, data, loc]) => (
                <tr key={who}>
                  <th scope="row">{who}</th>
                  <td>{purpose}</td>
                  <td>{data}</td>
                  <td>{loc}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Section>

      <Section tight tone="subtle" bordered>
        <Tiles
          columns={3}
          items={[
            {
              title: 'Roles',
              body: "The Customer is the controller (data fiduciary) of content it places in Gieom.cloud; Gieom is the processor and acts only on the Customer's documented instructions.",
            },
            {
              title: 'Security measures',
              body: (
                <>
                  The technical and organisational measures described on the <Link href={routes.trust}>Trust &amp; Security</Link> page,
                  annexed to the DPA.
                </>
              ),
            },
            {
              title: 'Sub-processing',
              body: 'General authorisation with advance notice of changes and a right to object. Sub-processors are bound by equivalent obligations.',
            },
            {
              title: 'International transfers',
              body: "Customer data is hosted in the United States and may be accessed from India for support and operations. Transfers from the EU, the UK or Switzerland are covered by the European Commission's standard contractual clauses (controller-to-processor module, with the UK addendum and Swiss amendments); other transfers are covered by this DPA's contractual safeguards. The applicable clauses are annexed.",
            },
            {
              title: 'Assistance and audits',
              body: 'Support for data subject requests, impact assessments and breach notification without undue delay and within 72 hours; audit rights with reasonable notice, or reliance on our ISO/IEC 27001 certificate and independent penetration-test summary.',
            },
            {
              title: 'Return and deletion',
              body: 'Export on request at any time and for 30 days after termination; then deletion from the live service, with backups expiring within 12 months, and written confirmation.',
            },
          ]}
        />
      </Section>
    </>
  );
}

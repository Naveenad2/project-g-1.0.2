import type { Metadata } from 'next';
import Link from 'next/link';
import { LegalLayout } from '@/components/blocks/LegalLayout';
import { PageHero } from '@/components/blocks/PageHero';
import { Ph } from '@/components/ui/Section';
import { routes } from '@/lib/routes';

export const metadata: Metadata = {
  title: 'Terms of service',
  description: 'The terms for the Gieom.cloud subscriptions purchased by quotation.',
};

export default function TermsPage() {
  return (
    <>
      <PageHero
        compact
        eyebrow="Legal"
        title="Terms of service"
        lede={
          <>
            The terms for the Gieom.cloud subscriptions purchased by quotation. Customers with a signed master services agreement are
            governed by that agreement. Last updated 1 December 2026.
          </>
        }
      />
      <LegalLayout
        toc={[
          ['s1', '1. The agreement'],
          ['s2', '2. Accounts and users'],
          ['s4', '3. Subscriptions and payment'],
          ['s5', '4. Your content'],
          ['s6', '5. Acceptable use'],
          ['s7', '6. AI co-pilot'],
          ['s8', '7. Availability and support'],
          ['s9', '8. Confidentiality and data protection'],
          ['s10', '9. Intellectual property'],
          ['s11', '10. Warranties and liability'],
          ['s12', '11. Term and termination'],
          ['s13', '12. General'],
        ]}
        notice="Draft structure for legal review. Bracketed items are to be completed by counsel; governing law and dispute resolution to be set per the contracting entity."
      >
        <h2 id="s1">1. The agreement</h2>
        <p>
          These terms are between Gieom Business Solutions Private Limited (&ldquo;Gieom&rdquo;) and the organisation on whose behalf you
          create an account (&ldquo;Customer&rdquo;). By signing in to Gieom.cloud or accepting a quotation, you confirm you are authorised
          to bind the Customer and accept these terms.
        </p>

        <h2 id="s2">2. Accounts and users</h2>
        <p>
          The Customer is responsible for its users, their credentials and their use of the service. Users must be employees, contractors
          or, for consulting partners, client personnel the Customer has authorised. Roles and permissions are set by the Customer&apos;s
          administrators.
        </p>

        <h2 id="s4">3. Subscriptions and payment</h2>
        <p>
          Paid subscriptions are agreed through a quotation that sets out the modules, number of users, term and price. Fees are invoiced in
          advance and payable within 30 days of the invoice date. Features outside the subscription appear as locked and can be added
          through a further quotation. Renewal is as set out in the quotation. Taxes are added where applicable.
        </p>

        <h2 id="s5">4. Your content</h2>
        <p>
          The Customer owns the documents, registers, assessments and other content it places in the service. Gieom processes it only to
          provide the service, as described in the <Link href={routes.privacy}>privacy policy</Link> and the{' '}
          <Link href={routes.dpa}>DPA</Link>. The Customer can request an export of its content at any time and for 30 days after
          termination.
        </p>

        <h2 id="s6">5. Acceptable use</h2>
        <p>
          The Customer will not use the service to store or transmit unlawful material, attempt to gain unauthorised access, interfere with
          other customers&apos; use, resell the service except under a partner agreement, or use it to build a competing product. The
          Customer will not place payment card data or health information regulated under HIPAA in the service.
        </p>

        <h2 id="s7">6. AI co-pilot</h2>
        <p>
          Magpie AI produces drafts and suggestions from the Customer&apos;s content and prompts. Output is a starting point for the
          Customer&apos;s own review and approval; it is not legal or regulatory advice, and the Customer remains responsible for the
          content it publishes. The co-pilot can be disabled per tenant by an administrator.
        </p>

        <h2 id="s8">7. Availability and support</h2>
        <p>
          Gieom aims for the availability described on the <Link href={routes.trust}>Trust &amp; Security</Link> page. Support is provided
          by email at <a href="mailto:support@gieom.cloud">support@gieom.cloud</a> during business hours in GST and IST. Service levels with
          credits are available under a master services agreement.
        </p>

        <h2 id="s9">8. Confidentiality and data protection</h2>
        <p>
          Each party will keep the other&apos;s confidential information confidential. Processing of personal data is governed by the{' '}
          <Link href={routes.dpa}>Data Processing Agreement</Link>, which forms part of these terms.
        </p>

        <h2 id="s10">9. Intellectual property</h2>
        <p>
          Gieom owns the service, including the regulatory registers it maintains and the templates it provides; the Customer receives a
          licence to use them within the service for the term. The Customer&apos;s modifications to templates are the Customer&apos;s.
        </p>

        <h2 id="s11">10. Warranties and liability</h2>
        <p>
          Gieom warrants that the service will perform materially as described. Except as stated, the service is provided without other
          warranties. Neither party is liable for indirect or consequential loss. Each party&apos;s total liability is limited to{' '}
          <Ph>[the fees paid in the twelve months before the claim]</Ph>, except for breaches of confidentiality, data protection or
          intellectual property, and liabilities that cannot be limited by law.
        </p>

        <h2 id="s12">11. Term and termination</h2>
        <p>
          The subscription continues for the term in the quotation and renews as set out there. Either party may terminate for material
          breach not cured within 30 days of written notice. On termination the Customer may request an export of its content for 30 days,
          after which it is deleted from the live service; backups containing it expire within 12 months.
        </p>

        <h2 id="s13">12. General</h2>
        <p>
          These terms are governed by the laws of India. Disputes will be resolved by arbitration seated in Bengaluru under the Arbitration
          and Conciliation Act, 1996, before a sole arbitrator, in English; the courts at Bengaluru have jurisdiction for interim relief.
          Notices to <a href="mailto:legal@gieom.cloud">legal@gieom.cloud</a>. These terms, the privacy policy, the DPA and the accepted
          quotation are the whole agreement for subscriptions without a master services agreement.
        </p>
      </LegalLayout>
    </>
  );
}

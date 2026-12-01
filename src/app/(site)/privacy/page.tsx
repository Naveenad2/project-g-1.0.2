import type { Metadata } from 'next';
import Link from 'next/link';
import { LegalLayout } from '@/components/blocks/LegalLayout';
import { PageHero } from '@/components/blocks/PageHero';
import { routes } from '@/lib/routes';

export const metadata: Metadata = {
  title: 'Privacy policy',
  description: 'How Gieom collects, uses and protects personal data on this website and in the Gieom.cloud platform.',
};

export default function PrivacyPage() {
  return (
    <>
      <PageHero
        compact
        eyebrow="Legal"
        title="Privacy policy"
        lede={
          <>
            How Gieom collects, uses and protects personal data on this website and in the Gieom.cloud platform. Last updated 1 December
            2026.
          </>
        }
      />
      <LegalLayout
        toc={[
          ['who', '1. Who we are'],
          ['what', '2. What we collect'],
          ['why', '3. Why we use it'],
          ['share', '4. Who we share it with'],
          ['where', '5. Where it is stored'],
          ['keep', '6. How long we keep it'],
          ['rights', '7. Your rights'],
          ['cookies', '8. Cookies'],
          ['changes', '9. Changes'],
          ['contact', '10. Contact'],
        ]}
        notice="Draft structure for legal review. Bracketed items are to be completed by counsel for the applicable laws (UAE PDPL, India DPDP Act, and any other jurisdiction in which Gieom offers the service)."
      >
        <h2 id="who">1. Who we are</h2>
        <p>
          Gieom Business Solutions Private Limited, SR Infotech Complex, No. 5/4-2, Tavarekere Main Road, S.G. Palya, D.R. College Post,
          Koramangala, Bengaluru 560029, Karnataka, India, is the controller (the data fiduciary under India&apos;s Digital Personal Data
          Protection Act) of personal data collected through this website and, for customer account data, in Gieom.cloud. For content
          customers put into Gieom.cloud (policies, registers, assessments), the customer is the controller and Gieom is the processor under
          the <Link href={routes.dpa}>Data Processing Agreement</Link>.
        </p>

        <h2 id="what">2. What we collect</h2>
        <p>
          <strong>Website visitors:</strong> pages visited, device and browser information, approximate location from IP address, and
          anything you submit in a form (name, work email, organisation, role, message).
        </p>
        <p>
          <strong>Trial and customer users:</strong> name, work email, organisation, role, sign-in records, actions taken in the product
          (which form the product&apos;s audit log), and support correspondence.
        </p>
        <p>
          <strong>Customer content:</strong> documents, registers, assessments and other material customers place in Gieom.cloud. We process
          it only to provide the service.
        </p>

        <h2 id="why">3. Why we use it</h2>
        <ul>
          <li>To provide and secure the service, including authentication, audit logging and support.</li>
          <li>To respond to requests for demos, documents or partnership.</li>
          <li>To review subscription requests and contact you about them.</li>
          <li>To send product and regulatory updates you have opted into; you can unsubscribe at any time.</li>
          <li>To improve the website and product using aggregated usage data.</li>
          <li>To meet legal obligations.</li>
        </ul>
        <p>
          Legal bases, where required: performance of a contract, legitimate interests in operating and securing the service, consent for
          marketing, and legal obligation.
        </p>

        <h2 id="share">4. Who we share it with</h2>
        <p>
          Sub-processors who help us run the service (hosting, email and AI services), listed with their locations in the{' '}
          <Link href={routes.dpa}>DPA</Link>. Professional advisers and authorities where the law requires. We do not sell personal data.
        </p>
        <p>
          Content you place in the Magpie AI co-pilot is processed to produce drafts and suggestions for you, using AI services hosted on
          Microsoft Azure in the United States. It is not used to train AI models.
        </p>

        <h2 id="where">5. Where it is stored</h2>
        <p>
          Customer content, account data and this website are hosted on Microsoft Azure in the United States, and may be accessed from India
          by Gieom staff for support and operations. Transfers between jurisdictions are covered by contractual safeguards: the European
          Commission&apos;s standard contractual clauses for transfers from the EU, the UK or Switzerland, and equivalent clauses where
          other laws require them. See <Link href={routes.trust}>Trust &amp; Security</Link>.
        </p>

        <h2 id="keep">6. How long we keep it</h2>
        <p>
          Account data for the life of the account plus 30 days. Customer content until the customer deletes it or the contract ends; it
          then stays available for export for 30 days and is deleted from the live service. Deleted data is removed from backups as they
          expire, within 12 months. Website form submissions for 12 months. Audit logs for the life of the customer&apos;s subscription.
          Security logs for at least 180 days, as Indian law requires.
        </p>

        <h2 id="rights">7. Your rights</h2>
        <p>
          Depending on your jurisdiction you may have the right to access, correct, delete or export your personal data, to object to or
          restrict processing, and to withdraw consent, and in India to nominate another person to exercise your rights if you die or become
          unable to. Write to <a href="mailto:privacy@gieom.cloud">privacy@gieom.cloud</a>. If you are a user of a customer&apos;s
          Gieom.cloud account, we may direct your request to that customer as controller. If you are in India and are not satisfied with our
          response, you may complain to the Data Protection Board of India.
        </p>
        <p>
          Gieom.cloud is a service for organisations and is not intended for anyone under 18. We do not knowingly collect children&apos;s
          personal data.
        </p>

        <h2 id="cookies">8. Cookies</h2>
        <p>
          The website uses only strictly necessary cookies, which it needs to work. Gieom.cloud uses session cookies for authentication.
        </p>

        <h2 id="changes">9. Changes</h2>
        <p>We will post changes here and, for material changes affecting customers, notify account administrators by email.</p>

        <h2 id="contact">10. Contact</h2>
        <p>
          Privacy questions: <a href="mailto:privacy@gieom.cloud">privacy@gieom.cloud</a>. Grievance Officer: Ajhas Ashok,{' '}
          <a href="mailto:grievance@gieom.cloud">grievance@gieom.cloud</a>. We respond to grievances within the time the law requires.
        </p>
      </LegalLayout>
    </>
  );
}

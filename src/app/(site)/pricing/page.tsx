import type { Metadata } from 'next';
import { PageHero } from '@/components/blocks/PageHero';
import { TrialPlan } from '@/components/pricing/TrialPlan';
import { TRIAL_DAYS } from '@/lib/trial';

export const metadata: Metadata = {
  title: 'Pricing',
  description: `Try Gieom.cloud free for ${TRIAL_DAYS} days. Work email only, no card.`,
};

export default function PricingPage() {
  return (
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
  );
}

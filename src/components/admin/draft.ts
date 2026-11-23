/**
 * The pricing form: what each field is, how its text is read, and the checks that run before anything is
 * published. The same limits are enforced again on the server by the database rules.
 */
import { CURRENCIES, EXTRA_CTA, LIMITS, formatPercent, formatPrice, savingOf, type ExtraTier, type PricingValues } from '@/lib/pricing';

export const FIELDS = [
  'currency',
  'annualSaving',
  'starterMonthly',
  'starterAnnual',
  'seatCap',
  'proMonthly',
  'proAnnual',
  'extraVisible',
  'extraName',
  'extraFits',
  'extraMode',
  'extraMonthly',
  'extraAnnual',
  'extraCustom',
  'extraCta',
  'extraFeatures',
  'extraNote',
  'extraPosition',
] as const;
export type FieldKey = (typeof FIELDS)[number];
export type Draft = Record<FieldKey, string>;

const EXTRA_FIELDS = FIELDS.filter((k) => k.startsWith('extra'));

export const LABELS: Record<FieldKey, string> = {
  currency: 'Currency',
  annualSaving: 'Saving shown on the switch',
  starterMonthly: 'Starter, billed monthly',
  starterAnnual: 'Starter, billed annually',
  seatCap: 'Starter user limit',
  proMonthly: 'Professional, billed monthly',
  proAnnual: 'Professional, billed annually',
  extraVisible: 'Fourth tier: on the page',
  extraName: 'Fourth tier: name',
  extraFits: 'Fourth tier: line under the name',
  extraMode: 'Fourth tier: price',
  extraMonthly: 'Fourth tier, billed monthly',
  extraAnnual: 'Fourth tier, billed annually',
  extraCustom: 'Fourth tier: text after “Custom”',
  extraCta: 'Fourth tier: button',
  extraFeatures: 'Fourth tier: features',
  extraNote: 'Fourth tier: line at the foot',
  extraPosition: 'Fourth tier: place',
};

const PRICE = /^\d{1,8}(\.\d{1,2})?$/;
const WHOLE = /^\d{1,7}$/;
const PERCENT = /^\d{1,2}(\.\d)?$/;

export const EMPTY: Draft = {
  currency: 'USD',
  annualSaving: '15',
  starterMonthly: '',
  starterAnnual: '',
  seatCap: '',
  proMonthly: '',
  proAnnual: '',
  extraVisible: 'off',
  extraName: '',
  extraFits: '',
  extraMode: 'price',
  extraMonthly: '',
  extraAnnual: '',
  extraCustom: '· annual contract',
  extraCta: 'trial',
  extraFeatures: '',
  extraNote: '',
  extraPosition: 'beforeEnterprise',
};

export function toDraft(v: PricingValues | null): Draft {
  if (!v) return { ...EMPTY };
  const x = v.extra;
  return {
    currency: v.currency,
    annualSaving: String(v.annualSaving),
    starterMonthly: String(v.starter.monthly),
    starterAnnual: String(v.starter.annual),
    seatCap: String(v.starter.seatCap),
    proMonthly: String(v.professional.monthly),
    proAnnual: String(v.professional.annual),
    extraVisible: x?.visible ? 'on' : 'off',
    extraName: x?.name ?? '',
    extraFits: x?.fits ?? '',
    extraMode: x?.mode ?? 'price',
    extraMonthly: x?.monthly !== undefined ? String(x.monthly) : '',
    extraAnnual: x?.annual !== undefined ? String(x.annual) : '',
    extraCustom: x ? x.custom : EMPTY.extraCustom,
    extraCta: x?.cta ?? 'trial',
    extraFeatures: x ? x.features.join('\n') : '',
    extraNote: x?.note ?? '',
    extraPosition: x?.position ?? 'beforeEnterprise',
  };
}

/** The fourth tier counts once it is switched on or has a name; until then it is simply not stored. */
export function extraInUse(d: Draft): boolean {
  return d.extraVisible === 'on' || d.extraName.trim() !== '';
}

/** The feature lines as they will be stored: trimmed, blank lines (and a lone minus) dropped. */
export function featureLines(text: string): string[] {
  return text
    .split('\n')
    .map((l) => l.trim())
    .filter((l) => l.replace(/^-\s*/, '') !== '');
}

/** Field text → number, or the reason it cannot be used. */
function read(key: FieldKey, raw: string): { value?: number; error?: string } {
  const text = raw.trim();
  if (!text) return { error: 'Required' };
  if (key === 'seatCap') {
    if (!WHOLE.test(text)) return { error: 'Whole number of users, e.g. 25' };
    const n = Number(text);
    return n >= 1 && n <= LIMITS.seats ? { value: n } : { error: `Between 1 and ${LIMITS.seats.toLocaleString('en-US')}` };
  }
  if (key === 'annualSaving') {
    if (!PERCENT.test(text)) return { error: 'A percentage like 15 or 12.5' };
    const n = Number(text);
    return n <= LIMITS.saving ? { value: n } : { error: `At most ${LIMITS.saving}%` };
  }
  if (!PRICE.test(text)) return { error: 'Digits with up to two decimals, e.g. 49 or 49.50' };
  const n = Number(text);
  return n <= LIMITS.price ? { value: n } : { error: 'That is higher than any price allowed' };
}

const tooLong = (text: string, max: number) => (text.length > max ? `At most ${max} characters (now ${text.length})` : undefined);

export interface Checked {
  values: PricingValues | null;
  errors: Partial<Record<FieldKey, string>>;
  /** Things worth a second look that do not stop publishing. */
  warnings: string[];
}

export function check(d: Draft): Checked {
  const errors: Partial<Record<FieldKey, string>> = {};
  const n: Partial<Record<FieldKey, number>> = {};
  for (const key of ['annualSaving', 'starterMonthly', 'starterAnnual', 'seatCap', 'proMonthly', 'proAnnual'] as const) {
    const r = read(key, d[key]);
    if (r.error) errors[key] = r.error;
    else n[key] = r.value;
  }
  if (!CURRENCIES.some((c) => c.code === d.currency)) errors.currency = 'Choose a currency';

  // the fourth tier is checked only once it is in use
  let extra: ExtraTier | undefined;
  if (extraInUse(d)) {
    const name = d.extraName.trim();
    const fits = d.extraFits.trim();
    const custom = d.extraCustom.trim();
    const note = d.extraNote.trim();
    const lines = featureLines(d.extraFeatures);
    if (!name) errors.extraName = 'Required to show the tier';
    else if (tooLong(name, LIMITS.name)) errors.extraName = tooLong(name, LIMITS.name);
    if (tooLong(fits, LIMITS.fits)) errors.extraFits = tooLong(fits, LIMITS.fits);
    if (tooLong(note, LIMITS.note)) errors.extraNote = tooLong(note, LIMITS.note);
    if (lines.length > LIMITS.features) errors.extraFeatures = `At most ${LIMITS.features} features (now ${lines.length})`;
    else if (lines.some((l) => l.length > LIMITS.feature)) errors.extraFeatures = `Each feature at most ${LIMITS.feature} characters`;
    const mode = d.extraMode === 'custom' ? 'custom' : 'price';
    if (mode === 'price') {
      for (const key of ['extraMonthly', 'extraAnnual'] as const) {
        const r = read(key, d[key]);
        if (r.error) errors[key] = r.error;
        else n[key] = r.value;
      }
    } else if (tooLong(custom, LIMITS.custom)) errors.extraCustom = tooLong(custom, LIMITS.custom);
    const cta = d.extraCta === 'demo' || d.extraCta === 'sales' ? d.extraCta : 'trial';
    const position = d.extraPosition === 'afterEnterprise' ? 'afterEnterprise' : 'beforeEnterprise';
    if (!Object.keys(errors).some((k) => k.startsWith('extra')))
      extra =
        mode === 'price'
          ? {
              visible: d.extraVisible === 'on',
              name,
              fits,
              mode,
              monthly: n.extraMonthly!,
              annual: n.extraAnnual!,
              custom,
              cta,
              features: lines,
              note,
              position,
            }
          : { visible: d.extraVisible === 'on', name, fits, mode, custom, cta, features: lines, note, position };
  }
  if (Object.keys(errors).length) return { values: null, errors, warnings: [] };

  const values: PricingValues = {
    currency: d.currency,
    annualSaving: n.annualSaving!,
    starter: { monthly: n.starterMonthly!, annual: n.starterAnnual!, seatCap: n.seatCap! },
    professional: { monthly: n.proMonthly!, annual: n.proAnnual! },
  };
  if (extra) values.extra = extra;

  const warnings: string[] = [];
  const priced: [string, { monthly: number; annual: number }][] = [
    ['Starter', values.starter],
    ['Professional', values.professional],
  ];
  if (extra?.mode === 'price' && extra.monthly !== undefined && extra.annual !== undefined)
    priced.push([extra.name, { monthly: extra.monthly, annual: extra.annual }]);
  for (const [name, t] of priced) {
    if (t.annual > t.monthly) warnings.push(`${name}: the annual price is higher than the monthly price.`);
    const saving = savingOf(t);
    if (saving !== null && t.annual <= t.monthly && Math.abs(saving - values.annualSaving) >= 0.5)
      warnings.push(
        `${name}: annual is ${formatPercent(saving)}% below monthly, but the switch says “save ${formatPercent(values.annualSaving)}%”.`,
      );
  }
  return { values, errors, warnings };
}

/** A field's value as people read it: "$49", "25 users", "15%", "Shown". */
export function show(key: FieldKey, raw: string, currency: string, d?: Draft): string {
  const text = raw.trim();
  switch (key) {
    case 'extraVisible':
      return text === 'on' ? 'Shown' : 'Hidden';
    case 'extraMode':
      return text === 'custom' ? 'Custom' : 'Per user';
    case 'extraCta':
      return EXTRA_CTA[(text as keyof typeof EXTRA_CTA) in EXTRA_CTA ? (text as keyof typeof EXTRA_CTA) : 'trial'].label;
    case 'extraPosition':
      return text === 'afterEnterprise' ? 'After Enterprise' : 'Before Enterprise';
    case 'extraFeatures': {
      const lines = featureLines(raw);
      if (!lines.length) return '—';
      const all = lines.join(' · ');
      return all.length > 90 ? `${all.slice(0, 88)}…` : all;
    }
    case 'extraMonthly':
    case 'extraAnnual':
      if (d && d.extraMode === 'custom') return '—';
      break;
    case 'extraCustom':
      if (d && d.extraMode !== 'custom') return '—';
      break;
  }
  if (!text) return '—';
  if (key === 'currency' || key.startsWith('extra')) {
    if ((key === 'extraMonthly' || key === 'extraAnnual') && Number.isFinite(Number(text))) return formatPrice(Number(text), currency);
    return text;
  }
  if (key === 'annualSaving') return `${text}%`;
  if (key === 'seatCap') return `${Number(text).toLocaleString('en-US')} users`;
  return Number.isFinite(Number(text)) ? formatPrice(Number(text), currency) : text;
}

export interface Change {
  key: FieldKey;
  before: string;
  after: string;
}

/**
 * What publishing would change, field by field, as people read the values (so a new currency shows on every
 * price). With nothing published yet, every field is new. The fourth tier is listed only when it is in use.
 */
export function changes(from: Draft | null, to: Draft): Change[] {
  const extraShown = extraInUse(to) || (from ? extraInUse(from) : false);
  return FIELDS.filter((key) => extraShown || !EXTRA_FIELDS.includes(key))
    .map((key) => ({
      key,
      before: from ? (extraInUse(from) || !key.startsWith('extra') ? show(key, from[key], from.currency, from) : '—') : '—',
      after: extraInUse(to) || !key.startsWith('extra') ? show(key, to[key], to.currency, to) : '—',
    }))
    .filter((c) => !from || c.before !== c.after);
}

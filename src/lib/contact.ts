/** Where people write to Gieom. */
export const EMAIL = {
  /** Technical issues, product help and customer support; security reports and the security pack too, for now. */
  support: 'support@gieom.cloud',
  /** Consultants, channel partners, resellers and strategic partnerships. */
  partners: 'partners@gieom.cloud',
} as const;

export const mailto = (to: string, subject?: string) => `mailto:${to}${subject ? `?subject=${encodeURIComponent(subject)}` : ''}`;

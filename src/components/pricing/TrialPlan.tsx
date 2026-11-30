import { ButtonLink } from '@/components/ui/ButtonLink';
import { Icon } from '@/components/ui/Icon';
import { routes } from '@/lib/routes';
import { TRIAL_DAYS, TRIAL_INCLUDES } from '@/lib/trial';
import s from './TrialPlan.module.css';

/**
 * The one plan on the pricing page: the free trial, as a single wide card in the pricing cards' style (the light
 * card with the teal rim, the ruled price, the ticked list). The offer sits on the left and what the trial
 * includes on the right; below 900px they stack, and on phones the list is one column and the buttons fill the width.
 */
export function TrialPlan() {
  return (
    <article className={`${s.plan} load-in`} style={{ '--d': 640 } as React.CSSProperties} aria-labelledby="plan-name">
      <span className={s.light} aria-hidden="true" />
      <div className={s.offer}>
        <h2 id="plan-name" className={s.name}>
          Free trial
        </h2>
        <p className={s.fits}>
          A working account with one sample workspace already loaded: policies, risks, controls and an in‑progress assessment.
        </p>
        <p className={s.price}>
          Free <small>for {TRIAL_DAYS} days</small>
        </p>
        <div className={s.actions}>
          <ButtonLink href={routes.trial} arrow>
            Start free trial
          </ButtonLink>
          <ButtonLink href={routes.demo} variant="secondary">
            Book a demo
          </ButtonLink>
        </div>
        <p className={s.note}>Work email only. No card.</p>
      </div>
      <div className={s.included}>
        <h3 className={s.includedTitle}>What the trial includes</h3>
        <ul className={s.features}>
          {TRIAL_INCLUDES.map(({ title, body }) => (
            <li key={title}>
              <Icon name="check" size={15} strokeWidth={2.2} />
              <div>
                <b>{title}</b>
                <p>{body}</p>
              </div>
            </li>
          ))}
        </ul>
      </div>
    </article>
  );
}

import s from './PlatformStack.module.css';

export interface PlatformModule {
  title: string;
  body: string;
}

/** The platform as an editorial index: eight modules, numbered. */
export function PlatformStack({ modules }: { modules: PlatformModule[] }) {
  return (
    <ol className={s.list}>
      {modules.map((m, i) => (
        <li key={m.title} className={`${s.item} reveal`} data-spotlight="">
          <span className={s.index} aria-hidden="true">
            {String(i + 1).padStart(2, '0')}
          </span>
          <div className={s.text}>
            <h3>{m.title}</h3>
            <p className={s.body}>{m.body}</p>
          </div>
        </li>
      ))}
    </ol>
  );
}

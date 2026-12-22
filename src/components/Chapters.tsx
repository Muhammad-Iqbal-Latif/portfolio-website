import { Chapter } from "./Chapter";
import { arsenal, builds, contact, deepguard, experience, hero, person, profile, record } from "@/lib/content";
import { goTo } from "@/lib/scrollTo";

const Dot = ({ c }: { c: string }) => <span aria-hidden className="mr-2 inline-block size-2.5 align-middle" style={{ background: c }} />;

export function Hero() {
  return (
    <Chapter id="hero" num="01" eyebrow="Muhammad Iqbal Latif · Islamabad" title="Still a student. Already in the wire." intro={false}>
      <div className="grid items-end gap-8 md:grid-cols-[minmax(0,40rem)_auto] md:justify-between">
        <p className="text-[clamp(1.15rem,1.55vw,1.5rem)] leading-[1.45] text-sand">{hero.sub}</p>
        <button className="cta justify-self-start md:justify-self-end" onClick={() => goTo("experience")} data-hover>
          {hero.cta} <span aria-hidden>→</span>
        </button>
      </div>
    </Chapter>
  );
}

export function Profile() {
  return (
    <Chapter id="profile" num="02" eyebrow="Operator profile" title="Muhammad Iqbal Latif">
      <dl className="grid max-w-[78rem] grid-cols-1 border-t border-teal/60 md:grid-cols-2 md:gap-x-16">
        {profile.facts.map(([k, v], i) => (
          <div
            key={k}
            data-reveal
            className={`grid grid-cols-[7.5rem_1fr] items-baseline gap-4 border-b border-teal/60 py-4 ${i === 4 ? "md:col-span-2" : ""}`}
          >
            <dt className="mono text-teal">{k}</dt>
            <dd className="display text-[clamp(1.5rem,2.6vw,2.6rem)] normal-case tracking-[-0.025em]">{v}</dd>
          </div>
        ))}
      </dl>
    </Chapter>
  );
}

export function Experience() {
  return (
    <Chapter id="experience" num="03" eyebrow="Field experience · two internships, 2026" title="Field experience">
      <div className="grid gap-10 md:grid-cols-2 md:gap-16">
        {experience.map((e) => (
          <article key={e.role} data-reveal className="border-t border-teal/60 pt-5">
            <p className="mono text-tangerine">{e.date}</p>
            <h3 className="display mt-3 text-[clamp(1.6rem,2.5vw,2.5rem)] normal-case leading-[1.05] tracking-[-0.03em]">{e.role}</h3>
            <p className="mono mt-3 text-teal">{e.org}</p>
            <ul className="mt-5 space-y-2 text-[1.12rem] leading-[1.45]">
              {e.points.map((p) => (
                <li key={p} className="grid grid-cols-[1.6rem_1fr]">
                  <span aria-hidden className="text-tangerine">
                    —
                  </span>
                  <span>{p}</span>
                </li>
              ))}
            </ul>
          </article>
        ))}
      </div>
    </Chapter>
  );
}

export function DeepGuard() {
  return (
    <Chapter id="deepguard" num="04" eyebrow={`Flagship · ${deepguard.meta}`} title="DeepGuard" steps={3}>
      {(step) => (
        <div className="grid items-end gap-8 md:grid-cols-[minmax(0,46rem)_1fr]">
          <div className="stages min-h-[15.5rem] pt-2">
            {deepguard.stages.map((s, i) => (
              <div key={s.tag} className="stage-item" data-on={step === i} aria-hidden={undefined}>
                <p className="mono text-tangerine">
                  {String(i + 1).padStart(2, "0")} / 03 — {s.tag}
                </p>
                <h3 className="display mt-3 text-[clamp(1.9rem,3.3vw,3.4rem)] normal-case tracking-[-0.03em] leading-[1]">{s.title}</h3>
                <p className="mt-4 max-w-[34rem] text-[clamp(1.15rem,1.4vw,1.35rem)] leading-[1.45]">{s.body}</p>
              </div>
            ))}
          </div>
          <ul className="mono hidden justify-self-end text-right text-teal md:block" aria-label="Capabilities shown in the dependency graph">
            {deepguard.nodes.map((n, i) => (
              <li key={n} className={`py-1 transition-colors ${i <= step * 2 + 1 ? "text-sand" : ""}`}>
                {n}
              </li>
            ))}
          </ul>
        </div>
      )}
    </Chapter>
  );
}

export function Builds() {
  return (
    <Chapter id="builds" num="05" eyebrow="Selected builds" title="Selected builds">
      <ol className="grid grid-cols-1 gap-x-[2.5vw] gap-y-8 sm:grid-cols-2 lg:grid-cols-4">
        {builds.map((b, i) => (
          <li key={b.name} data-reveal className="border-t border-teal/60 pt-4">
            <p className="mono text-tangerine">0{i + 1}</p>
            <h3 className="display mt-2 text-[clamp(1.3rem,1.7vw,1.75rem)] normal-case tracking-[-0.02em] leading-[1.1]">{b.name}</h3>
            <p className="mono mt-3 text-teal">{b.meta}</p>
            <p className="mt-3 text-[1.1rem] leading-[1.42]">{b.text}</p>
          </li>
        ))}
      </ol>
    </Chapter>
  );
}

export function Arsenal() {
  return (
    <Chapter id="arsenal" num="06" eyebrow="Arsenal · 24 nodes" title="Arsenal">
      <div className="flex flex-wrap items-center gap-x-10 gap-y-3" data-reveal>
        <p className="mono">
          <Dot c="var(--tangerine)" />
          Offensive <span className="text-teal">{arsenal.offensive.length}</span>
        </p>
        <p className="mono">
          <Dot c="var(--teal)" />
          Defensive <span className="text-teal">{arsenal.defensive.length}</span>
        </p>
        <p className="mono">
          <Dot c="var(--sand)" />
          Tools <span className="text-teal">{arsenal.tools.length}</span>
        </p>
      </div>
      <div className="lite-only mt-8 grid gap-8 md:grid-cols-3">
        {(
          [
            ["Offensive", arsenal.offensive],
            ["Defensive", arsenal.defensive],
            ["Tools", arsenal.tools],
          ] as const
        ).map(([label, list]) => (
          <div key={label}>
            <h3 className="mono mb-3 text-tangerine">{label}</h3>
            <ul className="flex flex-wrap gap-2">
              {list.map((t) => (
                <li key={t} className="mono border border-teal px-2.5 py-1.5 text-sand normal-case tracking-normal">
                  {t}
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
    </Chapter>
  );
}

export function Record({ step: _s }: { step?: number }) {
  return (
    <Chapter id="record" num="07" eyebrow="Record · trajectory" title="Record" steps={record.length}>
      {(step) => (
        <div className="grid items-end gap-10 md:grid-cols-[minmax(0,44rem)_1fr]">
          <div className="stages min-h-[17rem] pt-2">
            {record.map((r, i) => (
              <div key={r.title} className="stage-item" data-on={step === i}>
                <p className="mono font-medium">{r.when}</p>
                {"big" in r && r.big ? <p className="display mt-3 text-[clamp(2.2rem,4.6vw,4.6rem)] normal-case leading-[0.95] tracking-[-0.04em]" style={{ color: "var(--ink)" }}>{r.big}</p> : null}
                <h3 className={`display normal-case tracking-[-0.03em] leading-[1] ${"big" in r && r.big ? "mt-3 text-[clamp(1.3rem,1.9vw,1.9rem)]" : "mt-3 text-[clamp(1.8rem,3.1vw,3.2rem)]"}`}>{r.title}</h3>
                {r.org ? <p className="mono mt-2">{r.org}</p> : null}
                {r.text ? <p className="mt-3 max-w-[38rem] text-[clamp(1.1rem,1.3vw,1.3rem)] leading-[1.45]">{r.text}</p> : null}
              </div>
            ))}
          </div>
          <ol className="hidden md:block justify-self-end w-full max-w-[26rem]" aria-label="Record index">
            {record.map((r, i) => (
              <li
                key={r.title}
                className="mono grid grid-cols-[1.4rem_1fr] gap-3 border-t py-2.5 transition-opacity"
                style={{ borderColor: "var(--ink)", opacity: i === step ? 1 : 0.45 }}
              >
                <span aria-hidden className="font-medium" style={{ color: "var(--ink)" }}>
                  {i === step ? "→" : String(i + 1)}
                </span>
                <span>
                  {r.when} <span className="normal-case tracking-normal opacity-80">· {r.title}</span>
                </span>
              </li>
            ))}
          </ol>
        </div>
      )}
    </Chapter>
  );
}

export function Contact() {
  return (
    <Chapter id="contact" num="08" eyebrow={`Contact · ${person.base}`} title="Contact" outro={false}>
      <a
        href={`mailto:${person.email}`}
        data-hover
        className="display link-line block w-fit max-w-full break-all text-[clamp(1.5rem,3.7vw,4rem)] normal-case tracking-[-0.035em] leading-[1.05] text-sand"
        data-reveal
      >
        {person.email}
      </a>
      <div className="mt-8 grid gap-6 md:grid-cols-[auto_auto_1fr] md:gap-14" data-reveal>
        <div>
          <p className="mono text-teal">Phone</p>
          <a href={`tel:${person.phoneHref}`} data-hover className="display link-line mt-1 inline-block text-[clamp(1.4rem,2vw,2rem)] normal-case tracking-[-0.02em]">
            {person.phone}
          </a>
        </div>
        <div>
          <p className="mono text-teal">Based in</p>
          <p className="display mt-1 text-[clamp(1.4rem,2vw,2rem)] normal-case tracking-[-0.02em]">{person.base}</p>
        </div>
        <p className="max-w-[32rem] text-[1.2rem] leading-[1.45] md:justify-self-end">{contact.line}</p>
      </div>
    </Chapter>
  );
}

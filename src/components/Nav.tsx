import { chapters, person } from "@/lib/content";
import { useStore } from "@/lib/store";
import { goTo } from "@/lib/scrollTo";

export function Nav() {
  const active = useStore((s) => s.active);
  const mode = useStore((s) => s.mode);
  const sand = chapters[active - 1]?.theme === "sand" && mode === "3d";
  const ink = sand ? "var(--ink)" : "var(--sand)";
  return (
    <header className="fixed inset-x-0 top-0 z-50 flex items-start justify-between px-[6vw] py-6 mix-blend-normal" style={{ color: ink }}>
      <a
        href="#hero"
        data-hover
        onClick={(e) => {
          e.preventDefault();
          goTo("hero");
        }}
        className="mono font-medium"
        aria-label={`${person.name} — back to top`}
      >
        {person.name}
      </a>
      <nav aria-label="Chapters" className="flex items-start gap-5">
        <p className="mono hidden sm:block" aria-live="polite">
          <span style={{ color: sand ? "var(--ink)" : "var(--tangerine)" }} className="font-medium">
            {String(active).padStart(2, "0")}
          </span>{" "}
          <span style={{ opacity: 0.75 }}>/ 08 — {chapters[active - 1]?.label}</span>
        </p>
        <ul className="flex gap-3">
          {chapters.map((c, i) => (
            <li key={c.id}>
              <a
                href={`#${c.id}`}
                data-hover
                aria-label={c.label}
                aria-current={active === i + 1 ? "true" : undefined}
                onClick={(e) => {
                  e.preventDefault();
                  goTo(c.id);
                }}
                className="mono block px-0.5 pb-1"
                style={{
                  color: active === i + 1 ? (sand ? "var(--ink)" : "var(--tangerine)") : ink,
                  opacity: active === i + 1 ? 1 : 0.55,
                  borderBottom: active === i + 1 ? "2px solid var(--tangerine)" : "2px solid transparent",
                }}
              >
                {String(i + 1).padStart(2, "0")}
              </a>
            </li>
          ))}
        </ul>
      </nav>
    </header>
  );
}

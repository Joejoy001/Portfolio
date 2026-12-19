import { useContent } from "../lib/store";
import { SectionHeading, Stars } from "./ui";
import { Rise, Stagger, StaggerItem } from "./motion/prim";
import { useImage } from "../lib/useImage";

function Avatar({ src, name }: { src: string; name: string }) {
  const url = useImage(src);
  return url ? <img src={url} alt={name} width={80} height={80} loading="lazy" decoding="async" className="h-full w-full object-cover" /> : <>{name.slice(0, 1)}</>;
}

export function Testimonials() {
  const { testimonials } = useContent();
  const items = testimonials.items;

  // an empty testimonial wall looks unfinished — hide it until there is real proof
  if (items.length === 0) return null;

  return (
    <section id="testimonials" style={{ "--h": 1 } as React.CSSProperties}
      className="shell scroll-mt-28 border-y border-line">
      <div className="container-x">
        <Rise>
          <SectionHeading eyebrow={testimonials.eyebrow} title={testimonials.heading} align="center" />
        </Rise>

        <Stagger className="mt-10 grid gap-5 md:grid-cols-2 lg:grid-cols-3" each={0.07}>
          {items.map((t) => (
            <StaggerItem key={t.id} as="article" className="h-full">
              <figure className="card flex h-full flex-col p-6">
                <Stars className="text-[var(--accent)]" />
                <blockquote className="mobile-justify mt-4 flex-1 text-[0.96rem] leading-relaxed text-ink/80">“{t.quote}”</blockquote>
                <figcaption className="mt-5 flex items-center gap-3 border-t border-line pt-4">
                  <span className="grid h-10 w-10 shrink-0 place-items-center overflow-hidden rounded-full bg-cream-deep text-[0.8rem] font-bold text-ink/60">
                    {t.avatar ? <Avatar src={t.avatar} name={t.name} /> : t.name.slice(0, 1)}
                  </span>
                  <span>
                    <span className="block text-[0.86rem] font-bold text-ink">{t.name}</span>
                    <span className="block text-[0.8125rem] text-muted">{t.role}</span>
                  </span>
                </figcaption>
              </figure>
            </StaggerItem>
          ))}
        </Stagger>
      </div>
    </section>
  );
}

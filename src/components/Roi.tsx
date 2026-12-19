import { useState } from "react";
import { useContent } from "../lib/store";
import { SectionHeading, Eyebrow } from "./ui";
import { Rise, motion } from "./motion/prim";
import { AnimatePresence } from "motion/react";
import { Calculator, Clock3, TrendingUp } from "lucide-react";

/** Digits roll to their new value whenever the inputs change. */
function AnimatedMoney({ value, prefix = "" }: { value: number; prefix?: string }) {
  return (
    <span className="inline-flex overflow-hidden font-variant-numeric tabular-nums">
      <AnimatePresence mode="popLayout" initial={false}>
        <motion.span
          key={value}
          initial={{ y: "60%", opacity: 0 }}
          animate={{ y: "0%", opacity: 1 }}
          exit={{ y: "-60%", opacity: 0 }}
          transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
        >
          {prefix}
          {value.toLocaleString("en-US", { maximumFractionDigits: 0 })}
        </motion.span>
      </AnimatePresence>
    </span>
  );
}

function Slider({
  label,
  hint,
  value,
  min,
  max,
  step,
  format,
  onChange,
}: {
  label: string;
  hint: string;
  value: number;
  min: number;
  max: number;
  step: number;
  format: (v: number) => string;
  onChange: (v: number) => void;
}) {
  const fill = ((value - min) / (max - min)) * 100;
  return (
    <div>
      <div className="flex items-baseline justify-between gap-3">
        <label className="label mb-0">{label}</label>
        <span className="rounded-lg bg-cream-deep px-2.5 py-1 font-sans tabular-nums text-[0.8125rem] font-bold text-ink">
          {format(value)}
        </span>
      </div>
      <input
        type="range"
        aria-label={label}
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={(e) => onChange(Number(e.target.value))}
        style={{ ["--fill" as string]: `${fill}%` }}
      />
      <p className="hint">{hint}</p>
    </div>
  );
}

export function Roi() {
  const { roi } = useContent();
  const [reps, setReps] = useState(roi.repetitions);
  const [mins, setMins] = useState(roi.minutes);
  const [rate, setRate] = useState(roi.rate);

  // 22 working days a month, 264 a year — matches the figures on the original site
  const hoursYear = Math.round((reps * mins * 264) / 60);
  const costMonth = Math.round((reps * mins * 22 * rate) / 60);
  const costYear = costMonth * 12;

  return (
    <section id="roi" style={{ "--h": 1 } as React.CSSProperties}
      className="shell scroll-mt-28">
      <div className="container-x">
        <Rise>
          <SectionHeading eyebrow={roi.eyebrow} title={roi.heading} intro={roi.intro} />
        </Rise>

        <div className="mt-10 grid gap-5 lg:grid-cols-[minmax(0,1fr)_minmax(0,0.95fr)]">
          <Rise>
            <div className="card p-6 sm:p-8">
              <div className="flex items-center gap-2.5">
                <span className="grid h-9 w-9 place-items-center rounded-lg bg-[var(--accent-soft)] text-[var(--accent)]">
                  <Calculator size={17} />
                </span>
                <p className="eyebrow text-ink/67">Your numbers</p>
              </div>
              <div className="mt-6 grid gap-6">
                <Slider
                  label="Daily Task Repetitions"
                  hint="How many times is this task performed daily?"
                  value={reps}
                  min={1}
                  max={200}
                  step={1}
                  format={(v) => `${v}`}
                  onChange={setReps}
                />
                <Slider
                  label="Minutes per Task"
                  hint="Average time to complete one task manually"
                  value={mins}
                  min={1}
                  max={120}
                  step={1}
                  format={(v) => `${v} min`}
                  onChange={setMins}
                />
                <Slider
                  label="Hourly Cost ($)"
                  hint="Including salary, benefits, and overhead"
                  value={rate}
                  min={5}
                  max={200}
                  step={5}
                  format={(v) => `$${v}`}
                  onChange={setRate}
                />
              </div>
            </div>
          </Rise>

          <Rise delay={0.08}>
            <div className="relative flex h-full flex-col overflow-hidden rounded-[1.75rem] bg-inverse p-6 text-inverse-fg sm:p-8">
              <div
                aria-hidden
                className="absolute -right-20 -top-24 h-64 w-64 rounded-full bg-[var(--accent)]/25 blur-3xl"
              />
              <Eyebrow className="[&_.eyebrow]:text-inverse-fg/55">Your result</Eyebrow>

              <div className="mt-6 grid gap-4">
                <div className="rounded-2xl bg-white/6 p-5 ring-1 ring-white/10">
                  <p className="flex items-center gap-1.5 eyebrow text-[0.8125rem] text-inverse-fg/55">
                    <Clock3 size={11} /> Hours lost per year
                  </p>
                  <p className="display mt-2 text-[2.6rem] leading-none text-inverse-fg">
                    <AnimatedMoney value={hoursYear} />
                    <span className="ml-1 text-[1.2rem] text-inverse-fg/65">h</span>
                  </p>
                </div>
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 sm:gap-4">
                  <div className="rounded-2xl bg-white/6 p-4 ring-1 ring-white/10 sm:p-5">
                    <p className="eyebrow text-[0.8125rem] text-inverse-fg/55">Cost per month</p>
                    <p className="display mt-2 text-[clamp(1.15rem,4.6vw,1.6rem)] leading-none text-inverse-fg"><AnimatedMoney value={costMonth} prefix="$" /></p>
                  </div>
                  <div className="rounded-2xl bg-[var(--accent-fill)] p-4 text-[var(--accent-ink)] sm:p-5">
                    <p className="flex items-center gap-1 eyebrow text-[0.8125rem] text-white/70">
                      <TrendingUp size={11} /> Cost per year
                    </p>
                    <p className="display mt-2 text-[clamp(1.15rem,4.6vw,1.6rem)] leading-none text-white"><AnimatedMoney value={costYear} prefix="$" /></p>
                  </div>
                </div>
              </div>
            </div>
          </Rise>
        </div>
      </div>
    </section>
  );
}

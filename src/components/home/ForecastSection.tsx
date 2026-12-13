import { useLayoutEffect, useRef } from 'react';
import { site } from '../../app/content';
import { Reveal } from '../../motion/Reveal';
import { gsap, useReducedMotion } from '../../motion/runtime';

function formatVal(val: number, decimals: number, suffix: string) {
  const formatted =
    decimals === 0
      ? Math.round(val).toLocaleString('en-US')
      : val.toFixed(decimals);
  return `${formatted}${suffix}`;
}

export function ForecastSection() {
  const root = useRef<HTMLElement>(null);
  const reduced = useReducedMotion();
  const forecast = site.home.forecast;

  useLayoutEffect(() => {
    const element = root.current;
    if (!element) return;

    const nums = element.querySelectorAll<HTMLElement>('.forecast-number');
    if (reduced) {
      nums.forEach(el => {
        const target = Number(el.dataset.target ?? 0);
        const decimals = Number(el.dataset.decimals ?? 0);
        const suffix = el.dataset.suffix ?? '';
        el.textContent = formatVal(target, decimals, suffix);
      });
      return;
    }

    const context = gsap.context(() => {
      nums.forEach((el, idx) => {
        const target = Number(el.dataset.target ?? 0);
        const decimals = Number(el.dataset.decimals ?? 0);
        const suffix = el.dataset.suffix ?? '';
        const counter = { val: 0 };

        gsap.to(counter, {
          val: target,
          duration: 1.8,
          delay: idx * 0.1,
          ease: 'power3.out',
          scrollTrigger: {
            trigger: element,
            start: 'top 76%',
            once: true,
          },
          onUpdate: () => {
            el.textContent = formatVal(counter.val, decimals, suffix);
          },
        });
      });
    }, element);

    return () => context.revert();
  }, [reduced]);

  return (
    <section className="section forecast-section" ref={root} id="forecast">
      <div className="forecast-glow" aria-hidden="true" />
      <div className="forecast-head">
        <Reveal>
          <p className="eyebrow">{forecast.eyebrow}</p>
          <h2>{forecast.title}</h2>
          <p className="lead">{forecast.description}</p>
        </Reveal>
        <Reveal delay={0.12}>
          <div className="forecast-status glass">
            <span className="status-dot" />
            <span className="micro">{forecast.status}</span>
          </div>
        </Reveal>
      </div>

      <div className="forecast-grid">
        {forecast.stats.map((stat, idx) => (
          <Reveal key={stat.index} delay={idx * 0.08} className="forecast-stat">
            <span className="micro forecast-idx">{stat.index}</span>
            <p
              className="forecast-number"
              data-target={stat.value}
              data-decimals={stat.decimals}
              data-suffix={stat.suffix}
            >
              {reduced ? formatVal(stat.value, stat.decimals, stat.suffix) : `0${stat.suffix}`}
            </p>
            <h3>{stat.label}</h3>
            <p className="forecast-detail">{stat.detail}</p>
          </Reveal>
        ))}
      </div>
    </section>
  );
}

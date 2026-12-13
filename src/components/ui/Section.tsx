import type { ReactNode } from 'react';
import { Reveal } from '../../motion/Reveal';

export function SectionHeading({ eyebrow, title, description, action }: {
  eyebrow: string; title: string; description?: string; action?: ReactNode;
}) {
  return <Reveal className="section-heading">
    <div><p className="eyebrow">{eyebrow}</p><h2>{title}</h2>
      {description && <p className="lead">{description}</p>}
    </div>
    {action}
  </Reveal>;
}

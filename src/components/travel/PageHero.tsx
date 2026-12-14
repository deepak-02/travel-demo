import { site } from '../../app/content';
import { Photo } from '../ui/Photo';
import { Reveal } from '../../motion/Reveal';

export function PageHero({ eyebrow, title, description, image }: {
  eyebrow: string; title: string; description: string; image: string;
}) {
  return <section className="page-hero"><Photo path={image===site.hero.image?'assets/hero/munnar.webp':image} alt="" eager /><div className="page-hero-shade" />
    <Reveal className="page-hero-copy"><p className="eyebrow">{eyebrow}</p><h1>{title}</h1><p className="lead">{description}</p></Reveal>
  </section>;
}

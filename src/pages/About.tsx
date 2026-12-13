import { credits, faq, labels, site, team } from '../app/content';
import { PageHero } from '../components/travel/PageHero';
import { Enquiry } from '../components/travel/Enquiry';
import { Photo } from '../components/ui/Photo';
import { SectionHeading } from '../components/ui/Section';
import { Reveal } from '../motion/Reveal';

export default function About() {
  const page = site.pages.about;
  return <><PageHero {...page} />
    <section className="section story"><Reveal><p className="eyebrow">{site.brand.location}</p><h2>{page.storyTitle}</h2><p className="lead">{page.story}</p></Reveal><Photo path={page.image} alt="" /></section>
    <section className="section"><SectionHeading eyebrow={page.eyebrow} title={labels.team} /><div className="values-grid">{team.map((member, i) => <Reveal key={member.name} delay={i * .1}><article className="team-card glass"><Photo path={member.image} alt="" /><p className="eyebrow">{member.role}</p><h3>{member.name}</h3><p className="lead">{member.bio}</p></article></Reveal>)}</div></section>
    <section className="section faq"><SectionHeading eyebrow={labels.faqEyebrow} title={labels.faq} /><div className="faq-list">{faq.map(item => <details key={item.q}><summary>{item.q}</summary><p>{item.a}</p></details>)}</div></section>
    <Enquiry />
    <section className="section" id="photo-credits"><details className="credit-panel glass"><summary>{labels.photoCredits} ({credits.length})</summary>{credits.length === 0 && <p>Photo files have not yet been imported. Run the photo setup command in the README.</p>}{credits.map(credit => <article className="credit" key={credit.path}><a href={credit.source} target="_blank" rel="noreferrer">{credit.title}</a><p>{credit.author} · <a href={credit.licenseUrl} target="_blank" rel="noreferrer">{credit.license}</a> · {credit.width} × {credit.height}</p><p>{credit.changes}</p></article>)}</details></section>
  </>;
}

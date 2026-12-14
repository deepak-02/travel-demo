import { Locations } from '../components/travel/Locations';
import { GuestStories } from '../components/travel/GuestStories';
import { Link } from 'react-router-dom';
import { ArrowUpRight, TentTree, Footprints, House, CarFront, UsersRound } from 'lucide-react';
import { faq, labels, site, team, packages, money } from '../app/content';
import { PageHero } from '../components/travel/PageHero';
import { Enquiry } from '../components/travel/Enquiry';
import { Photo } from '../components/ui/Photo';
import { SectionHeading } from '../components/ui/Section';
import { Reveal } from '../motion/Reveal';

const services = [
  {
    icon: TentTree,
    title: 'Camping & A-frame cabins',
    description:
      'Sleep in a furnished tent or a private cabin. We arrange bedding, evening tea, dinner and breakfast, plus a campfire when conditions allow.',
  },
  {
    icon: Footprints,
    title: 'Guided treks',
    description:
      'Choose a gentle walk past Vattavada’s farms or a longer ridge trek. We match your group with a guide and confirm trail access before you set off.',
  },
  {
    icon: House,
    title: 'Resorts & private villas',
    description:
      'Tell us who’s sharing a room and what you’d like to wake up to. We shortlist tea estate resorts, family cottages and whole villas within your budget.',
  },
  {
    icon: CarFront,
    title: 'Sunrise jeep trips',
    description:
      'We coordinate an early pickup in Suryanelli, a local jeep to Kolukkumalai and a breakfast stop on the way back.',
  },
  {
    icon: UsersRound,
    title: 'Group getaways',
    description:
      'For reunions and team outings, we organize shared transport, room assignments, group meals and a mix of activities with time to unwind.',
  },
];
const camp = packages.find((trip) => trip.id === 'vattavada')!;

export default function About() {
  return (
    <>
      <div className="crew-hero">
        <PageHero {...site.pages.about} />
      </div>
      <section className="section hosts">
        <SectionHeading eyebrow="The people behind Roamwild" title={labels.team} />
        <div className="host-list">
          {team.map((member, i) => (
            <Reveal key={member.name} delay={i * 0.08}>
              <article>
                <p className="eyebrow">{member.role}</p>
                <h3>{member.name}</h3>
                <p className="lead">{member.bio}</p>
              </article>
            </Reveal>
          ))}
        </div>
      </section>
      <div className="services">
        <section className="section" id="services">
          <Reveal className="camp">
            <Photo
              path="assets/hero/camp.webp"
              alt="Tents and an A-frame cabin overlooking the hills at dusk"
            />
            <div>
              <p className="eyebrow">Vattavada · 1 night</p>
              <h3>Hillside camping</h3>
              <Link className="button outline" to="/package/vattavada">
                From {money(camp.price)} per person <ArrowUpRight size={17} />
              </Link>
            </div>
          </Reveal>
          <div>
            <SectionHeading eyebrow="Our services" title="What we organize" />
            {services.map(({ icon: Icon, title, description }) => (
              <article key={title}>
                <Icon size={26} strokeWidth={1.45} aria-hidden="true" />
                <div>
                  <h3>{title}</h3>
                  <p>{description}</p>
                </div>
              </article>
            ))}
          </div>
        </section>
      </div>
      <Locations />
      <GuestStories />
      <section className="section faq">
        <SectionHeading eyebrow={labels.faqEyebrow} title={labels.faq} />
        <div className="faq-list">
          {faq.map((item) => (
            <details key={item.q}>
              <summary>{item.q}</summary>
              <p>{item.a}</p>
            </details>
          ))}
        </div>
      </section>
      <Enquiry />
    </>
  );
}

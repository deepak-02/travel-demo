import { Link } from 'react-router-dom';
import { ArrowRight, Star } from 'lucide-react';
import { Parallax } from '../../motion/Parallax';
import { Photo } from '../ui/Photo';

export interface DestinationRegion {
  name: string;
  region: string;
  rating?: string;
  image: string;
  detail: string;
}

export function DestinationCard({ item, index }: { item: DestinationRegion; index: number; }) {
  return (
    <Parallax className="destination-parallax" depth={11}>
      <Link
        className="destination-card glass-frame"
        to={`/explore?region=${encodeURIComponent(item.region)}`}
        viewTransition
      >
        <div className="card-picture parallax-scroll">
          <div className="parallax-depth">
            <Photo path={item.image} alt={item.name} />
          </div>
        </div>
        <div className="card-shade destination-shade" />
        <div className="card-top-bar">
          <span className="card-tag glass">{item.region}</span>
          <span className="card-rating glass">
            <Star size={12} fill="currentColor" /> {item.rating ?? '4.9'}
          </span>
        </div>
        <div className="destination-bottom parallax-content">
          <div className="destination-text">
            <span className="micro">0{index + 1} / HORIZON</span>
            <h3>{item.name}</h3>
            <p>{item.detail}</p>
          </div>
          <span className="round-arrow glass-circle" aria-hidden="true">
            <ArrowRight size={18} />
          </span>
        </div>
      </Link>
    </Parallax>
  );
}

import { useState } from 'react';
import { PhotoViewer } from './PhotoViewer';
import { Expand } from 'lucide-react';
import { labels, type GalleryPhoto } from '../../app/content';
import { Parallax } from '../../motion/Parallax';
import { Reveal } from '../../motion/Reveal';
import { Photo } from '../../components/ui/Photo';

export function GalleryGrid({ photos }: { photos: GalleryPhoto[] }) {
  const [index, setIndex] = useState<number | null>(null);
  return (
    <>
      <div className="gallery-grid">
        {photos.map((photo, i) => (
          <Reveal key={photo.id} className="gallery-item" delay={(i % 3) * 0.07}>
            <Parallax depth={9}>
              <button
                className="gallery-card glass-frame"
                onClick={() => setIndex(i)}
                aria-label={`${labels.galleryViewer}: ${photo.title}`}
              >
                <div className="gallery-image parallax-scroll">
                  <div className="parallax-depth">
                    <Photo path={photo.image} alt={photo.alt} />
                  </div>
                </div>
                <div className="card-shade gallery-shade" />
                <span className="gallery-pill glass">{photo.caption}</span>
                <div className="gallery-caption glass parallax-content">
                  <div>
                    <span className="eyebrow">{photo.category}</span>
                    <h3>{photo.title}</h3>
                  </div>
                  <span className="glass-circle" aria-hidden="true">
                    <Expand size={16} />
                  </span>
                </div>
              </button>
            </Parallax>
          </Reveal>
        ))}
      </div>
      {index !== null && (
        <PhotoViewer photos={photos} initial={index} onDismiss={() => setIndex(null)} />
      )}
    </>
  );
}

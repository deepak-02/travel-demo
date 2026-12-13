import { useEffect, useRef, useState } from 'react';
import { ArrowLeft, ArrowRight, Expand, X } from 'lucide-react';
import { labels, type GalleryPhoto } from '../../app/content';
import { Parallax } from '../../motion/Parallax';
import { Reveal } from '../../motion/Reveal';
import { Photo } from '../../components/ui/Photo';

export function GalleryGrid({ photos }: { photos: GalleryPhoto[]; }) {
  const [index, setIndex] = useState<number | null>(null);
  const dialog = useRef<HTMLDialogElement>(null);
  const selected = index === null ? undefined : photos[index];
  const step = (delta: number) => setIndex(current => current === null || !photos.length ? null : (current + delta + photos.length) % photos.length);
  useEffect(() => {
    if (index !== null && dialog.current && !dialog.current.open) dialog.current.showModal();
  }, [index]);
  useEffect(() => {
    if (index === null) return;
    const key = (event: KeyboardEvent) => {
      if (event.key === 'ArrowLeft') setIndex(current => current === null ? null : (current - 1 + photos.length) % photos.length);
      if (event.key === 'ArrowRight') setIndex(current => current === null ? null : (current + 1) % photos.length);
    };
    window.addEventListener('keydown', key);
    return () => window.removeEventListener('keydown', key);
  }, [index, photos.length]);
  return <>
    <div className="gallery-grid">{photos.map((photo, i) => <Reveal key={photo.id} className="gallery-item" delay={(i % 3) * .07}>
      <Parallax depth={9}><button className="gallery-card glass-frame" onClick={() => setIndex(i)} aria-label={`${labels.galleryViewer}: ${photo.title}`}>
        <div className="gallery-image parallax-scroll"><div className="parallax-depth"><Photo path={photo.image} alt={photo.alt} /></div></div>
        <div className="card-shade gallery-shade" />
        <span className="gallery-pill glass">{photo.caption}</span>
        <div className="gallery-caption glass parallax-content">
          <div><span className="eyebrow">{photo.category}</span><h3>{photo.title}</h3></div>
          <span className="glass-circle" aria-hidden="true"><Expand size={16} /></span>
        </div>
      </button></Parallax>
    </Reveal>)}</div>
    <dialog className="lightbox" ref={dialog} onClose={() => setIndex(null)} data-lenis-prevent>
      {selected && <><button className="icon-button modal-close" aria-label={labels.closeViewer} onClick={() => dialog.current?.close()}><X /></button>
        <Photo key={selected.id} path={selected.image} alt={selected.alt} eager />
        <div className="lightbox-controls"><button className="icon-button" aria-label={labels.prev} onClick={() => step(-1)}><ArrowLeft /></button>
          <div className="lightbox-meta glass"><h3>{selected.title}</h3><p>{selected.caption} · {(index ?? 0) + 1} / {photos.length}</p></div>
          <button className="icon-button" aria-label={labels.next} onClick={() => step(1)}><ArrowRight /></button></div></>}
    </dialog>
  </>;
}

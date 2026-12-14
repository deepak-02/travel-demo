import { useEffect, useLayoutEffect, useRef, useState, type PointerEvent } from 'react';
import { ArrowLeft, ArrowRight, ZoomIn, ZoomOut, Scan } from 'lucide-react';
import { asset, labels, type GalleryPhoto } from '../../app/content';
import { GlassDialog } from '../../components/ui/GlassDialog';

type Point = { x: number; y: number };
const origin = { x: 0, y: 0, scale: 1 };
const clamp = (value: number, limit: number) => Math.max(-limit, Math.min(limit, value));
const distance = (a: Point, b: Point) => Math.hypot(a.x - b.x, a.y - b.y);
const midpoint = (a: Point, b: Point) => ({ x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 });

export function PhotoViewer({
  photos,
  initial,
  onDismiss,
}: {
  photos: GalleryPhoto[];
  initial: number;
  onDismiss: () => void;
}) {
  const [index, setIndex] = useState(initial);
  const [direction, setDirection] = useState(1);
  const [pose, setPose] = useState(origin);
  const [drag, setDrag] = useState(false);
  const [failed, setFailed] = useState(false);
  const [frame, setFrame] = useState<{ current: GalleryPhoto; previous?: GalleryPhoto }>({
    current: photos[initial],
  });
  const loaded = frame.current;
  const stage = useRef<HTMLDivElement>(null);
  const img = useRef<HTMLImageElement>(null);
  const points = useRef(new Map<number, Point>());
  const start = useRef<Point | null>(null);
  const photo = photos[index];
  const multiple = photos.length > 1;

  // Decode before replacing the last frame so slower connections keep a photo in view.
  useEffect(() => {
    let current = true;
    const next = new Image();
    next.src = asset(photo.image);
    next.decode().then(
      () => {
        if (current)
          setFrame((old) =>
            old.current.id === photo.id ? old : { current: photo, previous: old.current },
          );
      },
      () => {
        if (current) setFailed(true);
      },
    );
    return () => {
      current = false;
    };
  }, [photo]);
  useLayoutEffect(() => {
    const resize = new ResizeObserver(() => setPose(origin));
    resize.observe(stage.current!);
    return () => resize.disconnect();
  }, []);
  function step(delta: number) {
    if (!multiple) return;
    points.current.clear();
    start.current = null;
    setDrag(false);
    setPose(origin);
    setFailed(false);
    setDirection(delta);
    setIndex((i) => (i + delta + photos.length) % photos.length);
  }
  function local(p: { clientX: number; clientY: number }) {
    const rect = stage.current!.getBoundingClientRect();
    return { x: p.clientX - rect.left - rect.width / 2, y: p.clientY - rect.top - rect.height / 2 };
  }
  // Coordinates are relative to the stage centre. Bound the pan to the actual fitted photo.
  function transform(factor: number, from: Point = origin, to: Point = from) {
    const frame = stage.current!,
      image = img.current;
    if (!image?.naturalWidth) return;
    const w = frame.clientWidth,
      h = frame.clientHeight;
    const fit = Math.min(w / image.naturalWidth, h / image.naturalHeight);
    setPose((old) => {
      const scale = Math.min(4, Math.max(1, old.scale * factor));
      const limitX = Math.max(0, (image.naturalWidth * fit * scale - w) / 2);
      const limitY = Math.max(0, (image.naturalHeight * fit * scale - h) / 2);
      return {
        x: clamp(to.x + ((old.x - from.x) * scale) / old.scale, limitX),
        y: clamp(to.y + ((old.y - from.y) * scale) / old.scale, limitY),
        scale,
      };
    });
  }
  function move(e: PointerEvent<HTMLDivElement>) {
    const active = points.current;
    const prev = active.get(e.pointerId);
    if (!prev) return;
    const next = local(e);
    active.set(e.pointerId, next);
    const other = [...active.entries()].find(([id]) => id !== e.pointerId)?.[1];
    if (other)
      transform(
        distance(next, other) / Math.max(1, distance(prev, other)),
        midpoint(prev, other),
        midpoint(next, other),
      );
    else if (pose.scale > 1) transform(1, prev, next);
  }
  function finish(e: PointerEvent<HTMLDivElement>) {
    if (!points.current.delete(e.pointerId)) return;
    if (points.current.size) return;
    setDrag(false);
    const a = start.current,
      b = local(e);
    start.current = null;
    if (
      e.type === 'pointerup' &&
      a &&
      pose.scale === 1 &&
      Math.abs(b.x - a.x) > Math.max(54, 1.5 * Math.abs(b.y - a.y))
    )
      step(b.x < a.x ? 1 : -1);
  }
  const busy = loaded.id !== photo.id && !failed;
  return (
    <GlassDialog
      title={labels.galleryViewer}
      image={loaded.image}
      place={loaded.destinationId}
      viewer
      onDismiss={onDismiss}
      onKeyDown={(e) => {
        if (e.ctrlKey || e.metaKey || e.altKey) return;
        switch (e.key) {
          case 'ArrowLeft':
            step(-1);
            break;
          case 'ArrowRight':
            step(1);
            break;
          case '+':
          case '=':
            transform(1.4);
            break;
          case '-':
            transform(1 / 1.4);
            break;
          case '0':
            setPose(origin);
            break;
          default:
            return;
        }
        e.preventDefault();
      }}
    >
      <div className="viewer-tools">
        <span className="eyebrow">
          {String(index + 1).padStart(2, '0')} / {String(photos.length).padStart(2, '0')}
        </span>
        <div>
          <button
            className="icon-button"
            disabled={pose.scale === 1}
            aria-label="Zoom out"
            onClick={() => transform(1 / 1.4)}
          >
            <ZoomOut size={18} />
          </button>
          <button
            className="button reset-zoom"
            title="Fit to window"
            aria-label="Reset zoom"
            onClick={() => setPose(origin)}
          >
            <Scan size={16} />
            {Math.round(pose.scale * 100)}%
          </button>
          <button
            className="icon-button"
            disabled={pose.scale === 4}
            aria-label="Zoom in"
            onClick={() => transform(1.4)}
          >
            <ZoomIn size={18} />
          </button>
        </div>
      </div>
      <div
        className="viewer-stage"
        ref={stage}
        data-zoom={pose.scale > 1}
        data-drag={drag}
        aria-busy={busy}
        onWheel={(e) => transform(Math.exp(-clamp(e.deltaY, 160) * 0.002), local(e))}
        onDoubleClick={(e) => (pose.scale > 1 ? setPose(origin) : transform(2, local(e)))}
        onPointerDown={(e) => {
          if (e.button !== 0 || points.current.size >= 2) return;
          e.currentTarget.setPointerCapture(e.pointerId);
          points.current.set(e.pointerId, local(e));
          start.current = points.current.size === 1 ? local(e) : null;
          setDrag(true);
        }}
        onPointerMove={move}
        onPointerUp={finish}
        onPointerCancel={finish}
        onLostPointerCapture={finish}
      >
        {frame.previous && !failed && (
          <img
            key={'outgoing' + frame.previous.id}
            className="viewer-previous"
            src={asset(frame.previous.image)}
            alt=""
          />
        )}
        {failed ? (
          <p role="status">{labels.missingPhoto}</p>
        ) : (
          <div
            className={direction > 0 ? 'viewer-frame forward' : 'viewer-frame reverse'}
            key={loaded.id}
          >
            <img
              src={asset(loaded.image)}
              alt={loaded.alt}
              ref={img}
              draggable={false}
              style={{
                transform:
                  'translate3d(' + pose.x + 'px,' + pose.y + 'px,0) scale(' + pose.scale + ')',
              }}
            />
          </div>
        )}
        {busy && (
          <span className="viewer-loading" role="status">
            Loading photo…
          </span>
        )}
      </div>
      <div className="viewer-bottom">
        {multiple && (
          <button className="icon-button" aria-label={labels.prev} onClick={() => step(-1)}>
            <ArrowLeft size={21} />
          </button>
        )}
        <div aria-live="polite" aria-atomic="true" key={photo.id}>
          <h3>{photo.title}</h3>
          <p>
            {photo.caption} · {photo.category}
          </p>
        </div>
        {multiple && (
          <button className="icon-button" aria-label={labels.next} onClick={() => step(1)}>
            <ArrowRight size={21} />
          </button>
        )}
      </div>
    </GlassDialog>
  );
}

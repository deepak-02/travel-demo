import { useLayoutEffect, useRef, useState, type ReactNode, type KeyboardEvent } from 'react';
import { X } from 'lucide-react';
import { asset, labels } from '../../app/content';

function climate(id: string) {
  if (
    ['wayanad', 'alappuzha', 'meghalaya', 'goa', 'lakshadweep', 'andaman', 'rishikesh'].includes(id)
  )
    return 'water';
  if (['kashmir', 'ladakh', 'sikkim', 'spiti-valley', 'manali'].includes(id)) return 'alpine';
  if (
    [
      'suryanelli',
      'kolukkumalai',
      'hampi',
      'jaipur',
      'varanasi',
      'rann-of-kutch',
      'jaisalmer',
    ].includes(id)
  )
    return 'sunset';
  return 'hills';
}

interface Props {
  title: string;
  image: string;
  place: string;
  viewer?: boolean;
  onDismiss: () => void;
  children: ReactNode;
  onKeyDown?: (e: KeyboardEvent<HTMLDialogElement>) => void;
}

export function GlassDialog({
  title,
  image,
  place,
  viewer,
  onDismiss,
  children,
  onKeyDown,
}: Props) {
  const ref = useRef<HTMLDialogElement>(null);
  const [closing, setClosing] = useState(false);
  useLayoutEffect(() => {
    const dialog = ref.current!;
    dialog.showModal();
  }, []);
  const close = () => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) ref.current?.close();
    else setClosing(true);
  };
  return (
    <dialog
      ref={ref}
      aria-label={title}
      data-lenis-prevent
      data-climate={climate(place)}
      className={'glass-dialog ' + (viewer ? 'viewer' : 'modal') + (closing ? ' closing' : '')}
      onCancel={(event) => {
        event.preventDefault();
        close();
      }}
      onClose={onDismiss}
      onAnimationEnd={(event) => {
        if (closing && event.animationName === 'glass-out' && event.target === ref.current)
          ref.current?.close();
      }}
      onKeyDown={onKeyDown}
      onClick={(event) => {
        const el = ref.current!;
        if (event.target !== el) return;
        const { left, top, right, bottom } = el.getBoundingClientRect();
        if (
          event.clientX < left ||
          event.clientX > right ||
          event.clientY < top ||
          event.clientY > bottom
        )
          close();
      }}
    >
      <div className="glass-weather" aria-hidden="true">
        <div
          key={image}
          className="glass-reflection"
          style={{ backgroundImage: 'url("' + asset(image) + '")' }}
        />
        <div className="glass-mist" />
      </div>
      <button
        className="icon-button modal-close"
        aria-label={viewer ? labels.closeViewer : labels.close}
        onClick={close}
      >
        <X size={21} />
      </button>
      {children}
    </dialog>
  );
}

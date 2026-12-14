import { useState } from 'react';
import { ImageOff } from 'lucide-react';
import { asset, credits, labels } from '../../app/content';

interface PhotoProps {
  path: string;
  alt: string;
  className?: string;
  eager?: boolean;
}

export function Photo({ path, alt, className = '', eager = false }: PhotoProps) {
  const [failed, setFailed] = useState(false);
  const credit = credits.find((item) => item.path === path);
  const srcSet =
    path.startsWith('assets/stories/') && !eager
      ? asset(path.replace('.webp', '-660.webp')) + ' 660w, ' + asset(path) + ' 1536w'
      : credit?.responsive?.length && !eager
        ? [
            ...credit.responsive.map(
              (width) => `${asset(path.replace(/\.webp$/, `-${width}.webp`))} ${width}w`,
            ),
            `${asset(path)} ${credit.width}w`,
          ].join(', ')
        : undefined;
  return (
    <div className={`photo ${className}`}>
      {!failed ? (
        <img
          src={asset(path)}
          alt={alt}
          loading={eager ? 'eager' : 'lazy'}
          srcSet={srcSet}
          sizes={srcSet ? '(max-width: 720px) 92vw, (max-width: 1100px) 48vw, 36vw' : undefined}
          fetchPriority={eager ? 'high' : 'auto'}
          decoding="async"
          onError={() => setFailed(true)}
        />
      ) : (
        <div className="photo-unavailable" role="img" aria-label={alt}>
          <ImageOff size={22} />
          <span>{labels.missingPhoto}</span>
        </div>
      )}
    </div>
  );
}

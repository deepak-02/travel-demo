import { createContext, useContext, useState, type ReactNode } from 'react';
import { MessageCircle, Phone, Copy } from 'lucide-react';
import { GlassDialog } from '../../components/ui/GlassDialog';
import { enquiryMessage, labels, site, type TravelPackage } from '../../app/content';

interface BookingRequest {
  mode: 'whatsapp' | 'phone';
  trip?: TravelPackage;
}
const BookingContext = createContext<(request: BookingRequest) => void>(() => {});

export function BookingProvider({ children }: { children: ReactNode }) {
  const [request, setRequest] = useState<BookingRequest | null>(null);
  const [copied, setCopied] = useState(false);
  const open = (next: BookingRequest) => {
    const contact = site.contact;
    const number: string | null = next.mode === 'phone' ? contact.phone : contact.whatsapp;
    if (!site.brand.demo && number) {
      if (next.mode === 'phone') window.location.href = `tel:${number}`;
      else
        window.open(
          `https://wa.me/${number.replace(/\D/g, '')}?text=${encodeURIComponent(enquiryMessage(next.trip))}`,
          '_blank',
          'noopener,noreferrer',
        );
      return;
    }
    setCopied(false);
    setRequest(next);
  };
  return (
    <BookingContext.Provider value={open}>
      {children}
      {request && (
        <GlassDialog
          title={request.mode === 'phone' ? labels.call : labels.enquiryPreview}
          place={request.trip?.id ?? 'munnar'}
          image={request.trip?.gallery[0] ?? 'assets/hero/munnar.webp'}
          onDismiss={() => setRequest(null)}
        >
          <p className="eyebrow">{labels.demoContact}</p>
          <h2>{request.mode === 'phone' ? labels.call : labels.enquiryPreview}</h2>
          <p className="lead">{site.contact.demoNotice}</p>
          {request.mode === 'whatsapp' ? (
            <>
              <p className="message-preview">{enquiryMessage(request.trip)}</p>
              <button
                className="button primary"
                onClick={async () => {
                  try {
                    await navigator.clipboard.writeText(enquiryMessage(request.trip));
                    setCopied(true);
                  } catch {
                    setCopied(false);
                  }
                }}
              >
                <Copy size={16} />
                {copied ? labels.copied : labels.copy}
              </button>
            </>
          ) : (
            <p>
              {site.contact.displayPhone} — {labels.phoneUnavailable}
            </p>
          )}
        </GlassDialog>
      )}
    </BookingContext.Provider>
  );
}

export function BookingButtons({
  trip,
  compact = false,
}: {
  trip?: TravelPackage;
  compact?: boolean;
}) {
  const open = useContext(BookingContext);
  return (
    <div className={`booking-buttons ${compact ? 'compact' : ''}`}>
      <button
        className="button primary"
        aria-label={labels.whatsapp}
        onClick={() => open({ mode: 'whatsapp', trip })}
      >
        <MessageCircle size={17} />
        {labels.whatsapp}
      </button>
      <button
        className="button outline"
        aria-label={labels.call}
        onClick={() => open({ mode: 'phone', trip })}
      >
        <Phone size={17} />
        {labels.call}
      </button>
    </div>
  );
}

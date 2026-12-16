import React, { useEffect, useRef } from 'react';
import {
  parseTallySubmittedMessage,
  TALLY_CONFIRMED_FALLBACK_EMAIL,
  TALLY_EMBED_SRC,
  TALLY_WIDGET_SCRIPT_SRC,
} from '../game/logic';
import { soundEngine } from '../game/audio';

declare global {
  interface Window {
    Tally?: {
      loadEmbeds: () => void;
    };
  }
}

interface TallyEmbedFormProps {
  title: string;
  onSubmitted: (email: string) => void;
}

export const TallyEmbedForm: React.FC<TallyEmbedFormProps> = ({
  title,
  onSubmitted,
}) => {
  const iframeRef = useRef<HTMLIFrameElement>(null);
  const onSubmittedRef = useRef(onSubmitted);
  onSubmittedRef.current = onSubmitted;

  useEffect(() => {
    const loadEmbeds = () => {
      if (typeof window.Tally?.loadEmbeds === 'function') {
        window.Tally.loadEmbeds();
      } else {
        document
          .querySelectorAll<HTMLIFrameElement>('iframe[data-tally-src]:not([src])')
          .forEach((el) => {
            if (el.dataset.tallySrc) {
              el.src = el.dataset.tallySrc;
            }
          });
      }
    };

    if (typeof window.Tally !== 'undefined') {
      loadEmbeds();
    } else if (!document.querySelector(`script[src="${TALLY_WIDGET_SCRIPT_SRC}"]`)) {
      const script = document.createElement('script');
      script.src = TALLY_WIDGET_SCRIPT_SRC;
      script.async = true;
      script.onload = loadEmbeds;
      script.onerror = loadEmbeds;
      document.body.appendChild(script);
    } else {
      loadEmbeds();
    }

    const fallbackTimer = window.setTimeout(() => {
      const frame = iframeRef.current;
      if (frame && !frame.getAttribute('src') && frame.dataset.tallySrc) {
        frame.src = frame.dataset.tallySrc;
      }
    }, 150);

    return () => {
      window.clearTimeout(fallbackTimer);
    };
  }, []);

  useEffect(() => {
    const handleMessage = (event: MessageEvent) => {
      const originAllowed =
        event.origin === window.location.origin ||
        /^https:\/\/([a-z0-9-]+\.)?tally\.so$/i.test(event.origin);
      if (!originAllowed) return;

      const parsed = parseTallySubmittedMessage(event.data);
      if (parsed.submitted) {
        soundEngine.playSolvedFanfare();
        onSubmittedRef.current(parsed.email ?? TALLY_CONFIRMED_FALLBACK_EMAIL);
      }
    };

    window.addEventListener('message', handleMessage);
    return () => window.removeEventListener('message', handleMessage);
  }, []);

  return (
    <div
      data-testid="tally-embed-container"
      className="w-full rounded-xl bg-[#F7F1E4] border-2 border-[#8F6A48]/75 px-2.5 py-1 shadow-inner overflow-hidden"
    >
      {/* Compact clipped viewport trims Tally's empty top spacing & masks the Tally branding icon */}
      <div className="relative w-full h-[106px] overflow-hidden bg-[#F7F1E4]">
        <iframe
          ref={iframeRef}
          data-tally-src={TALLY_EMBED_SRC}
          src={TALLY_EMBED_SRC}
          loading="lazy"
          width="100%"
          height={152}
          frameBorder={0}
          marginHeight={0}
          marginWidth={0}
          scrolling="no"
          title={title}
          className="w-full h-[152px] -mt-[34px] border-0 bg-transparent block"
        />
        <div
          aria-hidden="true"
          data-testid="tally-branding-mask"
          className="pointer-events-auto absolute bottom-0 right-0 w-16 h-[46px] bg-[#F7F1E4]"
        />
      </div>
    </div>
  );
};

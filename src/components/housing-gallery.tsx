'use client';
import { useState } from 'react';
import { siteMediaUrls } from '@/modules/shared/site-url';
import { Home, ChevronLeft, ChevronRight } from 'lucide-react';
export function HousingGallery({ images, title }: { images: string[]; title: string }) {
  const [index, setIndex] = useState(0);
  const media = siteMediaUrls(images);
  return (
    <div className="housing-gallery">
      {media.length ? (
        <img src={media[index]} alt={title + '، صورة ' + (index + 1)} />
      ) : (
        <div className="housing-gallery-empty">
          <Home size={68} />
          <span>لم تُضف صور للسكن بعد</span>
        </div>
      )}
      {media.length > 1 && (
        <div className="housing-gallery-controls">
          <button
            type="button"
            aria-label="الصورة السابقة"
            onClick={() => setIndex((index - 1 + media.length) % media.length)}
          >
            <ChevronRight size={18} />
          </button>
          <span
            className="housing-gallery-dots"
            aria-label={`الصورة ${index + 1} من ${media.length}`}
          >
            {media.map((_, i) => (
              <i key={i} className={i === index ? 'active' : ''} />
            ))}
          </span>
          <button
            type="button"
            aria-label="الصورة التالية"
            onClick={() => setIndex((index + 1) % media.length)}
          >
            <ChevronLeft size={18} />
          </button>
        </div>
      )}
    </div>
  );
}

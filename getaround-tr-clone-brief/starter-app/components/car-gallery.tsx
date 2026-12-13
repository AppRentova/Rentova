"use client";

import { ChevronLeft, ChevronRight } from "lucide-react";
import Image from "next/image";
import { useRef, useState } from "react";

export function CarGallery({ images, alt }: { images: string[]; alt: string }) {
  const stripRef = useRef<HTMLDivElement>(null);
  const [activeIndex, setActiveIndex] = useState(0);

  const scrollTo = (index: number) => {
    const clamped = Math.max(0, Math.min(images.length - 1, index));
    setActiveIndex(clamped);
    const el = stripRef.current;
    if (!el) return;
    const child = el.children[clamped] as HTMLElement | undefined;
    child?.scrollIntoView({ behavior: "smooth", inline: "start", block: "nearest" });
  };

  return (
    <div className="car-gallery">
      <div className="car-gallery-track" ref={stripRef} role="region" aria-label="Vehicle photos">
        {images.map((src, index) => (
          <div className="car-gallery-slide" key={`${src}-${index}`}>
            <Image
              src={src}
              alt={`${alt} photo ${index + 1}`}
              fill
              priority={index === 0}
              sizes="(max-width: 900px) 92vw, 480px"
              quality={78}
            />
          </div>
        ))}
      </div>
      {images.length > 1 && (
        <div className="car-gallery-controls">
          <button
            type="button"
            aria-label="Previous photo"
            onClick={() => scrollTo(activeIndex - 1)}
            disabled={activeIndex === 0}
          >
            <ChevronLeft aria-hidden="true" />
          </button>
          <span>
            {activeIndex + 1} / {images.length}
          </span>
          <button
            type="button"
            aria-label="Next photo"
            onClick={() => scrollTo(activeIndex + 1)}
            disabled={activeIndex === images.length - 1}
          >
            <ChevronRight aria-hidden="true" />
          </button>
        </div>
      )}
    </div>
  );
}

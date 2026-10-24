import Image from 'next/image'

import { photographs } from '@/lib/person'

/**
 * The photographs, in black and white to match the rest of the site. The
 * grayscale is a CSS filter, so the source files keep their colour and the
 * treatment can be lifted in one rule.
 *
 * The sources are 640px square, so the strip is sized to keep them sharp: five
 * across at desktop width is about 230 CSS pixels each, inside what a 2x
 * screen can draw from 640 real pixels. Below 1024px it becomes a swipeable
 * row at the same size rather than a grid that would either upscale them or
 * leave one alone on its own line.
 *
 * All lazy: the strip sits well below the fold on every viewport.
 */
export default function HeroGallery() {
  return (
    <ul className="co-photos scrollbar-hide" aria-label="Photographs">
      {photographs.map((photo) => (
        <li key={photo.src}>
          <figure className="co-photo">
            <Image
              src={photo.src}
              alt={photo.alt}
              width={640}
              height={640}
              sizes="(min-width: 1024px) 232px, 240px"
              loading="lazy"
            />
            <figcaption className="meta">{photo.caption}</figcaption>
          </figure>
        </li>
      ))}
    </ul>
  )
}

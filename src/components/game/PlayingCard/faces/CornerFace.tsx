import { cn } from '@/shared/utils/cn'
import {
  CARD_CORNERS,
  CARD_TONE_TEXT,
  type CardCorner,
  type CardCornerFace,
} from '../playing-card'

const CORNER_POSITION: Record<CardCorner, string> = {
  topLeft: 'left-[7%] top-[5%]',
  topRight: 'right-[7%] top-[5%]',
  bottomLeft: 'bottom-[5%] left-[7%]',
  bottomRight: 'right-[7%] bottom-[5%]',
}

export function CornerFace({ face }: { readonly face: CardCornerFace }) {
  return (
    <>
      {CARD_CORNERS.map((corner) => {
        const mark = face.corners[corner]

        if (mark === undefined) {
          return null
        }

        return (
          <span
            key={corner}
            className={cn(
              'absolute text-[13cqw] leading-none font-semibold tracking-tight',
              CORNER_POSITION[corner],
              CARD_TONE_TEXT[mark.tone ?? face.tone ?? 'ink'],
              mark.flipped === true && 'rotate-180',
            )}
          >
            {mark.label}
          </span>
        )
      })}

      {face.center === undefined ? null : (
        <span
          className={cn(
            'absolute inset-[18%] flex items-center justify-center text-[42cqw] leading-none font-semibold',
            CARD_TONE_TEXT[face.tone ?? 'ink'],
          )}
        >
          {face.center}
        </span>
      )}
    </>
  )
}
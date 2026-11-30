import type { ReactNode } from 'react'
import { cn } from '@/shared/utils/cn'
import {
  CARD_TONE_WASH,
  type CardGemCut,
  type CardGemFace,
} from '../playing-card'

export function GemFace({ face }: { readonly face: CardGemFace }) {
  const tone = face.tone ?? 'blue'

  return (
    <div
      data-gem={face.palette ?? 'sapphire'}
      className={cn('absolute inset-0', CARD_TONE_WASH[tone])}
    >
      {face.score === undefined ? null : (
        <span className="absolute top-[4%] left-[7%] text-[17cqw] leading-none font-black text-white [text-shadow:0_0.2cqw_0.7cqw_color-mix(in_srgb,var(--card-gem-deep)_60%,transparent)]">
          {face.score}
        </span>
      )}
      <div className="absolute inset-0 flex items-center justify-center">
        {face.emblem ?? <GemEmblem cut={face.cut ?? 'brilliant'} />}
      </div>
    </div>
  )
}

/**
 * 四种切工都只使用纯色块拼合：不描边、不做渐变、不模拟体积。
 * 每个图形都关于垂直与水平中轴保持对称。
 */
const CUT_FACETS: Record<CardGemCut, ReactNode> = {
  brilliant: (
    <>
      <polygon
        points="50,4 80,24 94,52 66,96 34,96 6,52 20,24"
        fill="var(--card-gem-mid)"
      />
      <polygon points="50,4 20,24 50,36 80,24" fill="var(--card-gem-light)" />
      <polygon points="20,24 6,52 34,64 50,36" fill="var(--card-gem-mid)" />
      <polygon points="80,24 94,52 66,64 50,36" fill="var(--card-gem-mid)" />
      <polygon points="50,36 34,64 66,64" fill="var(--card-gem-pale)" />
      <polygon points="34,64 66,64 66,96 34,96" fill="var(--card-gem-light)" />
    </>
  ),
  emerald: (
    <>
      <polygon
        points="32,6 68,6 94,32 94,68 68,94 32,94 6,68 6,32"
        fill="var(--card-gem-mid)"
      />
      <polygon
        points="40,22 60,22 78,40 78,60 60,78 40,78 22,60 22,40"
        fill="var(--card-gem-light)"
      />
      <polygon points="50,36 64,50 50,64 36,50" fill="var(--card-gem-pale)" />
    </>
  ),
  round: (
    <>
      <circle cx="50" cy="50" r="46" fill="var(--card-gem-mid)" />
      <circle cx="50" cy="50" r="31" fill="var(--card-gem-light)" />
      <polygon points="50,32 68,50 50,68 32,50" fill="var(--card-gem-pale)" />
    </>
  ),
  marquise: (
    <>
      <polygon points="50,3 81,34 64,86 50,97 36,86 19,34" fill="var(--card-gem-mid)" />
      <polygon points="50,20 68,38 57,76 50,84 43,76 32,38" fill="var(--card-gem-light)" />
      <polygon points="50,36 57,46 50,62 43,46" fill="var(--card-gem-pale)" />
    </>
  ),
}

function GemEmblem({ cut }: { readonly cut: CardGemCut }) {
  return (
    <svg aria-hidden="true" viewBox="0 0 100 100" className="aspect-square w-[56%]">
      {CUT_FACETS[cut]}
    </svg>
  )
}
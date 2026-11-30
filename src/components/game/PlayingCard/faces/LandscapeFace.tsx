import { cn } from '@/shared/utils/cn'
import {
  CARD_TONE_SURFACE,
  type CardLandscapeFace,
  type CardLandscapeScene,
} from '../playing-card'

interface SceneStyle {
  readonly sky: string
  readonly disc: string
  readonly glow: string
  readonly far: string
  readonly mid: string
  readonly near: string
  readonly text: string
}

const SCENE_INDEX: Record<CardLandscapeScene, string> = {
  dawn: '01',
  noon: '02',
  dusk: '03',
  night: '04',
}

const SCENE_STYLE: Record<CardLandscapeScene, SceneStyle> = {
  dawn: {
    sky: 'bg-[linear-gradient(180deg,#f8d5b7_0%,#efb09b_46%,#8fa8bd_100%)]',
    disc: 'bg-[#f9e7c6]',
    glow: 'shadow-[0_0_14cqw_6cqw_rgba(249,231,198,0.5)]',
    far: 'fill-[#94a1ae]',
    mid: 'fill-[#6b7686]',
    near: 'fill-[#49505e]',
    text: 'text-[#fff8ec]',
  },
  noon: {
    sky: 'bg-[linear-gradient(180deg,#f7e8bd_0%,#edcd8b_48%,#cf9a5d_100%)]',
    disc: 'bg-[#fff6d9]',
    glow: 'shadow-[0_0_16cqw_7cqw_rgba(255,246,217,0.55)]',
    far: 'fill-[#d8b178]',
    mid: 'fill-[#b68750]',
    near: 'fill-[#8a5f33]',
    text: 'text-[#fff8e8]',
  },
  dusk: {
    sky: 'bg-[linear-gradient(180deg,#e79279_0%,#9c7c8e_52%,#4c4c66_100%)]',
    disc: 'bg-[#f7cf95]',
    glow: 'shadow-[0_0_14cqw_6cqw_rgba(247,207,149,0.45)]',
    far: 'fill-[#7d718c]',
    mid: 'fill-[#5a5270]',
    near: 'fill-[#35344d]',
    text: 'text-[#fbeee6]',
  },
  night: {
    sky: 'bg-[linear-gradient(180deg,#263a52_0%,#1c2b3e_52%,#101821_100%)]',
    disc: 'bg-[#eef3f8]',
    glow: 'shadow-[0_0_12cqw_5cqw_rgba(226,238,248,0.35)]',
    far: 'fill-[#4a647c]',
    mid: 'fill-[#33495e]',
    near: 'fill-[#1f2f3e]',
    text: 'text-[#e9f1f6]',
  },
}

export function LandscapeFace({ face }: { readonly face: CardLandscapeFace }) {
  const scene = SCENE_STYLE[face.scene ?? 'dawn']
  const tone = face.tone ?? 'primary'

  return (
    <div className={cn('absolute inset-0 overflow-hidden', scene.sky)}>
      <span
        aria-hidden="true"
        className={cn(
          'absolute top-[16%] right-[16%] size-[22%] rounded-full',
          scene.disc,
          scene.glow,
        )}
      />

      <svg
        aria-hidden="true"
        viewBox="0 0 100 60"
        preserveAspectRatio="none"
        className="absolute inset-x-0 bottom-0 h-[52%] w-full"
      >
        <path
          d="M0 60V38L14 24L27 36L42 18L58 34L72 22L88 36L100 28V60Z"
          className={scene.far}
          opacity="0.72"
        />
        <path
          d="M0 60V46L18 32L33 44L50 26L66 42L82 32L100 46V60Z"
          className={scene.mid}
          opacity="0.9"
        />
        <path d="M0 60V52L20 42L38 52L54 38L72 50L86 42L100 54V60Z" className={scene.near} />
      </svg>

      <div
        className={cn(
          'absolute inset-x-[8%] top-[6%] flex items-center justify-between text-[3.4cqw] tracking-[0.3em] uppercase',
          scene.text,
        )}
      >
        <span className="opacity-75">Location</span>
        <span className="opacity-55">No. {SCENE_INDEX[face.scene ?? 'dawn']}</span>
      </div>

      <div className="absolute inset-x-0 bottom-0 flex flex-col gap-[1.2cqw] bg-[linear-gradient(180deg,transparent_0%,rgba(0,0,0,0.5)_100%)] px-[8%] pt-[20%] pb-[6%]">
        <span aria-hidden="true" className={cn('h-[0.9cqw] w-[16%]', CARD_TONE_SURFACE[tone])} />
        <h3 className={cn('mt-[1%] font-serif text-[10cqw] leading-none', scene.text)}>
          {face.title}
        </h3>
        <p className={cn('text-[4.2cqw] leading-snug opacity-75', scene.text)}>
          {face.subtitle ?? ''}
        </p>
      </div>
    </div>
  )
}
import { cn } from '@/shared/utils/cn'
import {
  CARD_TONE_SURFACE,
  type CardTicketFace,
} from '../playing-card'

const BARCODE = [2, 1, 3, 1, 2, 4, 1, 3, 2, 1, 4, 2, 1, 3, 1, 2] as const

export function TicketFace({ face }: { readonly face: CardTicketFace }) {
  const tone = face.tone ?? 'primary'

  return (
    <div className="absolute inset-0 bg-[var(--card-ticket-paper)] text-[var(--card-ticket-ink)]">
      <div
        aria-hidden="true"
        className="absolute inset-0 opacity-[0.045] [background-image:repeating-linear-gradient(0deg,currentColor_0_1px,transparent_1px_6px)]"
      />

      <div className="relative flex size-full flex-col px-[8%] pt-[7%]">
        <div className="flex items-center justify-between text-[4.6cqw] tracking-[0.2em] uppercase opacity-75">
          <span>TABLE RAIL</span>
          <span
            className={cn(
              'px-[2.5%] py-[0.8%] text-[4.2cqw] text-[var(--card-ticket-paper)]',
              CARD_TONE_SURFACE[tone],
            )}
          >
            {face.gate ?? 'GATE —'}
          </span>
        </div>

        <p className="mt-[5%] text-[4.6cqw] tracking-[0.26em] uppercase opacity-55">
          Route
        </p>
        <p className="mt-[1%] text-[16cqw] leading-none font-semibold tracking-tight">
          {face.route}
        </p>

        <div className="mt-[6%] flex gap-[8%] text-[4.2cqw] tracking-[0.14em] uppercase">
          <div className="flex flex-col gap-[1.5cqw]">
            <span className="opacity-45">Date</span>
            <strong className="text-[5.5cqw] font-semibold">{face.date ?? '—'}</strong>
          </div>
          <div className="flex flex-col gap-[1.5cqw]">
            <span className="opacity-45">Seat</span>
            <strong className="text-[5.5cqw] font-semibold">{face.seat ?? '—'}</strong>
          </div>
        </div>
      </div>

      <div
        aria-hidden="true"
        className="absolute inset-x-0 top-[64%] border-t border-dashed border-current opacity-40"
      />
      <div
        aria-hidden="true"
        className="absolute top-[64%] -left-[3.4%] size-[6.8%] -translate-y-1/2 rounded-full bg-[var(--card-face)]"
      />
      <div
        aria-hidden="true"
        className="absolute top-[64%] -right-[3.4%] size-[6.8%] -translate-y-1/2 rounded-full bg-[var(--card-face)]"
      />

      <div className="absolute inset-x-0 bottom-0 top-[64%] flex flex-col px-[8%] pt-[5%] pb-[5%]">
        <div className="flex items-end justify-between gap-[5%]">
          <div>
            <p className="text-[4.2cqw] tracking-[0.24em] uppercase opacity-50">PNR</p>
            <p className="mt-[1%] font-mono text-[12.5cqw] leading-none font-bold tracking-[0.06em]">
              {face.code}
            </p>
          </div>
          <svg
            aria-hidden="true"
            viewBox="0 0 60 20"
            preserveAspectRatio="none"
            className="h-[18%] w-[38%]"
          >
            {BARCODE.map((width, index) => (
              <rect
                key={`${width}-${index}`}
                x={index * 3.6}
                y="0"
                width={width * 0.7}
                height="20"
                fill="currentColor"
              />
            ))}
          </svg>
        </div>
        <p className="mt-auto text-center text-[5.2cqw] tracking-[0.28em] uppercase opacity-65">
          {face.title}
        </p>
      </div>
    </div>
  )
}
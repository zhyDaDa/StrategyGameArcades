import { motion } from 'motion/react'
import type { ReactNode } from 'react'
import { motionTokens } from '@/presentation/motion/tokens'
import { cn } from '@/shared/utils/cn'

/** 每个导航项固定高度，指示器才能用简单位移精确对齐。 */
const VERTICAL_NAV_ROW_HEIGHT = 72

export interface VerticalNavItem {
  readonly id: string
  readonly label: string
  readonly hint?: string
  readonly icon: ReactNode
  /** 激活时文字与折角的颜色；默认使用主强调色。 */
  readonly activeTextClass?: string
  /** 激活时右侧竖线的颜色；默认使用主强调色。 */
  readonly activeLineClass?: string
  /** 未激活时悬停的文字颜色。 */
  readonly hoverTextClass?: string
}

export interface VerticalNavProps {
  readonly items: readonly VerticalNavItem[]
  readonly activeId: string
  readonly onChange: (id: string) => void
  readonly ariaLabel: string
}

/**
 * 左侧纵向导航，用于席位配置与站内设置等二级页面。
 *
 * 选中态只做两件事：文字染上该项强调色、整行轻微放大（transform，不撑开文档流）。
 * 右侧竖线与折角共同构成指示器：竖线随选中项变色并加粗；折角是用背景色
 * 盖掉竖线中段、只留下上下两条粗边形成的向左弯折，沿竖线在各项之间平滑切换。
 */
export function VerticalNav({ items, activeId, onChange, ariaLabel }: VerticalNavProps) {
  const activeIndex = Math.max(
    0,
    items.findIndex((item) => item.id === activeId),
  )
  const activeItem = items[activeIndex]
  const activeTextClass = activeItem?.activeTextClass ?? 'text-primary'
  const activeLineClass = activeItem?.activeLineClass ?? 'bg-primary'

  return (
    <nav aria-label={ariaLabel} className="relative py-6">
      <ul className="flex flex-col">
        {items.map((item) => {
          const active = item.id === activeId

          return (
            <li key={item.id}>
              <button
                type="button"
                aria-pressed={active}
                onClick={() => onChange(item.id)}
                className={cn(
                  'group/item flex h-18 w-full origin-left items-center gap-3 rounded-xl px-4 text-left',
                  'outline-none transition-transform duration-200 ease-out',
                  active && 'scale-[1.03]',
                )}
              >
                <span
                  className={cn(
                    'flex size-9 shrink-0 items-center justify-center rounded-lg border border-border transition-colors duration-200',
                    active ? activeTextClass : 'text-muted-foreground',
                  )}
                >
                  {item.icon}
                </span>

                <span className="flex min-w-0 flex-col">
                  <span
                    className={cn(
                      'text-sm font-medium transition-transform duration-200 ease-out',
                      'group-hover/item:scale-[1.05]',
                      active
                        ? activeTextClass
                        : cn('text-foreground', item.hoverTextClass),
                    )}
                  >
                    {item.label}
                  </span>
                  {item.hint !== undefined ? (
                    <span className="text-xs text-muted-foreground">{item.hint}</span>
                  ) : null}
                </span>
              </button>
            </li>
          )
        })}
      </ul>

      {/* 竖线：随选中项变色并加粗 */}
      <div
        aria-hidden="true"
        className={cn(
          'pointer-events-none absolute inset-y-6 right-0 z-0 w-[3px] rounded-full transition-colors duration-500 ease-in-out',
          activeLineClass,
        )}
      />

      {/* 折角：背景色遮掉竖线中段，上下两条粗边形成向左的弯折 */}
      <motion.div
        aria-hidden="true"
        initial={false}
        animate={{ y: activeIndex * VERTICAL_NAV_ROW_HEIGHT }}
        transition={motionTokens.transition.travel}
        className="pointer-events-none absolute right-0 top-6 z-10 h-18 w-0"
      >
        <svg
          width="14"
          height="20"
          viewBox="0 0 14 20"
          className={cn(
            'absolute right-0 top-1/2 -translate-y-1/2 transition-colors duration-500 ease-in-out',
            activeTextClass,
          )}
          fill="none"
        >
          <rect x="10" y="3" width="5" height="14" fill="var(--background)" />
          <path
            d="M 12 3 L 2 10 L 12 17"
            stroke="currentColor"
            strokeWidth="3"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      </motion.div>
    </nav>
  )
}
import { useCallback, useState } from 'react'
import {
  CardDragArea,
  PlayingCard,
  PlayingCardSlot,
  type CardBackLevel,
  type CardDropEvent,
  type CardFace,
} from '@/components/game/PlayingCard'
import { Button } from '@/components/ui/button'
import { CardShowcaseRow } from './card-lab/CardShowcaseRow'
import { CARD_SHOWCASE } from './card-lab/card-lab-showcase'
import {
  DEAL_HAND,
  GEM_SAPPHIRE,
  HEART_SAMPLE,
  POKER_SAMPLE,
  UNO_BLUE_5,
  UNO_RED_7,
} from './card-lab/card-lab-faces'

const SLOT_IDS = ['battle', 'discard'] as const

type LabSlotId = (typeof SLOT_IDS)[number]

interface LabCard {
  readonly id: string
  readonly face: CardFace
  readonly backLevel?: CardBackLevel
}

const LAB_CARDS: readonly LabCard[] = [
  { id: 'poker-spade', face: POKER_SAMPLE },
  { id: 'poker-heart', face: HEART_SAMPLE },
  { id: 'uno-red-7', face: UNO_RED_7 },
  { id: 'uno-blue-5', face: UNO_BLUE_5 },
  { id: 'gem-sapphire', face: GEM_SAPPHIRE, backLevel: 3 },
]

const HAND_CARDS: readonly LabCard[] = LAB_CARDS.filter((card) =>
  ['poker-spade', 'uno-red-7', 'gem-sapphire'].includes(card.id),
)

const SLOT_META: Record<
  LabSlotId,
  { readonly label: string; readonly accepts: (cardId: string) => boolean }
> = {
  battle: {
    label: '出战区 · 不接受宝石牌',
    accepts: (cardId) => cardId !== 'gem-sapphire',
  },
  discard: {
    label: '弃牌区 · 接受任意牌',
    accepts: () => true,
  },
}

const FAN_CLASS = [
  '-translate-y-1 -rotate-6',
  '-rotate-3',
  '-translate-y-3',
  'rotate-3',
  '-translate-y-1 rotate-6',
] as const

const BACK_SHOWCASE = [
  { id: 'back-plain', level: 0, label: '普通牌背 · 无等级环' },
  { id: 'back-level-1', level: 1, label: '一级发展卡 · 一环' },
  { id: 'back-level-2', level: 2, label: '二级发展卡 · 二环' },
  { id: 'back-level-3', level: 3, label: '三级发展卡 · 三环' },
] as const satisfies readonly { id: string; level: CardBackLevel; label: string }[]

const VEIL_SHOWCASE = [
  { id: 'veil-available', face: UNO_RED_7, veil: 0, label: '可用 · 无蒙版' },
  { id: 'veil-soft', face: POKER_SAMPLE, veil: 0.25, label: '提示 · 0.25' },
  { id: 'veil-spent', face: GEM_SAPPHIRE, veil: 0.5, label: '不可用 · 0.50' },
  { id: 'veil-locked', face: UNO_BLUE_5, veil: 0.75, label: '锁定 · 0.75' },
] as const

function isLabSlotId(value: string): value is LabSlotId {
  return (SLOT_IDS as readonly string[]).includes(value)
}

function findCard(cardId: string | null): LabCard | null {
  if (cardId === null) {
    return null
  }

  return HAND_CARDS.find((card) => card.id === cardId) ?? null
}

export function CardLabPage() {
  const [faceUp, setFaceUp] = useState(true)
  const [selectedId, setSelectedId] = useState<string | null>('uno-red-7')
  const [placement, setPlacement] = useState<Record<LabSlotId, string | null>>({
    battle: null,
    discard: null,
  })
  const [lastDrop, setLastDrop] = useState<string | null>(null)
  const [dealKey, setDealKey] = useState(0)

  const handleSelect = (cardId: string, next: boolean) => {
    setSelectedId(next ? cardId : null)
  }

  const handleDrop = useCallback(({ cardId, slotId }: CardDropEvent) => {
    if (!isLabSlotId(slotId)) {
      return
    }

    setPlacement((current) => {
      const next: Record<LabSlotId, string | null> = {
        battle: current.battle,
        discard: current.discard,
      }

      for (const id of SLOT_IDS) {
        if (next[id] === cardId) {
          next[id] = null
        }
      }

      next[slotId] = cardId
      return next
    })
    setLastDrop(`${findCard(cardId)?.face.title ?? cardId} → ${SLOT_META[slotId].label}`)
  }, [])

  const resetPlacement = () => {
    setPlacement({ battle: null, discard: null })
    setLastDrop(null)
  }

  const placedIds = new Set(
    SLOT_IDS.map((slotId) => placement[slotId]).filter(
      (cardId): cardId is string => cardId !== null,
    ),
  )
  const handCards = HAND_CARDS.filter((card) => !placedIds.has(card.id))
  const hasPlacement = SLOT_IDS.some((slotId) => placement[slotId] !== null)

  return (
    <main className="mx-auto flex w-full max-w-5xl flex-1 flex-col gap-12 px-6 py-12">
      <header className="flex flex-col gap-3 border-b pb-8">
        <p className="text-xs font-medium tracking-[0.2em] text-muted-foreground">
          CARD LAB / 卡牌实验室
        </p>
        <h1 className="text-3xl font-semibold tracking-tight">通用卡牌组件</h1>
        <p className="max-w-2xl text-sm leading-relaxed text-muted-foreground">
          牌面、牌背、翻面、选中抬起、悬停 / 长按放大、发牌入场与拖放槽位。
          配色来自全站主色、玩家四色与牌面材质色，动效曲线来自公共 Motion token。
        </p>
      </header>

      <section className="flex flex-col gap-5">
        <SectionHeader
          eyebrow="PATTERNS / 牌面范式"
          title="十二种互不相同的牌面"
          description="第一行是产品标志牌，复用方格大战的红 / 蓝 / 绿 / 黄与圆 / 叉 / 三角 / 菱形。其余每行一种范式：扑克靠角标，UNO 靠色块，宝石靠扁平几何切面，塔罗靠拱窗，票据靠票根，蓝图靠制图线稿。"
        />
        <div className="flex flex-col rounded-xl border bg-card px-6 py-4 sm:px-8">
          {CARD_SHOWCASE.map((row) => (
            <CardShowcaseRow key={row.id} row={row} />
          ))}
        </div>
        <p className="text-xs text-muted-foreground">
          悬停任意一张牌可放大查看细节；所有牌面共用同一套翻面、选中与拖放交互。
        </p>
      </section>

      <section className="flex flex-col gap-5">
        <SectionHeader
          eyebrow="BACK / 牌背"
          title="四个经典花色与等级同心环"
          description="四个花色正摆在牌背中央；成长牌在花色外叠加一圈到三圈同心圆表示等级，普通牌不带圆环。"
        />
        <div className="flex flex-wrap items-start justify-center gap-8 rounded-xl border bg-card p-8">
          {BACK_SHOWCASE.map((item) => (
            <div key={item.id} className="flex flex-col items-center gap-3">
              <PlayingCard
                id={item.id}
                face={GEM_SAPPHIRE}
                backLevel={item.level}
                size="lg"
                faceUp={false}
              />
              <span className="text-xs text-muted-foreground">{item.label}</span>
            </div>
          ))}
        </div>
      </section>

      <section className="flex flex-col gap-5">
        <SectionHeader
          eyebrow="DRAG / 拖放"
          title="把手牌拖进槽位"
          description="拖动时牌会抬起并轻微倾斜；槽位只对接受的牌亮起实线边框与暖色底。宝石牌不能进入出战区。"
        />
        <CardDragArea onDrop={handleDrop} className="flex flex-col gap-8 rounded-xl border bg-card p-8">
          <div className="flex min-h-44 flex-wrap items-end justify-center gap-6">
            {handCards.length === 0 ? (
              <p className="self-center text-sm text-muted-foreground">手牌已全部放入槽位。</p>
            ) : (
              handCards.map((card) => (
                <PlayingCard
                  key={card.id}
                  id={card.id}
                  layoutId={card.id}
                  face={card.face}
                  backLevel={card.backLevel}
                  size="md"
                  faceUp={faceUp}
                  onFlip={setFaceUp}
                  flippable
                  inspectable
                  draggable
                  selected={selectedId === card.id}
                  onSelect={(next) => handleSelect(card.id, next)}
                />
              ))
            )}
          </div>

          <div className="flex flex-wrap items-center justify-center gap-6">
            {SLOT_IDS.map((slotId) => {
              const placedCard = findCard(placement[slotId])

              return (
                <PlayingCardSlot
                  key={slotId}
                  id={slotId}
                  label={SLOT_META[slotId].label}
                  accepts={SLOT_META[slotId].accepts}
                  className="h-48 w-36"
                >
                  {placedCard === null ? null : (
                    <PlayingCard
                      id={placedCard.id}
                      layoutId={placedCard.id}
                      face={placedCard.face}
                      backLevel={placedCard.backLevel}
                      size="md"
                      faceUp={faceUp}
                      onFlip={setFaceUp}
                      flippable
                      inspectable
                      selected={selectedId === placedCard.id}
                      onSelect={(next) => handleSelect(placedCard.id, next)}
                    />
                  )}
                </PlayingCardSlot>
              )
            })}
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 border-t pt-5">
            <p className="text-xs text-muted-foreground">
              {lastDrop ?? '尚未落牌。把一张手牌拖到槽位试试。'}
            </p>
            <div className="flex gap-2">
              <Button variant="outline" onClick={() => setFaceUp((value) => !value)}>
                {faceUp ? '全部翻到牌背' : '全部翻到牌面'}
              </Button>
              <Button variant="ghost" onClick={resetPlacement} disabled={!hasPlacement}>
                收回全部卡牌
              </Button>
            </div>
          </div>
        </CardDragArea>
      </section>

      <section className="flex flex-col gap-5">
        <SectionHeader
          eyebrow="DEAL / 发牌"
          title="从牌堆滑入手中"
          description="发牌使用先快后慢、末段急停的曲线，并按张数逐张错开；每张牌从同一牌堆位置弹出。"
        />
        <div className="flex flex-col gap-6 rounded-xl border bg-card p-8">
          <div className="flex min-h-48 items-end justify-center">
            <div className="flex -space-x-6">
              {DEAL_HAND.map((face, index) => (
                <div
                  key={`${dealKey}-${index}`}
                  className={`relative transition-transform hover:z-20 ${FAN_CLASS[index]}`}
                >
                  <PlayingCard
                    id={`deal-${dealKey}-${index}`}
                    face={face}
                    size="md"
                    defaultFaceUp
                    dealFrom={{ x: 180, y: 140, rotate: 8 }}
                    dealDelay={index * 0.06}
                    inspectable
                  />
                </div>
              ))}
            </div>
          </div>
          <div className="flex justify-center">
            <Button variant="outline" onClick={() => setDealKey((key) => key + 1)}>
              重新发牌
            </Button>
          </div>
        </div>
      </section>

      <section className="flex flex-col gap-5">
        <SectionHeader
          eyebrow="VEIL / 蒙版"
          title="用灰色蒙版表达可用状态"
          description="不可用时在牌面上压一层灰色蒙版，不透明度可以连续调节。牌本身保持完整轮廓，重叠时不会像整张降透明度那样透出底下的牌。"
        />
        <div className="flex flex-wrap items-start justify-center gap-8 rounded-xl border bg-card p-8">
          {VEIL_SHOWCASE.map((item) => (
            <div key={item.id} className="flex flex-col items-center gap-3">
              <PlayingCard
                id={item.id}
                face={item.face}
                size="lg"
                faceUp
                inspectable
                veil={item.veil}
              />
              <span className="text-xs text-muted-foreground">{item.label}</span>
            </div>
          ))}
        </div>
      </section>
    </main>
  )
}

interface SectionHeaderProps {
  readonly eyebrow: string
  readonly title: string
  readonly description: string
}

function SectionHeader({ eyebrow, title, description }: SectionHeaderProps) {
  return (
    <header className="flex flex-col gap-1">
      <p className="text-xs font-medium tracking-[0.2em] text-muted-foreground">{eyebrow}</p>
      <h2 className="text-xl font-semibold tracking-tight">{title}</h2>
      <p className="max-w-2xl text-sm leading-relaxed text-muted-foreground">{description}</p>
    </header>
  )
}
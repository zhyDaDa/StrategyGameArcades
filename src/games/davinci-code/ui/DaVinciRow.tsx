import { Fragment, useCallback, useRef, type CSSProperties, type RefObject } from "react";
import { motion } from "motion/react";
import type { CardDragEvent } from "@/components/game/PlayingCard";
import { motionTokens } from "@/presentation/motion/tokens";
import { cn } from "@/shared/utils/cn";
import type { DaVinciObservedTile } from "../domain/types";
import { DAVINCI_TILE_GAP, resolveDaVinciRowStep } from "./davinci-row-layout";
import { DaVinciTile, type DaVinciSpotlightTone } from "./DaVinciTile";
import type { DaVinciViewRow } from "./davinci-view-model";
import { useDaVinciRowMetrics } from "./useDaVinciRowMetrics";

/** 一次落牌后，卡片从释放位置飞回槽位的起点偏移（页面坐标）。 */
export interface DaVinciDropSettle {
  readonly token: number;
  readonly dx: number;
  readonly dy: number;
}

export interface DaVinciRowProps {
  readonly row: DaVinciViewRow;
  readonly guessable: boolean;
  readonly selectedTileId: string | null;
  readonly onSelectTile?: (tileId: string | null) => void;
  readonly draggableJokerIds?: ReadonlySet<string>;
  /** 正在被拖出的牌；它的占位会立即收缩，牌行只保留三张牌的样子。 */
  readonly draggingTileId?: string | null;
  /** 猜牌阶段提示对方暗牌可以点选：未选中的暗牌轻轻脉冲。 */
  readonly pulseSelectable?: boolean;
  /** 上一次猜牌涉及的牌：描边标出被猜目标或猜错的代价牌。 */
  readonly spotlightTileId?: string | null;
  readonly spotlightTone?: DaVinciSpotlightTone | null;
  /** 拖拽中的插入预览缝隙；null 表示不展开。 */
  readonly hoverIndex: number | null;
  /** 已落定的牌：从释放位置飞回槽位的起点偏移，按牌 ID 记住上一次落点。 */
  readonly dropSettles?: Readonly<Record<string, DaVinciDropSettle>>;
  /** 落定动画结束：让外层移除这条记录，槽位恢复正常 key 与共享布局。 */
  readonly onDropSettleComplete?: (tileId: string) => void;
  readonly onDragStart?: (event: CardDragEvent) => void;
  readonly onDragMove?: (event: CardDragEvent) => void;
  readonly onDragRelease?: (event: CardDragEvent) => void;
  readonly containerRef?: RefObject<HTMLDivElement | null>;
}

/**
 * 一排牌。不预置虚线加号槽位：拖拽时由外层根据指针算出插入缝隙，
 * 只在该缝隙处把左右两张牌撑开，给出“可以放这里”的即时预览。
 */
export function DaVinciRow({
  row,
  guessable,
  selectedTileId,
  onSelectTile,
  draggableJokerIds,
  draggingTileId = null,
  pulseSelectable = false,
  spotlightTileId = null,
  spotlightTone = null,
  hoverIndex,
  dropSettles,
  onDropSettleComplete,
  onDragStart,
  onDragMove,
  onDragRelease,
  containerRef,
}: DaVinciRowProps) {
  const jokers = draggableJokerIds ?? EMPTY_SET;

  const localRef = useRef<HTMLDivElement | null>(null);
  const assignRef = useCallback(
    (node: HTMLDivElement | null) => {
      localRef.current = node;
      if (containerRef !== undefined) {
        containerRef.current = node;
      }
    },
    [containerRef],
  );

  const { availableWidth, cardWidth } = useDaVinciRowMetrics(localRef);

  /*
   * 占位数量决定步进：普通状态下就是牌数；拖拽插入预览时多出一个空槽，
   * 正被拖出的牌占位收缩为 0，要从占位里减掉。空槽一开，整排便按「牌数 + 1」
   * 重新收紧，预览位置与落定后的最终排布一致，牌永远不会越出牌框。
   */
  const previewOpen = row.tiles.length > 0 && hoverIndex !== null;
  const collapsed = row.tiles.length > 0 && draggingTileId !== null;
  const slotCount = Math.max(
    1,
    row.tiles.length + (previewOpen ? 1 : 0) - (collapsed ? 1 : 0),
  );
  const step =
    availableWidth === null
      ? cardWidth + DAVINCI_TILE_GAP
      : resolveDaVinciRowStep(availableWidth, slotCount, cardWidth);
  /** 最后一张牌的槽位只让出一段 step，剩余牌宽靠这截尾衬补回，保证整排恰好填满。 */
  const tail = Math.max(0, cardWidth - step);

  const rowStyle = {
    "--row-step": `${step}px`,
    "--row-tail": `${tail}px`,
  } as CSSProperties;

  return (
    /*
     * 不套滚动容器：拖拽和落牌的卡片要能越出这一排，overflow-x 会让竖向移动
     * 也被裁掉。牌数超过宽度时不换行、不滚动，而是按可用宽度压缩 --row-step，
     * 相邻牌左缘的距离可以小于牌宽（负缝隙=重叠），整排始终落在牌框内。
     */
    <div
      ref={assignRef}
      style={rowStyle}
      className="flex items-center justify-center px-3"
    >
      {row.tiles.length === 0 ? (
        <p className="px-2 py-6 text-center text-xs text-muted-foreground">
          这一排还没有牌。
        </p>
      ) : (
        <>
          {row.tiles.map((tile, index) => {
            const dragging = tile.id === draggingTileId;
            const settle = dropSettles?.[tile.id];

            return (
              <Fragment key={tile.id}>
                <GapSpacer active={hoverIndex === index} />
                {/*
                 * 槽位宽度是动态步进；卡片本身保持完整牌宽，重叠时向右侧压住下一张，
                 * 保证每张牌最左侧的角标仍然读得到。
                 * 被拖出的牌占位收缩为 0，卡片本身转为 absolute 钉在原槽位左缘，
                 * 拖拽 transform 不受收缩影响。
                 *
                 * 落定后槽位以 token 为 key 重挂：卡片重新获得零位移的真实位置，
                 * 再由这一层从「释放位置与槽位的差」弹回 0，动画只走这一小段直线。
                 */}
                <motion.div
                  key={settle === undefined ? "slot" : `settle-${settle.token}`}
                  initial={settle === undefined ? false : { x: settle.dx, y: settle.dy }}
                  animate={{ x: 0, y: 0 }}
                  transition={motionTokens.spring.lift}
                  onAnimationComplete={
                    settle === undefined ? undefined : () => onDropSettleComplete?.(tile.id)
                  }
                  className={cn(
                    "relative h-25.25 shrink-0 transition-[width] duration-150 ease-out",
                    dragging ? "w-0" : "w-[var(--row-step)]",
                  )}
                >
                  <Tile
                    tile={tile}
                    selectable={guessable && tile.hidden}
                    selected={selectedTileId === tile.id}
                    onSelect={onSelectTile}
                    draggable={jokers.has(tile.id)}
                    dragSnapToOrigin={hoverIndex === null}
                    layoutId={settle === undefined ? tile.id : null}
                    onDragStart={onDragStart}
                    onDragMove={onDragMove}
                    onDragRelease={onDragRelease}
                    pulse={
                      pulseSelectable &&
                      guessable &&
                      tile.hidden &&
                      selectedTileId !== tile.id
                    }
                    spotlight={tile.id === spotlightTileId ? spotlightTone : null}
                    className={cn(
                      guessable && tile.hidden && "cursor-pointer",
                      dragging && "absolute top-0 left-0",
                    )}
                  />
                </motion.div>
              </Fragment>
            );
          })}
          <GapSpacer active={hoverIndex === row.tiles.length} />
          <span
            aria-hidden="true"
            className="h-25.25 w-[var(--row-tail)] shrink-0"
          />
        </>
      )}
    </div>
  );
}

const EMPTY_SET: ReadonlySet<string> = new Set();

/** 插入预览：静止宽度为 0，悬停到该缝隙时撑开到一个步进宽。 */
function GapSpacer({ active }: { readonly active: boolean }) {
  return (
    <span
      aria-hidden="true"
      className={cn(
        "h-25.25 shrink-0 overflow-hidden rounded-lg transition-[width,background-color] duration-150 ease-out",
        active
          ? "w-[var(--row-step)] bg-[color-mix(in_srgb,var(--color-primary)_10%,transparent)]"
          : "w-0 bg-transparent",
      )}
    />
  );
}

interface TileProps {
  readonly tile: DaVinciObservedTile;
  readonly selectable: boolean;
  readonly selected: boolean;
  readonly onSelect?: (tileId: string | null) => void;
  readonly draggable: boolean;
  readonly dragSnapToOrigin?: boolean;
  /** null 表示这次渲染禁用共享布局动画（落定重挂时避免旧的拖拽位置插进来）。 */
  readonly layoutId?: string | null;
  readonly onDragStart?: (event: CardDragEvent) => void;
  readonly onDragMove?: (event: CardDragEvent) => void;
  readonly onDragRelease?: (event: CardDragEvent) => void;
  readonly pulse: boolean;
  readonly spotlight: DaVinciSpotlightTone | null;
  readonly className?: string;
}

function Tile({
  tile,
  selectable,
  selected,
  onSelect,
  draggable,
  dragSnapToOrigin,
  layoutId,
  onDragStart,
  onDragMove,
  onDragRelease,
  pulse,
  spotlight,
  className,
}: TileProps) {
  return (
    <DaVinciTile
      tile={tile}
      selected={selected}
      onSelect={
        selectable && onSelect !== undefined
          ? (next) => onSelect(next ? tile.id : null)
          : undefined
      }
      draggable={draggable}
      dragSnapToOrigin={dragSnapToOrigin}
      onDragStart={onDragStart}
      onDragMove={onDragMove}
      onDragRelease={onDragRelease}
      layoutId={layoutId ?? undefined}
      burned={tile.revealed}
      pulse={pulse}
      spotlight={spotlight}
      className={className}
    />
  );
}

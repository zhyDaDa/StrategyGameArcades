import { useId, useState, type ReactNode } from "react";
import {
  Card,
  CardAction,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { cn } from "@/shared/utils/cn";

/** 缩略图衬底：棋类用连续网格，卡牌类用断开十字。 */
export const GAME_CARD_SURFACES = ["grid", "cross"] as const;

export type GameCardSurface = (typeof GAME_CARD_SURFACES)[number];

export interface GameCardThumbnailState {
  readonly hovered: boolean;
}

/** 首页卡片：只负责排版与悬停状态，缩略图由 games/<id>/ui 提供。 */
export interface GameCardProps {
  readonly name: string;
  readonly description: string;
  /** 标题行末尾的类型标签，例如 BOARD / CARD。 */
  readonly tag?: string;
  readonly surface?: GameCardSurface;
  readonly thumbnail: (state: GameCardThumbnailState) => ReactNode;
}

export function GameCard({
  name,
  description,
  tag,
  surface = "grid",
  thumbnail,
}: GameCardProps) {
  const [hovered, setHovered] = useState(false);
  const patternId = useId().replace(/[^a-zA-Z0-9_-]/g, "");

  return (
    <Card
      className="gap-0 py-0"
      onPointerEnter={() => setHovered(true)}
      onPointerLeave={() => setHovered(false)}
    >
      <div className="relative flex aspect-4/3 w-full items-center justify-center overflow-hidden border-b bg-muted">
        <Backdrop surface={surface} patternId={patternId} />
        <div className="relative z-10 flex size-full items-center justify-center">
          {thumbnail({ hovered })}
        </div>
      </div>
      <CardHeader className="py-4">
        <CardTitle>{name}</CardTitle>
        {tag === undefined ? null : (
          <CardAction>
            <span className="rounded-full border border-border px-2 py-0.5 font-mono text-[10px] tracking-[0.16em] text-muted-foreground">
              {tag}
            </span>
          </CardAction>
        )}
        <CardDescription>{description}</CardDescription>
      </CardHeader>
    </Card>
  );
}

interface BackdropProps {
  readonly surface: GameCardSurface;
  readonly patternId: string;
}

function Backdrop({ surface, patternId }: BackdropProps) {
  if (surface === "cross") {
    return <CrossGridPattern id={patternId} />;
  }

  return (
    <div
      aria-hidden="true"
      className={cn(
        "pointer-events-none absolute inset-0",
        "[background-image:linear-gradient(to_right,color-mix(in_srgb,var(--border-color)_40%,transparent)_1px,transparent_1px),linear-gradient(to_bottom,color-mix(in_srgb,var(--border-color)_40%,transparent)_1px,transparent_1px)]",
        "[background-size:22px_22px]",
      )}
    />
  );
}

/**
 * 卡牌类衬底：在网格交点画一枚「中间断开」的十字。
 * 四段短线围出空心焦点，远看是虚线网格，近看是一排排小十字。
 */
function CrossGridPattern({ id }: { readonly id: string }) {
  return (
    <svg
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 size-full text-[var(--border-color)]"
    >
      <defs>
        <pattern id={id} width="22" height="22" patternUnits="userSpaceOnUse">
          <g
            stroke="currentColor"
            strokeWidth="1"
            strokeLinecap="round"
            opacity="0.42"
          >
            <line x1="4" y1="11" x2="8.6" y2="11" />
            <line x1="13.4" y1="11" x2="18" y2="11" />
            <line x1="11" y1="4" x2="11" y2="8.6" />
            <line x1="11" y1="13.4" x2="11" y2="18" />
          </g>
        </pattern>
      </defs>
      <rect width="100%" height="100%" fill={`url(#${id})`} />
    </svg>
  );
}
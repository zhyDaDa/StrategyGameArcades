import type { CardFace, CardTone } from '@/components/game/PlayingCard'

export interface CardShowcaseItem {
  readonly id: string
  readonly face: CardFace
  readonly caption: string
}

export interface CardShowcaseRow {
  readonly id: string
  readonly index: string
  readonly name: string
  readonly description: string
  readonly items: readonly CardShowcaseItem[]
}

function suitFace(rank: string, suit: string, tone: CardTone): CardFace {
  return {
    layout: 'corner',
    corners: {
      topLeft: { label: rank, tone },
      bottomRight: { label: rank, tone, flipped: true },
    },
    center: suit,
    title: `${suit} ${rank}`,
    tone,
  }
}

export const CARD_SHOWCASE: readonly CardShowcaseRow[] = [
  {
    id: 'pattern-brand',
    index: '01',
    name: '产品标志牌 · 四色席位',
    description: '满版玩家色 + 中央极粗纸白符号；颜色与符号直接复用方格大战的玩家视觉语言。',
    items: [
      { id: 'showcase-brand-red', face: { layout: 'brand', seat: 'red', title: '红方 · 圆' }, caption: '红方 · 圆' },
      { id: 'showcase-brand-blue', face: { layout: 'brand', seat: 'blue', title: '蓝方 · 叉' }, caption: '蓝方 · 叉' },
      { id: 'showcase-brand-green', face: { layout: 'brand', seat: 'green', title: '绿方 · 三角' }, caption: '绿方 · 三角' },
      { id: 'showcase-brand-yellow', face: { layout: 'brand', seat: 'yellow', title: '黄方 · 菱形' }, caption: '黄方 · 菱形' },
    ],
  },
  {
    id: 'pattern-corner',
    index: '02',
    name: '角标式 · 经典扑克',
    description: '四角对读角标 + 中央花色，最保守也最易读的牌面。',
    items: [
      { id: 'showcase-spade-a', face: suitFace('A', '♠', 'ink'), caption: '黑桃 A' },
      { id: 'showcase-heart-k', face: suitFace('K', '♥', 'primary'), caption: '红桃 K' },
      { id: 'showcase-club-q', face: suitFace('Q', '♣', 'ink'), caption: '梅花 Q' },
      { id: 'showcase-diamond-j', face: suitFace('J', '♦', 'primary'), caption: '方块 J' },
    ],
  },
  {
    id: 'pattern-uno',
    index: '03',
    name: '满版色块 · UNO',
    description: '整面高饱和色、对角白弧与中央斜向白椭圆；椭圆随牌面等比缩放。',
    items: [
      { id: 'showcase-uno-7', face: { layout: 'uno', value: '7', tone: 'primary', title: 'UNO · 红色 7' }, caption: '红色 7' },
      { id: 'showcase-uno-5', face: { layout: 'uno', value: '5', tone: 'blue', title: 'UNO · 蓝色 5' }, caption: '蓝色 5' },
      { id: 'showcase-uno-2', face: { layout: 'uno', value: '2', tone: 'green', title: 'UNO · 绿色 2' }, caption: '绿色 2' },
      { id: 'showcase-uno-9', face: { layout: 'uno', value: '9', tone: 'secondary', title: 'UNO · 橄榄色 9' }, caption: '橄榄色 9' },
    ],
  },
  {
    id: 'pattern-gem',
    index: '04',
    name: '宝石 · 四种切工',
    description: '整面染色、白色分数与扁平几何切面；四种切工全部只用纯色块，不描边、不模拟体积。',
    items: [
      { id: 'showcase-gem-sapphire', face: { layout: 'gem', title: '蓝宝石', score: '3', tone: 'blue', palette: 'sapphire', cut: 'brilliant' }, caption: '蓝宝石 · 明亮式' },
      { id: 'showcase-gem-emerald', face: { layout: 'gem', title: '祖母绿', score: '4', tone: 'green', palette: 'emerald', cut: 'emerald' }, caption: '祖母绿 · 阶梯式' },
      { id: 'showcase-gem-ruby', face: { layout: 'gem', title: '红宝石', score: '5', tone: 'primary', palette: 'ruby', cut: 'round' }, caption: '红宝石 · 圆钻式' },
      { id: 'showcase-gem-amber', face: { layout: 'gem', title: '黄玉', score: '2', tone: 'ink', palette: 'amber', cut: 'marquise' }, caption: '黄玉 · 马眼式' },
    ],
  },
  {
    id: 'pattern-tarot',
    index: '05',
    name: '塔罗 · 大阿卡纳',
    description: '双线细框、罗马数字、拱窗与衬线牌名；拱窗图案目前是几何占位，正式纹样由 SVG 资源注入。',
    items: [
      { id: 'showcase-tarot-fool', face: { layout: 'tarot', numeral: '0', title: '愚者', keyword: '启程', tone: 'secondary' }, caption: '0 · 愚者' },
      { id: 'showcase-tarot-death', face: { layout: 'tarot', numeral: 'XIII', title: '死神', keyword: '蜕变', tone: 'ink' }, caption: 'XIII · 死神' },
      { id: 'showcase-tarot-star', face: { layout: 'tarot', numeral: 'XVII', title: '星星', keyword: '希望', tone: 'blue' }, caption: 'XVII · 星星' },
      { id: 'showcase-tarot-world', face: { layout: 'tarot', numeral: 'XXI', title: '世界', keyword: '完成', tone: 'primary' }, caption: 'XXI · 世界' },
    ],
  },
  {
    id: 'pattern-poster',
    index: '06',
    name: '编辑海报 · 巨型字符',
    description: '宝石底色配低透明度白色衬底，超大标题承担重心，巨型字符退到画面底部。',
    items: [
      { id: 'showcase-poster-a', face: { layout: 'poster', glyph: 'A', title: '谐律', index: 'SPECIMEN 01', caption: '结构与留白之间的第一次对照。', tone: 'blue' }, caption: 'A · 谐律' },
      { id: 'showcase-poster-7', face: { layout: 'poster', glyph: '7', title: '节奏', index: 'SPECIMEN 07', caption: '重复、间隔与重音构成时间感。', tone: 'blue' }, caption: '7 · 节奏' },
      { id: 'showcase-poster-0', face: { layout: 'poster', glyph: '0', title: '归零', index: 'SPECIMEN 00', caption: '把一切收回到空白的起点。', tone: 'blue' }, caption: '0 · 归零' },
      { id: 'showcase-poster-zhong', face: { layout: 'poster', glyph: '中', title: '中轴', index: 'SPECIMEN 04', caption: '汉字的重心与格线天然对齐。', tone: 'blue' }, caption: '中 · 中轴' },
    ],
  },
  {
    id: 'pattern-ticket',
    index: '07',
    name: '票据 · 车票',
    description: '虚线路签、左右打孔、票根条码；把行动力做成可以被使用的凭证。',
    items: [
      { id: 'showcase-ticket-night', face: { layout: 'ticket', title: '夜行列车', route: 'SHA → PEK', code: 'CD-2049', date: '12·08', seat: '12C', gate: 'B7', tone: 'primary' }, caption: '夜行列车' },
      { id: 'showcase-ticket-south', face: { layout: 'ticket', title: '南下列车', route: 'PEK → CAN', code: 'CD-3152', date: '12·09', seat: '04A', gate: 'A2', tone: 'blue' }, caption: '南下列车' },
      { id: 'showcase-ticket-home', face: { layout: 'ticket', title: '归途', route: 'CTU → SHA', code: 'CD-1107', date: '12·11', seat: '21F', gate: 'C1', tone: 'green' }, caption: '归途' },
      { id: 'showcase-ticket-sea', face: { layout: 'ticket', title: '跨海线', route: 'SHA → HKG', code: 'CD-7781', date: '12·14', seat: '09B', gate: 'D5', tone: 'secondary' }, caption: '跨海线' },
    ],
  },
  {
    id: 'pattern-creature',
    index: '08',
    name: '生物 · 战棋',
    description: '斜置名牌、平面画窗与攻防圆章；画窗中间暂用名字首字占位，正式插图由 SVG 资源注入。',
    items: [
      { id: 'showcase-creature-gargoyle', face: { layout: 'creature', title: '石像鬼', subtitle: '构装体', attack: '3', defense: '7', tone: 'ink' }, caption: '石像鬼 · 构装体' },
      { id: 'showcase-creature-ember', face: { layout: 'creature', title: '炎蜥', subtitle: '元素', attack: '5', defense: '3', tone: 'primary' }, caption: '炎蜥 · 元素' },
      { id: 'showcase-creature-frost', face: { layout: 'creature', title: '霜狼', subtitle: '野兽', attack: '4', defense: '5', tone: 'blue' }, caption: '霜狼 · 野兽' },
      { id: 'showcase-creature-storm', face: { layout: 'creature', title: '雷隼', subtitle: '飞行', attack: '6', defense: '2', tone: 'green' }, caption: '雷隼 · 飞行' },
    ],
  },
  {
    id: 'pattern-landscape',
    index: '09',
    name: '地点 · 全景',
    description: '整张牌就是一幅地平线风景，底部说明带压住画面，适合地图与地点牌。',
    items: [
      { id: 'showcase-landscape-dawn', face: { layout: 'landscape', title: '黎明港湾', subtitle: '每次靠岸恢复 1 点补给', scene: 'dawn', tone: 'secondary' }, caption: '黎明港湾' },
      { id: 'showcase-landscape-noon', face: { layout: 'landscape', title: '正午沙丘', subtitle: '穿越时失去 1 点体力', scene: 'noon', tone: 'primary' }, caption: '正午沙丘' },
      { id: 'showcase-landscape-dusk', face: { layout: 'landscape', title: '黄昏山脊', subtitle: '回合结束时抽取 1 张牌', scene: 'dusk', tone: 'blue' }, caption: '黄昏山脊' },
      { id: 'showcase-landscape-night', face: { layout: 'landscape', title: '极夜雪原', subtitle: '视野 -1，但获得隐匿', scene: 'night', tone: 'green' }, caption: '极夜雪原' },
    ],
  },
  {
    id: 'pattern-blueprint',
    index: '10',
    name: '蓝图 · 技术图',
    description: '制图网格、白色线稿与图号规格，像一张从工程册里抽出来的卡。',
    items: [
      { id: 'showcase-blueprint-engine', face: { layout: 'blueprint', title: '蒸汽引擎', code: 'PLATE 01', spec: 'SCALE 1:20 · 40 HP', diagram: 'engine' }, caption: '蒸汽引擎' },
      { id: 'showcase-blueprint-bridge', face: { layout: 'blueprint', title: '连拱桥', code: 'PLATE 02', spec: 'SPAN 72 M · STONE', diagram: 'bridge' }, caption: '连拱桥' },
      { id: 'showcase-blueprint-satellite', face: { layout: 'blueprint', title: '轨道卫星', code: 'PLATE 03', spec: 'ORBIT 420 KM', diagram: 'satellite' }, caption: '轨道卫星' },
      { id: 'showcase-blueprint-tower', face: { layout: 'blueprint', title: '塔式吊机', code: 'PLATE 04', spec: 'LIFT 12 T', diagram: 'tower' }, caption: '塔式吊机' },
    ],
  },
  {
    id: 'pattern-rune',
    index: '11',
    name: '符文 · 石刻',
    description: '黑石底与金线符文；三比一分割线以上是牌名，下方四分之一的说明区横向排布关键词。',
    items: [
      { id: 'showcase-rune-fehu', face: { layout: 'rune', title: '丰饶', keyword: '每次结算获得 1 资源', rune: 'fehu' }, caption: 'ᚠ · 丰饶' },
      { id: 'showcase-rune-raidho', face: { layout: 'rune', title: '远行', keyword: '移动后可再行动一次', rune: 'raidho' }, caption: 'ᚱ · 远行' },
      { id: 'showcase-rune-algiz', face: { layout: 'rune', title: '壁垒', keyword: '抵消一次伤害', rune: 'algiz' }, caption: 'ᛉ · 壁垒' },
      { id: 'showcase-rune-othala', face: { layout: 'rune', title: '传承', keyword: '阵亡时抽取 2 张牌', rune: 'othala' }, caption: 'ᛟ · 传承' },
    ],
  },
  {
    id: 'pattern-stamp',
    index: '12',
    name: '邮票 · 纪念票',
    description: '齿孔边、椭圆肖像与邮戳波纹；小尺寸里保留极强的材质与年代感。',
    items: [
      { id: 'showcase-stamp-ship', face: { layout: 'stamp', title: '远洋邮路', value: '1¢', country: 'TABLE POST', emblem: 'ship', tone: 'blue' }, caption: '远洋邮路 · 1¢' },
      { id: 'showcase-stamp-bird', face: { layout: 'stamp', title: '候鸟迁徙', value: '5¢', country: 'TABLE POST', emblem: 'bird', tone: 'green' }, caption: '候鸟迁徙 · 5¢' },
      { id: 'showcase-stamp-crown', face: { layout: 'stamp', title: '王冠遗产', value: '10¢', country: 'TABLE POST', emblem: 'crown', tone: 'primary' }, caption: '王冠遗产 · 10¢' },
      { id: 'showcase-stamp-flower', face: { layout: 'stamp', title: '庭院花卉', value: '50¢', country: 'TABLE POST', emblem: 'flower', tone: 'secondary' }, caption: '庭院花卉 · 50¢' },
    ],
  },
]
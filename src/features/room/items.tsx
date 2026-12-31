import type {ReactNode} from 'react';

export const SCENE = {width: 2000, height: 640} as const;

export interface RoomItem {
  /** Vocabulary id. */
  id: string;
  /** Bounding box in scene units: x, y, width, height. */
  box: readonly [number, number, number, number];
  art: ReactNode;
}

/** A tube with an outline: used for the bicycle frame, chair legs and lamp. */
function Tube({d, width = 9}: {d: string; width?: number}) {
  return (
    <>
      <path d={d} fill="none" stroke="var(--line)" strokeWidth={width + 9} />
      <path d={d} fill="none" stroke="var(--fill)" strokeWidth={width} />
    </>
  );
}

/**
 * Drawn back to front. Shapes are filled with `--fill` and outlined with
 * `--line`; the scene decides what those are, so one drawing serves the plain
 * room, the coloured-in room and the view through the lens.
 */
export const ROOM_ITEMS: readonly RoomItem[] = [
  {
    id: 'tuer',
    box: [60, 130, 180, 440],
    art: (
      <>
        <path d="M60 570V130h180v440z" />
        <path d="M88 160h124v150H88zM88 340h124v200H88z" />
        <circle cx="222" cy="356" r="9" fill="var(--line)" />
      </>
    ),
  },
  {
    id: 'fenster',
    box: [390, 80, 270, 230],
    art: (
      <>
        <path d="M404 80h242v206H404z" />
        <path d="M525 80v206M404 176h242" fill="none" />
        <path d="M390 286h270v24H390z" />
      </>
    ),
  },
  {
    id: 'bild',
    box: [930, 70, 230, 160],
    art: (
      <>
        <path d="M930 70h230v160H930z" />
        <path d="M952 92h186v116H952z" />
        <path d="M952 208l58-66 42 42 34-30 52 54" fill="none" />
        <circle cx="1100" cy="122" r="13" />
      </>
    ),
  },
  {
    id: 'uhr',
    box: [1526, 84, 124, 124],
    art: (
      <>
        <circle cx="1588" cy="146" r="62" />
        <path d="M1588 146V106M1588 146l28 18" fill="none" strokeWidth="8" />
        <path d="M1588 92v6M1588 194v6M1534 146h6M1636 146h6" fill="none" />
      </>
    ),
  },
  {
    id: 'teppich',
    box: [820, 556, 500, 62],
    art: (
      <>
        <path d="M876 556h388l56 62H820z" />
        <path d="M906 572h328l24 30H882z" fill="none" />
      </>
    ),
  },
  {
    id: 'regenschirm',
    box: [262, 340, 60, 230],
    art: (
      <>
        <path d="M292 392v-30a13 13 0 0 1 26 0" fill="none" strokeWidth="11" />
        <path d="M262 398h60l-24 150h-12z" />
        <path d="M282 398l8 148M302 398l-8 148" fill="none" />
        <path d="M292 548v22" fill="none" strokeWidth="9" />
      </>
    ),
  },
  {
    id: 'fahrrad',
    box: [350, 350, 380, 220],
    art: (
      <>
        <Tube d="M434 494m-72 0a72 72 0 1 0 144 0a72 72 0 1 0-144 0" />
        <Tube d="M648 494m-72 0a72 72 0 1 0 144 0a72 72 0 1 0-144 0" />
        <Tube d="M434 494h100l-34-104zM534 494l84-92H504" />
        <Tube d="M648 494l-38-126" />
        <path d="M466 380h62" fill="none" strokeWidth="17" />
        <path d="M584 366h30a20 20 0 0 1 14 34" fill="none" strokeWidth="11" />
        <circle cx="534" cy="494" r="16" />
        <path d="M534 494l14 32h16" fill="none" strokeWidth="8" />
      </>
    ),
  },
  {
    id: 'rucksack',
    box: [748, 424, 116, 146],
    art: (
      <>
        <path d="M788 440v-8a18 18 0 0 1 36 0v8" fill="none" strokeWidth="9" />
        <path d="M758 570V480a48 44 0 0 1 96 0v90z" />
        <path d="M748 516h10v48h-10zM854 516h10v48h-10z" />
        <path d="M774 570v-50h64v50z" />
        <path d="M758 492h96M806 520v16" fill="none" />
      </>
    ),
  },
  {
    id: 'sofa',
    box: [890, 370, 370, 212],
    art: (
      <>
        <path d="M918 566v16M1232 566v16" fill="none" strokeWidth="14" />
        <path d="M922 486V404a34 34 0 0 1 34-34h238a34 34 0 0 1 34 34v82z" />
        <path d="M1075 370v116" fill="none" />
        <path d="M942 480h266v44H942z" />
        <path d="M890 566V458a27 27 0 0 1 54 0v62h262v-62a27 27 0 0 1 54 0v108z" />
      </>
    ),
  },
  {
    id: 'katze',
    box: [1116, 350, 100, 130],
    art: (
      <>
        <path d="M1186 470c34 2 34-34 16-40" fill="none" strokeWidth="13" />
        <path d="M1122 480c-6-44 10-68 32-68s38 24 34 68z" />
        <path d="M1124 412l-2-46 20 12h26l20-12-2 46a31 27 0 0 1-62 0z" />
        <circle cx="1143" cy="400" r="3.5" fill="var(--line)" />
        <circle cx="1167" cy="400" r="3.5" fill="var(--line)" />
        <path d="M1150 412l5 5 5-5M1155 480v-22" fill="none" strokeWidth="4" />
      </>
    ),
  },
  {
    id: 'lampe',
    box: [1306, 140, 124, 430],
    art: (
      <>
        <Tube d="M1368 236v320" width={6} />
        <path d="M1326 570a42 22 0 0 1 84 0z" />
        <path d="M1338 140h60l32 104h-124z" />
      </>
    ),
  },
  {
    id: 'tisch',
    box: [1456, 400, 290, 170],
    art: (
      <>
        <path d="M1482 424h22l-10 146h-14zM1698 424h22l2 146h-14z" />
        <path d="M1456 400h290v26h-290z" />
      </>
    ),
  },
  {
    id: 'flasche',
    box: [1478, 266, 46, 134],
    art: (
      <>
        <path d="M1492 266h18v36c0 14 14 16 14 36v62h-46v-62c0-20 14-22 14-36z" />
        <path d="M1478 344h46v32h-46zM1492 280h18" />
      </>
    ),
  },
  {
    id: 'buch',
    box: [1540, 346, 88, 54],
    art: (
      <>
        <path d="M1540 372h88v28h-88z" />
        <path d="M1552 379h76v14h-76z" fill="var(--page)" />
        <path d="M1548 346h74v26h-74z" />
        <path d="M1560 346v26" fill="none" />
      </>
    ),
  },
  {
    id: 'apfel',
    box: [1638, 352, 46, 48],
    art: (
      <>
        <path d="M1661 366c4-14 12-14 14-14" fill="none" />
        <path d="M1661 368c-12-9-25-1-23 13 2 12 10 19 17 19 3 0 4-2 6-2s3 2 6 2c7 0 15-7 17-19 2-14-11-22-23-13z" />
      </>
    ),
  },
  {
    id: 'tasse',
    box: [1692, 356, 48, 44],
    art: (
      <>
        <path d="M1724 366h6a10 10 0 0 1 0 22h-8" fill="none" strokeWidth="6" />
        <path d="M1692 356h34v28a16 16 0 0 1-16 16h-2a16 16 0 0 1-16-16z" />
      </>
    ),
  },
  {
    id: 'stuhl',
    box: [1766, 296, 100, 274],
    art: (
      <>
        <Tube d="M1780 460l-6 108M1846 460l4 108" width={8} />
        <Tube d="M1846 456V300" width={8} />
        <path d="M1766 440h94v24h-94z" />
        <path d="M1836 296h20v92h-20z" />
      </>
    ),
  },
  {
    id: 'pflanze',
    box: [1880, 268, 108, 302],
    art: (
      <>
        <path d="M1934 480V330" fill="none" strokeWidth="8" />
        <path d="M1934 350c-22-26-22-58 0-82 22 24 22 56 0 82z" />
        <path d="M1934 408c-34 0-54-20-54-52 32 0 54 20 54 52zM1934 408c34 0 54-20 54-52-32 0-54 20-54 52z" />
        <path d="M1934 470c-32 0-50-16-50-44 30 0 50 16 50 44zM1934 470c32 0 50-16 50-44-30 0-50 16-50 44z" />
        <path d="M1890 480h88l-12 90h-64z" />
        <path d="M1884 476h100v22h-100z" />
      </>
    ),
  },
];

export const ROOM_WORD_IDS: readonly string[] = ROOM_ITEMS.map((item) => item.id);

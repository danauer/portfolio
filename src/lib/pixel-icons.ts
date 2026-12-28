/**
 * The site's icons, drawn by hand on a dot grid: # is a dot. They're never scaled. Every dot sits on the same 2px grid
 * whatever the icon, so one that needs to be smaller is drawn with fewer dots (compare `arrow-right` and `arrow-right-small`).
 *
 * Icons inside recreated products (components/*-ds and components/fanbyte) are those products' own, and don't come from
 * here.
 */
const drawings = {
  // Sidebar. All 9×9, so their labels line up.
  ux: `
    ####.####
    #..#.#..#
    #..#.#..#
    #..#.####
    #..#.....
    #..#.####
    #..#.#..#
    #..#.#..#
    ####.####`,
  visual: `
    ....#....
    ...#.#...
    ..#...#..
    .#######.
    .........
    ####..##.
    #..#.#..#
    #..#.#..#
    ####..##.`,
  experiments: `
    ..#####..
    ...#.#...
    ...#.#...
    ...#.#...
    ..#...#..
    .#.....#.
    .#######.
    #.......#
    #########`,
  art: `
    ..#####..
    .#.....#.
    #...#...#
    #.#...#.#
    #.......#
    #.#..###.
    #....#...
    .#...#...
    ..###....`,
  timeline: `
    ....#....
    ....#....
    ...###...
    ..#...#..
    ..#...#..
    ..#...#..
    ...###...
    ....#....
    ....#....`,
  about: `
    ...###...
    ..#...#..
    ..#...#..
    ..#...#..
    ...###...
    .........
    .#######.
    #.......#
    #.......#`,

  // Theme switch
  light: `
    ....#....
    .#.....#.
    ...###...
    ..#...#..
    #.#...#.#
    ..#...#..
    ...###...
    .#.....#.
    ....#....`,
  auto: `
    #########
    #.......#
    #.......#
    #.......#
    #.......#
    #########
    ....#....
    ....#....
    ..#####..`,
  dark: `
    ..###....
    .#.#.....
    #..#.....
    #..#.....
    #...#....
    #....####
    .#.....#.
    ..#...#..
    ...###...`,

  // Controls
  menu: `
    #########
    .........
    .........
    #########
    .........
    .........
    #########`,
  close: `
    #.....#
    .#...#.
    ..#.#..
    ...#...
    ..#.#..
    .#...#.
    #.....#`,
  eye: `
    ...#####...
    ..#.....#..
    .#..###..#.
    #...###...#
    .#..###..#.
    ..#.....#..
    ...#####...`,
  'eye-off': `
    .#.........
    ..#.####...
    ...#....#..
    .#..#....#.
    #....#....#
    .#....#..#.
    ..#....#...
    ...####.#..
    .........#.`,
  search: `
    ..###....
    .#...#...
    #.....#..
    #.....#..
    #.....#..
    .#...#...
    ..###.#..
    .......#.
    ........#`,

  // Directions
  'arrow-left': `
    ...#...
    ..#....
    .#.....
    #######
    .#.....
    ..#....
    ...#...`,
  'arrow-right': `
    ...#...
    ....#..
    .....#.
    #######
    .....#.
    ....#..
    ...#...`,
  // For the end or start of a line of text (see .text-arrow in global.css).
  'arrow-left-small': `
    ..#....
    .#.....
    #######
    .#.....
    ..#....`,
  'arrow-right-small': `
    ....#..
    .....#.
    #######
    .....#.
    ....#..`,
  'caret-left': `
    ...#
    ..#.
    .#..
    #...
    .#..
    ..#.
    ...#`,
  'caret-right': `
    #...
    .#..
    ..#.
    ...#
    ..#.
    .#..
    #...`,
  'caret-down': `
    #...#
    .#.#.
    ..#..`,
};

export type PixelIconName = keyof typeof drawings;

const PITCH = 2;
const DOT = 1.5; // leaves a hairline between dots, so the grid shows

/** What it takes to draw an icon as an SVG: its size in px, and a path with a square for each dot. */
export function pixelIcon(name: PixelIconName) {
  const rows = drawings[name].trim().split(/\s+/);
  const d = rows
    .flatMap((row, y) => [...row].map((c, x) => (c === '#' ? `M${x * PITCH} ${y * PITCH}h${DOT}v${DOT}h-${DOT}z` : '')))
    .join('');
  return { width: rows[0].length * PITCH, height: rows.length * PITCH, d };
}

/** One example in a home page section, ready to show. */
export interface HomeTile {
  /** The project's or experiment's id. */
  id: string;
  label: string;
  href: string;
  cover: ImageMetadata;
  alt: string;
  video: string | null | undefined;
  /** The shape chosen for it in site settings, as width ÷ height. Layouts with a fixed shape ignore it. */
  ratio: number;
  /** The project's or experiment's summary. */
  summary: string | null | undefined;
  /** A short line for art: the medium and year, e.g. "Acrylic on canvas, 2021". */
  detail: string | null | undefined;
}

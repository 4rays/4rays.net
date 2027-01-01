import xbridgeIcon from "@/assets/open-source/xbridge.svg?raw";

export interface OpenSourceProject {
  name: string;
  /** The project's own page if it has one, or else its GitHub repository. */
  href: string;
  /** Single-colour SVG glyph. Defaults to the GitHub mark. */
  icon?: string;
}

export const OPEN_SOURCE: OpenSourceProject[] = [
  {name: "xbridge", href: "/xbridge", icon: xbridgeIcon},
  {name: "icli", href: "https://github.com/4rays/icli"},
  {name: "Gifu", href: "https://github.com/kaishin/Gifu"},
  {name: "ImageScout", href: "https://github.com/kaishin/ImageScout"}
];

import type {Translations} from "@/i18n/constants";
import circleIcon from "@/assets/projects/circle.svg?raw";
import combolabIcon from "@/assets/projects/combolab.svg?raw";
import rototoIcon from "@/assets/projects/rototo.svg?raw";

export type ProjectId = keyof Translations["home"]["projects"];

export interface Project {
  /** Key for the project's copy in the translations (`home.projects.<id>`). */
  id: ProjectId;
  name: string;
  /** Leave out for projects that are not public yet; the circle is then not a link. */
  href?: string;
  /**
   * Single-colour SVG glyph (`fill="currentColor"`), shown at rest. Keep its
   * viewBox tight around the glyph; the circle sets its size.
   */
  icon?: string;
  /** Size of the icon relative to the default, for optical balance. */
  iconScale?: number;
  /**
   * Square colour image in /public. With an icon, it fades in on hover;
   * without one, it fills the circle.
   */
  image?: string;
  /** Text inside the circle when there is no image. Defaults to the name's initials. */
  mark?: string;
  /** Language of `mark`, for correct glyphs and pronunciation. */
  markLang?: string;
}

export const PROJECTS: Project[] = [
  {
    id: "circle",
    name: "Circle",
    href: "https://circle.so",
    icon: circleIcon,
    image: "/projects/circle.png"
  },
  {
    id: "combolab",
    name: "Combolab",
    href: "https://combolab.app",
    icon: combolabIcon,
    iconScale: 1.02,
    image: "/projects/combolab.png"
  },
  {
    id: "rototo",
    name: "Rototo",
    href: "https://rototorototed.win",
    icon: rototoIcon,
    image: "/projects/rototo.png"
  }
];

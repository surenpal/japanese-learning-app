import { ChartNoAxesColumn, Gamepad2, GraduationCap, Headphones, House, Layers, PencilLine, Phone, Route, Target, TrainFront, Type, BriefcaseBusiness, type LucideIcon } from "lucide-react";

export type NavItem = {
  href: string;
  label: string;
  icon: LucideIcon;
  /** Shown in the phone's bottom bar. Keep it to four; everything else is under "More". */
  tab?: boolean;
  /** Shows N5 to N1 under the link, so a level is one click away. */
  levels?: boolean;
  /** Shown only when voice calls are switched on (see src/lib/talk/calls.ts). */
  voice?: boolean;
};

export type NavGroup = { title?: string; items: NavItem[] };

/** Every link in the app's menu, for the side menu and the phone's bottom bar. Add new pages here. */
export const NAV: NavGroup[] = [
  {
    items: [
      { href: "/dashboard", label: "Today", icon: House, tab: true },
      { href: "/jlpt", label: "Learn", icon: Route, tab: true, levels: true },
      { href: "/flashcards", label: "Review", icon: Layers, tab: true },
      { href: "/play", label: "Play", icon: Gamepad2, tab: true },
      { href: "/talk", label: "Talk", icon: Phone, voice: true },
      { href: "/journey", label: "Journey", icon: TrainFront },
      { href: "/quizzes", label: "Quizzes", icon: PencilLine },
      { href: "/coach", label: "Exam coach", icon: Target },
      { href: "/listening", label: "Listening", icon: Headphones },
      { href: "/progress", label: "Progress", icon: ChartNoAxesColumn },
    ],
  },
  {
    title: "Also here",
    items: [
      { href: "/hiragana-katakana", label: "Kana", icon: Type },
      { href: "/jft", label: "JFT-Basic", icon: GraduationCap },
      { href: "/skill-test", label: "Skills Test", icon: BriefcaseBusiness },
    ],
  },
];

export const isActive = (pathname: string, href: string) => pathname === href || pathname.startsWith(href + "/");

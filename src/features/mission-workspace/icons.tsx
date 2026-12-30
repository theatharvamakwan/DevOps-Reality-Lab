import type { SVGProps } from "react";

const paths = {
  terminal: "m4 7 5 5-5 5 M12 18h8",
  layers: "m12 3 9 5-9 5-9-5 9-5 M3 12l9 5 9-5 M3 16l9 5 9-5",
  file: "M6 3h8l5 5v13H6z M14 3v6h5 M9 13h7 M9 17h7",
  code: "m8 7-5 5 5 5 M16 7l5 5-5 5 M14 4l-4 16",
  map: "M9 4h6v5H9z M3 16h6v5H3z M15 16h6v5h-6z M12 9v4 M6 16v-3h12v3",
  activity: "M2 12h5l3-8 4 16 3-8h5",
  check: "m5 12 4 4L19 6",
  book: "M4 4h7c2 0 2 2 2 2v15s-1-2-3-2H4z M13 6s1-2 3-2h4v15h-5c-1 0-2 2-2 2",
  alert: "m12 3 10 18H2z M12 9v5 M12 17h.01",
  refresh: "M20 8a8 8 0 1 0 0 8 M20 3v5h-5",
  chevron: "m9 18 6-6-6-6",
  server: "M3 4h18v7H3z M3 14h18v7H3z M7 7.5h.01 M7 17.5h.01",
  solution: "M9 18h6 M10 21h4 M8 14a7 7 0 1 1 8 0c-1 .8-1.5 1.5-1.5 3h-5c0-1.5-.5-2.2-1.5-3z",
} satisfies Record<string, string>;

export type IconName = keyof typeof paths;
export function Icon({ name, ...props }: SVGProps<SVGSVGElement> & { name: IconName }) {
  return <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7"
    strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" {...props}><path d={paths[name]} /></svg>;
}

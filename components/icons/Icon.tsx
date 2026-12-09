/* O.M.N.I — SVG icon registry as React components.
 * One component per icon name, port of utils.js ICONS + icon() helper.
 */
import { ICONS } from "./icon-data";

export interface IconProps {
  name: keyof typeof ICONS;
  size?: number;
  className?: string;
  title?: string;
}

export function Icon({ name, size = 20, className, title }: IconProps) {
  const d = ICONS[name] || "";
  const svg = `
    <svg class="ic ${className || ""}" width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="${title ? "false" : "true"}">
      ${title ? `<title>${title}</title>` : ""}
      ${d}
    </svg>
  `;
  return (
    <span
      dangerouslySetInnerHTML={{ __html: svg }}
      style={{ display: "inline-flex", alignItems: "center" }}
    />
  );
}

export default Icon;

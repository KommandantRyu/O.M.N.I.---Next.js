/* O.M.N.I — program format parsing, verbatim port of routes/program.js logic.
 * Storage is row-per-segment; the textarea uses pipe format:
 *   HH:MM | title | speaker
 */
export function parseProgram(text: string | null | undefined): {
  position: number;
  start_time: string | null;
  title: string;
  speaker: string | null;
}[] {
  if (!text) return [];
  return String(text)
    .split("\n")
    .map((line) => line.trim())
    .filter((line) => line.length > 0)
    .map((line, position) => {
      const parts = line.split("|").map((p) => p.trim());
      return {
        position,
        start_time: parts[0] || null,
        title: parts[1] || "",
        speaker: parts[2] || null,
      };
    });
}

export function programToText(segments: {
  position: number;
  start_time: string | null;
  title: string;
  speaker: string | null;
}[]): string {
  return segments
    .map((s) => {
      const time = s.start_time ? `${s.start_time} |` : "|";
      return `${time} ${s.title} | ${s.speaker || ""}`.replace(/\s+\|/, "|");
    })
    .filter((line) => line.trim().length > 0)
    .join("\n");
}

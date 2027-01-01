/**
 * The background layer for the profile picker and the sign-in screen.
 *
 * Two sub-layers, both absolutely positioned to fill the parent (which must
 * be `fixed inset-0` or otherwise full-screen):
 *   1. Win11 Bloom-style wallpaper (tokens.css `--color-wallpaper-gradient`,
 *      applied via the `.wallpaper-bg` class — `background-image`, since a
 *      gradient in `background-color` computes to transparent)
 *   2. A legibility scrim that is transparent through the middle of the
 *      screen and only darkens the top/bottom edges.
 *
 * `dim` (sign-in screen, create-profile modal) adds a light uniform tint
 * plus a backdrop blur/saturation, so the wallpaper softens behind the
 * foreground the way acrylic does on Windows 11 — while staying clearly
 * visible and colourful.
 */
export default function WallpaperBackground({ dim = false }: { dim?: boolean }) {
  return (
    <>
      <div aria-hidden="true" className="wallpaper-bg absolute inset-0" />
      <div aria-hidden="true" className="wallpaper-scrim absolute inset-0" />
      {dim && (
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-[var(--color-wallpaper-scrim-login)] backdrop-blur-[6px] backdrop-saturate-150"
        />
      )}
    </>
  );
}

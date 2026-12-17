import { existsSync } from "node:fs";
import path from "node:path";

/** True cuando el archivo ya está en public/. Si falta, la página sigue. */
export function publicAssetExists(src: string | undefined): src is string {
  if (!src?.startsWith("/")) return false;
  return existsSync(
    path.join(process.cwd(), "public", src.replace(/^\/+/, "")),
  );
}

import { business } from "@/config/business";
import { publicAssetExists } from "@/lib/publicAsset";

export function GallerySection() {
  const shots = business.gallery;
  if (!shots?.length) return null;

  return (
    <section id="gabinete" className="bg-(--canvas)">
      <div className="mx-auto w-full max-w-[1440px] px-5 py-20 sm:px-8 lg:px-12 lg:py-28 xl:px-16">
        <p className="text-[10px] font-semibold uppercase tracking-[0.27em] text-(--accent)">
          {business.theme === "grava"
            ? "El salón"
            : business.theme === "defiendeme"
              ? "El despacho"
              : "El gabinete"}
        </p>
        <h2 className="mt-5 max-w-[16ch] font-serif text-5xl leading-[0.96] tracking-[-0.035em] text-(--ink) sm:text-6xl">
          {business.theme === "grava"
            ? "Cuatro planos del salón."
            : business.theme === "defiendeme"
              ? "Cuatro planos del despacho."
              : "Cuatro planos del gabinete."}
        </h2>
        <div className="mt-12 grid gap-4 sm:grid-cols-2">
          {shots.map((shot) => (
            <figure
              key={shot.src}
              className="relative aspect-[3/2] overflow-hidden rounded-[1.6rem] bg-(--hero-bg)"
            >
              {publicAssetExists(shot.src) ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={shot.src}
                  alt={shot.alt}
                  className="h-full w-full object-cover"
                />
              ) : (
                <figcaption className="flex h-full items-end p-6 text-sm text-(--ink-muted)">
                  {shot.alt}
                </figcaption>
              )}
            </figure>
          ))}
        </div>
      </div>
    </section>
  );
}

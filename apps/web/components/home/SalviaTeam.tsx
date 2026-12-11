import Image from "next/image";

import { Reveal } from "@/components/motion/Reveal";
import { business } from "@/config/business";

const PORTRAITS: Record<string, string> = {
  "ines-valls": "/images/salvia/ines-valls.jpg",
  "marc-soler": "/images/salvia/marc-soler.jpg",
  "nuria-bel": "/images/salvia/nuria-bel.jpg",
};

export function SalviaTeam() {
  return (
    <section
      id="equipo"
      className="salvia-sheet relative z-[3] -mt-10 rounded-t-[2.25rem] bg-[#F7F4EE] text-[#1C1B18] shadow-[0_-36px_90px_rgba(12,11,10,0.42)] md:rounded-t-[3rem]"
    >
      <div className="mx-auto w-full max-w-[1440px] px-5 pt-14 pb-16 sm:px-8 lg:px-12 lg:pt-20 lg:pb-20 xl:px-16">
        <div className="grid items-end gap-8 lg:grid-cols-12 lg:gap-12">
          <div className="lg:col-span-7">
            <p className="text-[11px] font-medium uppercase tracking-[0.28em] text-[#A67C52]">
              {business.teamIntro.eyebrow}
            </p>
            <h2 className="mt-4 max-w-[14ch] text-balance font-serif text-[clamp(2.55rem,5vw,4.25rem)] leading-[1.02] tracking-[-0.035em]">
              {business.teamIntro.title}
            </h2>
          </div>
          <p className="max-w-[34rem] text-base leading-7 text-[#5E594F] lg:col-span-5">
            {business.teamIntro.description}
          </p>
        </div>

        <div className="mt-12 grid gap-6 md:grid-cols-3 lg:mt-16">
          {business.professionals.map((professional, index) => {
            const src = PORTRAITS[professional.id] ?? professional.image;
            const alt = `${professional.name}, ${professional.role} en ${business.brand.name}`;

            return (
              <Reveal key={professional.id} variant="zoom" delay={index * 80}>
                <article className="group overflow-hidden rounded-[1.6rem] border border-[#1C1B18]/10 bg-[#FBF9F4] shadow-[0_18px_50px_rgba(28,27,24,0.06)] transition duration-500 hover:-translate-y-1.5 hover:border-[#C69C6D]/55 hover:shadow-[0_28px_60px_rgba(74,93,70,0.16),0_0_0_1px_rgba(198,156,109,0.38),0_0_42px_rgba(166,124,82,0.2)]">
                  <div className="relative aspect-[3/4] overflow-hidden bg-[#E7E1D6]">
                    {src ? (
                      <Image
                        src={src}
                        alt={alt}
                        fill
                        quality={90}
                        sizes="(min-width: 768px) 30vw, 100vw"
                        className="object-cover object-center transition-transform duration-700 ease-out group-hover:scale-[1.06]"
                      />
                    ) : null}
                    <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#1C1B18]/55 via-[#1C1B18]/5 to-transparent" />
                    <div className="absolute inset-x-4 bottom-4 z-[1] flex flex-wrap gap-2">
                      {professional.specialties.map((specialty) => (
                        <span
                          key={specialty}
                          className="rounded-full border border-white/40 bg-white/15 px-3 py-1.5 text-[10px] font-medium uppercase tracking-[0.16em] text-[#F7F4EE] shadow-[inset_0_1px_0_rgba(255,255,255,0.4)] backdrop-blur-xl"
                        >
                          {specialty}
                        </span>
                      ))}
                    </div>
                  </div>
                  <div className="px-6 pt-5 pb-6">
                    <p className="text-[11px] font-medium uppercase tracking-[0.2em] text-[#A67C52]">
                      {professional.role}
                    </p>
                    <h3 className="mt-2 font-serif text-[1.85rem] leading-none tracking-[-0.03em] text-[#1C1B18]">
                      {professional.name}
                    </h3>
                    <p className="mt-4 text-sm leading-7 text-[#5E594F]">
                      {professional.description}
                    </p>
                  </div>
                </article>
              </Reveal>
            );
          })}
        </div>
      </div>
    </section>
  );
}

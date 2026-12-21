import Image from "next/image";

import { Reveal } from "@/components/motion/Reveal";
import { business } from "@/config/business";

export function BarraTeam() {
  return (
    <section
      id="equipo"
      className="barra-sheet relative z-[4] -mt-10 rounded-t-[2.25rem] bg-[#F3E7D3] text-[#1A140F] shadow-[0_-36px_90px_rgba(10,22,18,0.42)] md:rounded-t-[3rem]"
    >
      <div className="mx-auto w-full max-w-[1440px] px-5 pt-14 pb-16 sm:px-8 lg:px-12 lg:pt-20 lg:pb-20 xl:px-16">
        <div className="grid items-end gap-8 lg:grid-cols-12 lg:gap-12">
          <div className="lg:col-span-7">
            <p className="text-[11px] font-medium uppercase tracking-[0.28em] text-[#A68445]">
              {business.teamIntro.eyebrow}
            </p>
            <h2 className="mt-4 max-w-[14ch] text-balance font-serif text-[clamp(2.55rem,5vw,4.25rem)] leading-[1.02] tracking-[-0.035em]">
              {business.teamIntro.title}
            </h2>
          </div>
          <p className="max-w-[34rem] text-base leading-7 text-[#5E5348] lg:col-span-5">
            {business.teamIntro.description}
          </p>
        </div>

        <div className="mt-12 grid gap-6 md:grid-cols-3 lg:mt-16">
          {business.professionals.map((professional, index) => {
            const src = professional.image ?? business.assets.team[professional.id];
            const alt = `${professional.name}, ${professional.role} en ${business.brand.name}`;

            return (
              <Reveal key={professional.id} variant="zoom" delay={index * 80}>
                <article className="group overflow-hidden rounded-[1.6rem] border border-[#1A140F]/10 bg-[#FBF6EE] shadow-[0_18px_50px_rgba(26,20,15,0.06)] transition duration-500 hover:-translate-y-1.5 hover:border-[#C6A15A]/55 hover:shadow-[0_28px_60px_rgba(27,67,54,0.16)]">
                  <div className="relative aspect-[3/4] overflow-hidden bg-[#E7D9C4]">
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
                    <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#10261F]/55 via-[#10261F]/5 to-transparent" />
                    <div className="absolute inset-x-4 bottom-4 z-[1] flex flex-wrap gap-2">
                      {professional.specialties.map((specialty) => (
                        <span
                          key={specialty}
                          className="rounded-full border border-white/40 bg-white/15 px-3 py-1.5 text-[10px] font-medium uppercase tracking-[0.16em] text-[#F7F1E6] shadow-[inset_0_1px_0_rgba(255,255,255,0.4)] backdrop-blur-xl"
                        >
                          {specialty}
                        </span>
                      ))}
                    </div>
                  </div>
                  <div className="px-6 pt-5 pb-6">
                    <p className="text-[11px] font-medium uppercase tracking-[0.2em] text-[#A68445]">
                      {professional.role}
                    </p>
                    <h3 className="mt-2 font-serif text-[1.85rem] leading-none tracking-[-0.03em] text-[#1A140F]">
                      {professional.name}
                    </h3>
                    <p className="mt-4 text-sm leading-7 text-[#5E5348]">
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

"use client";

import Image from "next/image";
import { useState } from "react";

import type { BarraTone } from "@/data/barra";

export function BarraPhoto({
  src,
  alt,
  tone,
  eager = false,
}: {
  src: string;
  alt: string;
  tone: BarraTone;
  eager?: boolean;
}) {
  const [failed, setFailed] = useState(false);
  const [visible, setVisible] = useState(false);

  return (
    <div className={`barra-photo barra-photo--${tone}`}>
      {failed ? null : (
        <Image
          src={src}
          alt={alt}
          fill
          unoptimized
          sizes="(max-width: 639px) calc(100vw - 2.5rem), (max-width: 1279px) calc(50vw - 2.5rem), calc(33vw - 3rem)"
          className={visible ? "barra-photo-img is-on" : "barra-photo-img"}
          onLoad={() => setVisible(true)}
          onError={() => setFailed(true)}
          {...(eager ? { priority: true as const } : { loading: "lazy" as const })}
        />
      )}
    </div>
  );
}

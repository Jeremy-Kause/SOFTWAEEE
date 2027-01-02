// Landing page: ceritakan liburan ke asisten, pilih katalog sendiri, atau mulai dari kota tujuan.
"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { KindIcon } from "@/components/search/kind-icon";
import { Button } from "@/components/ui/button";
import { PHOTOS } from "@/lib/artwork";
import { CATALOG_KINDS, KIND_LABEL } from "@/lib/catalog-kinds";
import { ISLANDS } from "@/lib/stations";
import { saveTripRequest } from "@/lib/trip-request";

export function HomeHero() {
  const router = useRouter();
  const [request, setRequest] = useState("");

  const submit = () => {
    if (request.trim()) saveTripRequest(request.trim());
    router.push("/plan/new");
  };

  return (
    <main>
      <section className="-mt-(--header-height) bg-primary pt-(--header-height) text-primary-foreground">
        <div className="relative z-10 mx-auto flex max-w-312 flex-col gap-10 px-6 pt-8 md:pt-14">
          <h1 className="max-w-4xl text-[clamp(2.25rem,6vw,5.25rem)] leading-none tracking-[-0.045em]">
            Satu rencana untuk seluruh liburan
          </h1>

          <div className="flex flex-col gap-4 rounded-3xl bg-background p-4 text-foreground shadow-[0_20px_48px_-16px_rgba(28,43,51,0.45)] sm:p-6">
            <form
              className="flex flex-col gap-4"
              onSubmit={(event) => {
                event.preventDefault();
                submit();
              }}
            >
              <label htmlFor="liburan" className="title-md leading-tight font-semibold">
                Ceritakan liburan Anda
              </label>
              <div className="flex flex-wrap items-center gap-2 rounded-xl border border-input p-2 focus-within:border-primary focus-within:ring-3 focus-within:ring-ring/30">
                <textarea
                  id="liburan"
                  rows={1}
                  value={request}
                  onChange={(event) => setRequest(event.target.value)}
                  onKeyDown={(event) => {
                    if (event.key !== "Enter" || event.shiftKey || event.nativeEvent.isComposing) return;
                    event.preventDefault();
                    submit();
                  }}
                  placeholder="Contoh: dari Jakarta ke Jogja 5–7 Februari, 4 orang, naik kereta, budget 6 juta"
                  className="min-w-0 flex-[1_1_16rem] resize-none bg-transparent px-3 py-2.5 text-lg leading-normal placeholder:text-muted-foreground focus:outline-none max-sm:min-h-26"
                />
                <Button type="submit" size="lg" className="max-sm:w-full">
                  Susun dengan AI
                </Button>
              </div>
            </form>

            <p className="flex items-center gap-4 text-[0.9375rem] text-muted-foreground before:h-px before:flex-1 before:bg-border after:h-px after:flex-1 after:bg-border">
              atau pilih sendiri
            </p>

            <nav aria-label="Katalog" className="grid grid-cols-5 gap-1">
              {CATALOG_KINDS.map((kind) => (
                <Link
                  key={kind}
                  href={`/search/${kind}`}
                  className="flex min-h-23 flex-col items-center justify-center gap-2 rounded-xl font-semibold hover:ring-2 hover:ring-primary hover:ring-inset max-sm:text-sm sm:text-lg"
                >
                  <KindIcon kind={kind} size={36} className="text-primary" />
                  {KIND_LABEL[kind]}
                </Link>
              ))}
            </nav>
          </div>
        </div>

        <div className="relative -mt-[10vw] h-[clamp(23.75rem,56vw,68.75rem)] overflow-hidden bg-linear-to-b from-primary to-ring to-35%">
          <Image
            src={PHOTOS.bay.src}
            alt="Teluk berair biru dengan kapal-kapal dan perbukitan hijau"
            fill
            loading="eager"
            sizes="100vw"
            className="object-cover object-[20%_0] mask-[linear-gradient(180deg,transparent_0,#000_calc(10vw+16px))]"
          />
        </div>
      </section>

      <section aria-labelledby="tujuan" className="mx-auto max-w-312 px-6 pt-20 pb-10">
        <h2 id="tujuan" className="mb-6 text-[clamp(2rem,3.6vw,3rem)] leading-tight tracking-[-0.035em]">
          Mau ke mana?
        </h2>
        {ISLANDS.map(({ name, cities }) => (
          <div key={name} className="grid gap-x-8 gap-y-1 border-t py-5 md:grid-cols-[13rem_1fr] md:items-baseline">
            <h3 className="text-[1.0625rem] font-normal text-muted-foreground">{name}</h3>
            <ul className="flex flex-wrap gap-x-7">
              {cities.map((city) => (
                <li key={city.id}>
                  <Link
                    href={`/search?to=${city.id}`}
                    className="inline-flex min-h-12 items-center text-[clamp(1.375rem,2.4vw,2rem)] font-semibold tracking-[-0.03em] hover:text-primary"
                  >
                    {city.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </section>
    </main>
  );
}

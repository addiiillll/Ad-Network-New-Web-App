import Image from "next/image";

import { Wipe } from "@/components/home/wipe";

/** Each picture is narrower than the last, because each level reaches fewer people. */
const LEVELS = [
  { level: "Country", example: "India", image: "reach-country", alt: "A mountain valley and lake", width: "w-full" },
  { level: "State", example: "Maharashtra", image: "reach-state", alt: "A rocky coastline at dusk", width: "w-4/5" },
  { level: "City", example: "Mumbai", image: "reach-city", alt: "A city street between tall buildings", width: "w-3/5" },
  { level: "Pincode", example: "400050", image: "reach-pincode", alt: "People at a table in a neighbourhood cafe", width: "w-2/5" },
];

const CONTROLS = [
  {
    title: "Pay for what matters",
    body: "Bid per click, per thousand views, or per action.",
  },
  {
    title: "Set the pace",
    body: "Give a campaign a total and a daily budget. It stops when the money does.",
  },
  {
    title: "Don't wear people out",
    body: "Cap how many times one person sees your ad in a day.",
  },
];

export function Reach() {
  return (
    <section id="advertisers" className="scroll-mt-[72px] pt-28 lg:pt-44">
      <div className="page-container">
        <h2 className="section-title max-w-[22ch]">Reach a whole country, or one pincode</h2>

        <ul className="mt-12 grid gap-6 md:grid-cols-[6fr_4fr_3fr_1.7fr] md:gap-4 lg:mt-16">
          {LEVELS.map((item, index) => (
            <li key={item.level} className={`${item.width} md:w-auto`}>
              <Wipe className="h-40 overflow-hidden rounded-md md:h-[clamp(20rem,34vw,34rem)]" delay={index * 0.1}>
                <Image
                  src={`/images/home/${item.image}.jpg`}
                  alt={item.alt}
                  fill
                  sizes="(min-width: 768px) 42vw, 100vw"
                  className="object-cover"
                />
              </Wipe>
              <p className="mt-3 text-lg font-semibold leading-tight">{item.level}</p>
              <p className="text-base text-secondary-text">{item.example}</p>
            </li>
          ))}
        </ul>

        <dl className="mt-16 grid gap-x-10 gap-y-8 md:grid-cols-[1fr_1fr_1fr_auto] lg:mt-20">
          {CONTROLS.map((control) => (
            <div key={control.title} className="max-w-[22rem]">
              <dt className="text-xl font-semibold tracking-[-0.015em]">{control.title}</dt>
              <dd className="mt-1.5 leading-relaxed text-secondary-text">{control.body}</dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  );
}

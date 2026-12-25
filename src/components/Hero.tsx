import { Cloth, Collar } from "@/components/Cloth";

const buttonCls =
  "inline-flex items-center justify-center min-h-[48px] px-6 py-3 rounded-lg font-semibold text-[16px] no-underline transition-colors focus-visible:outline-fk-white";

/** Built like a kanga: a border on all four sides, a field, and a strip with a message */
const Hero = () => (
  <section className="px-8 pt-[100px] max-md:px-5 max-md:pt-[92px]" id="hero">
    <div className="relative max-w-[1400px] mx-auto p-6 max-md:p-3">
      <Cloth craft="kanga" className="absolute inset-0 h-full" />

      <div className="relative bg-kenya-green text-fk-white overflow-hidden">
        <Collar className="hidden min-[1160px]:block absolute w-[540px] left-[720px] min-[1400px]:left-[780px] top-1/2 -translate-y-1/2" />

        <div className="relative max-w-[720px] px-16 py-16 max-md:px-4 max-md:py-10">
          <h1 className="font-display leading-none mb-5" style={{ fontSize: "clamp(28px, 6vw, 72px)" }}>
            Know who governs you
          </h1>
          <p className="leading-normal mb-6" style={{ fontSize: "clamp(17px, 2vw, 20px)" }}>
            Every leader, every office, every salary — mapped from the President to your Village Elder. Because informed citizens build a stronger Kenya.
          </p>
          <blockquote className="mb-8">
            "Be the change you want to see" — <span className="font-semibold">Sammy Masamki</span>
          </blockquote>
          <div className="flex flex-wrap gap-3">
            <a href="#structure" className={`${buttonCls} bg-fk-black text-fk-white hover:bg-kenya-red`}>
              Explore the Structure
            </a>
            <a href="#quiz" className={`${buttonCls} bg-fk-white text-fk-black hover:bg-fk-cream`}>
              Test Your Knowledge
            </a>
          </div>
        </div>
      </div>

      <p lang="sw" className="relative bg-fk-white text-fk-black text-center font-display text-[18px] py-2.5">
        <span className="tracking-[.06em]">HARAMBEE</span>
      </p>
    </div>
  </section>
);

export default Hero;

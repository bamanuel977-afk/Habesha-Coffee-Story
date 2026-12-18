import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { Jebena3DViewer } from '../components/Jebena3DViewer';

const PREP_STEPS = [
  {
    step: '01',
    title: 'Ketema & Frankincense (Etan)',
    detail:
      'Freshly cut green grass is spread across the floor as frankincense resin smolders over glowing charcoal, welcoming guests into a fragrant sanctuary.',
    image: '/src/assets/images/coffee_house_interior_1796641370561.jpg',
    caption: 'Warm Ethiopian hospitality sanctuary prepared with fresh ketema grass and incense.',
  },
  {
    step: '02',
    title: 'Washing & Pan-Roasting Green Beans',
    detail:
      'Raw Ethiopian heirloom beans are washed by hand and roasted slowly in a shallow pan (mitad) over embers until glossy and crackling, then wafted to every guest.',
    image: '/src/assets/images/ethiopian_highlands_origin_1796641371607.jpg',
    caption: 'Traceable highland heirloom beans washed by hand and pan-roasted slowly over embers.',
  },
  {
    step: '03',
    title: 'Pounding with Mortar & Pestle',
    detail:
      'While still warm from the flame, the roasted coffee is ground cleanly using a traditional wooden mukecha and zenezena to release dense volatile oils.',
    image: '/src/assets/images/coffee_sidama_beans_1796641369895.jpg',
    caption: 'Freshly roasted Ethiopian beans ground warm to preserve rich volatile oils.',
  },
  {
    step: '04',
    title: 'Steeping Inside the Black Clay Jebena',
    detail:
      'Fresh spring water simmers inside the hand-burnished black clay jebena before the grounds are folded in and rested calmly on a woven matot ring.',
    image: '/src/assets/images/coffee_jebena_set_1796641371225.jpg',
    caption: 'Hand-fired black clay jebena retaining gentle radiant heat beside porcelain finjals.',
  },
  {
    step: '05',
    title: 'The Elevated Pour',
    detail:
      'Lifted high above porcelain finjal cups, the jebena pours a steady dark ribbon in a single continuous sweep without disturbing the settled grounds.',
    image: '/src/assets/images/hero_ceremony_scene_1796641345492.jpg',
    caption: 'Lifted high above porcelain finjals for an unbroken, velvety first pour.',
  },
];

const THREE_ROUNDS = [
  {
    name: 'Abol',
    amharic: 'አቦል',
    order: 'First Round',
    description:
      'The richest, most concentrated extraction. Bold aromatics, syrupy crema, and vibrant regional character celebrate the opening of conversation.',
  },
  {
    name: 'Tona',
    amharic: 'ቶና',
    order: 'Second Round',
    description:
      'Fresh water rejoins the grounds inside the jebena, yielding a softer, sweeter, floral cup that deepens fellowship around the table.',
  },
  {
    name: 'Baraka',
    amharic: 'በረካ',
    order: 'Third Round · The Blessing',
    description:
      'Light, delicate, and restorative. Staying through Baraka bestows blessing upon the household and honors the hospitality shared.',
  },
];

export const ExperiencePage: React.FC = () => {
  const [activePrepIdx, setActivePrepIdx] = useState(0);

  return (
    <div className="bg-[#F4EFE5] pt-24 text-[#21170F]">
      {/* Hero Banner */}
      <section className="bg-[#21170F] py-16 text-[#F4EFE5]">
        <div className="mx-auto max-w-7xl px-6 lg:px-10">
          <p className="text-xs tracking-[0.2em] uppercase text-[#D7B98A]">
            Buna Tetu · Ethiopian Coffee Heritage
          </p>
          <div className="mt-3 flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
            <h1 className="max-w-3xl font-serif text-4xl font-semibold sm:text-5xl">
              The Traditional Ethiopian Coffee Ceremony
            </h1>
            <Link
              to="/locations?type=private_ceremony"
              className="inline-flex items-center gap-2 bg-[#D7B98A] px-6 py-3.5 text-xs font-semibold text-[#21170F] hover:bg-[#E5CBA1] whitespace-nowrap shrink-0"
            >
              Book a Private Coffee Ceremony
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
          <p className="mt-5 max-w-2xl text-sm leading-relaxed text-[#E3D8C7]">
            In Ethiopia, an invitation to “Buna Tetu” — drink coffee — is an invitation to slow
            down, honor community, and experience coffee as living ceremony from raw green bean to
            final blessing.
          </p>
        </div>
      </section>

      {/* Interactive 3D Jebena & Ceremony Table Inspector */}
      <section className="mx-auto max-w-7xl px-6 py-16 lg:px-10">
        <div className="mb-6 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <p className="text-xs tracking-[0.18em] uppercase text-[#593C29]">
              360° Interactive Ceramic & Vessel Study
            </p>
            <h2 className="mt-1 font-serif text-3xl font-semibold">
              Inspect the Jebena, Finjal & Rekebot
            </h2>
          </div>
          <p className="text-xs text-[#593C29]">
            Click any 3D vessel for cultural notes or press “Pour Buna” in the bottom dock.
          </p>
        </div>

        <Jebena3DViewer />
      </section>

      {/* Interactive Step-by-Step Preparation Sequence */}
      <section className="border-y border-[#E3D8C7] bg-[#FAF7F2] py-20">
        <div className="mx-auto max-w-7xl px-6 lg:px-10">
          <p className="text-xs tracking-[0.18em] uppercase text-[#593C29]">
            Five Ritual Movements
          </p>
          <h2 className="mt-2 font-serif text-3xl font-semibold sm:text-4xl">
            From Raw Highland Bean to Fragrant Finjal
          </h2>

          <div className="mt-10 grid gap-8 lg:grid-cols-12">
            <div className="space-y-2 lg:col-span-5">
              {PREP_STEPS.map((item, idx) => (
                <button
                  key={item.step}
                  type="button"
                  onClick={() => setActivePrepIdx(idx)}
                  className={`flex w-full items-center justify-between border px-5 py-4 text-left transition-colors cursor-pointer ${
                    idx === activePrepIdx
                      ? 'border-[#21170F] bg-[#21170F] text-[#F4EFE5]'
                      : 'border-[#E3D8C7] bg-[#F4EFE5] text-[#21170F] hover:border-[#21170F]'
                  }`}
                >
                  <span className="font-serif text-xl font-semibold">
                    {item.step}. {item.title}
                  </span>
                </button>
              ))}
            </div>

            <div className="flex flex-col justify-between border border-[#E3D8C7] bg-[#21170F] p-8 text-[#F4EFE5] lg:col-span-7">
              <div>
                <p className="font-mono text-xs text-[#D7B98A]">
                  Stage {PREP_STEPS[activePrepIdx].step} of 05
                </p>
                <h3 className="mt-3 font-serif text-3xl font-semibold">
                  {PREP_STEPS[activePrepIdx].title}
                </h3>
                <p className="mt-4 text-base leading-relaxed text-[#E3D8C7]">
                  {PREP_STEPS[activePrepIdx].detail}
                </p>
              </div>
              <div className="mt-8 overflow-hidden border border-[#D7B98A]/20">
                <img
                  src={PREP_STEPS[activePrepIdx].image}
                  alt={PREP_STEPS[activePrepIdx].title}
                  referrerPolicy="no-referrer"
                  className="h-60 w-full object-cover"
                />
                <p className="bg-[#17100B] px-4 py-2.5 text-xs text-[#E3D8C7]/85">
                  {PREP_STEPS[activePrepIdx].caption}
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* The Three Traditional Rounds: Abol, Tona, Baraka */}
      <section className="mx-auto max-w-7xl px-6 py-20 lg:px-10">
        <div className="max-w-2xl">
          <p className="text-xs tracking-[0.18em] uppercase text-[#593C29]">
            The Three Sacred Pours
          </p>
          <h2 className="mt-2 font-serif text-3xl font-semibold sm:text-4xl">
            Abol, Tona, and Baraka
          </h2>
        </div>

        <div className="mt-10 grid gap-8 md:grid-cols-3">
          {THREE_ROUNDS.map((round) => (
            <article key={round.name} className="border border-[#E3D8C7] bg-[#FAF7F2] p-7">
              <div className="flex items-baseline justify-between">
                <span className="text-xs font-medium text-[#593C29]">{round.order}</span>
                <span className="font-serif text-2xl text-[#C4A06B]">{round.amharic}</span>
              </div>
              <h3 className="mt-3 font-serif text-3xl font-semibold text-[#21170F]">
                {round.name}
              </h3>
              <p className="mt-3 text-sm leading-relaxed text-[#593C29]">{round.description}</p>
            </article>
          ))}
        </div>

        <div className="mt-14 flex flex-col items-start justify-between gap-6 border border-[#21170F]/15 bg-[#334536] p-8 text-[#F4EFE5] sm:flex-row sm:items-center">
          <div>
            <h3 className="font-serif text-2xl font-semibold">
              Experience a Live Ceremony in Addis Ababa
            </h3>
            <p className="mt-1 text-sm text-[#E3D8C7]">
              Private ceremonies hosted daily with fresh pan-roasted single-origin beans and
              traditional snacks (kolo).
            </p>
          </div>
          <Link
            to="/locations?type=private_ceremony"
            className="bg-[#D7B98A] px-6 py-3 text-xs font-semibold text-[#21170F] hover:bg-[#E5CBA1] whitespace-nowrap shrink-0"
          >
            Reserve Ceremony Table
          </Link>
        </div>
      </section>
    </div>
  );
};

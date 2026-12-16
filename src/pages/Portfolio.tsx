import type { PageRoute } from '../types/routes';

interface PortfolioProps {
  onNavigate: (page: PageRoute) => void;
}

export default function Portfolio({ onNavigate }: PortfolioProps) {

  return (
    <div
      className="min-h-screen flex flex-col text-[#f3f4f6] leading-[1.6] antialiased"
      style={{
        fontFamily: '"Inter", "Hind Siliguri", sans-serif',
        background:
          'radial-gradient(circle at 75% 45%, rgba(99, 91, 255, 0.14), transparent 45%), #0f0e15',
      }}
    >
      {/* Navbar */}
      <header className="py-[1.4rem] border-b border-white/[0.08]">
        <div className="w-[min(1140px,90%)] mx-auto flex flex-wrap items-center justify-between gap-4">
          <button
            type="button"
            onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
            className="inline-flex items-center gap-[0.6rem] text-[#f3f4f6] font-extrabold tracking-[0.04em] text-[0.95rem] cursor-pointer"
          >
            <span className="bg-[#635bff] text-white px-2 py-1 rounded-[6px] text-[0.85rem]">
              W.
            </span>
            <span>WAKILUZZAMAN</span>
          </button>

          <nav className="flex flex-wrap items-center gap-4 md:gap-6 text-[0.9rem] font-medium">
            <button
              type="button"
              onClick={() => onNavigate('portfolio')}
              className="px-4 py-1.5 rounded-full bg-[#635bff] text-white font-semibold cursor-pointer"
            >
              My Portfolio
            </button>
            <button
              type="button"
              onClick={() => onNavigate('projects')}
              className="text-[#9ca3af] hover:text-white transition cursor-pointer"
            >
              My Projects ↗
            </button>
          </nav>
        </div>
      </header>

      {/* Hero */}
      <main className="py-[4.5rem] pb-24 flex-1">
        <div className="w-[min(1140px,90%)] mx-auto grid grid-cols-1 min-[860px]:grid-cols-[1.1fr_0.9fr] items-center gap-14">
          {/* Left Content */}
          <div>
            <div className="inline-flex items-center gap-[0.55rem] px-4 py-[0.45rem] rounded-full bg-white/[0.04] border border-white/[0.08] text-[#a5a6f6] text-[0.76rem] font-semibold tracking-[0.08em] mb-[1.6rem]">
              <span className="w-[7px] h-[7px] rounded-full bg-[#818cf8]" />
              DEVELOPER &amp; CREATIVE MAKER
            </div>

            <h1 className="text-[clamp(3rem,6vw,4.8rem)] font-extrabold leading-[1.05] tracking-[-0.02em] mb-[1.4rem]">
              Hi, I&apos;m <br />
              <span>WAKIL</span>
            </h1>

            <p className="text-[#9ca3af] text-[1.05rem] max-w-[460px] mb-[2.2rem]">
              I turn curious ideas into playful digital experiences. Explore a little corner of the internet made with care.
            </p>

            <button
              type="button"
              onClick={() => onNavigate('projects')}
              className="inline-block bg-[#635bff] hover:bg-[#746dff] text-white font-semibold text-[0.95rem] px-7 py-[0.9rem] rounded-[10px] shadow-[0_10px_25px_rgba(99,91,255,0.35)] hover:-translate-y-0.5 transition duration-200 cursor-pointer"
            >
              Explore my projects ↗
            </button>
          </div>

          {/* Right Code Card */}
          <div className="relative flex justify-start min-[860px]:justify-center mt-6 min-[860px]:mt-0">
            <div
              className="w-full max-w-[430px] border border-white/[0.08] rounded-[18px] p-6 pb-8 shadow-[0_25px_50px_rgba(0,0,0,0.45)] min-[860px]:rotate-[3.5deg] hover:rotate-0 transition-transform duration-300 ease-out"
              style={{ background: 'linear-gradient(145deg, #1d1c27, #14131c)' }}
            >
              <div className="flex gap-[0.45rem] mb-[1.6rem]">
                <span className="w-2.5 h-2.5 rounded-full bg-[#ff5f56]" />
                <span className="w-2.5 h-2.5 rounded-full bg-[#ffbd2e]" />
                <span className="w-2.5 h-2.5 rounded-full bg-[#27c93f]" />
              </div>

              <pre
                className="text-[0.92rem] leading-[1.85] text-[#e5e7eb] overflow-x-auto m-0"
                style={{ fontFamily: '"Fira Code", monospace' }}
              >
                <code>
                  <span className="text-[#8b5cf6]">const</span>{' '}
                  <span className="text-[#60a5fa]">littleJoy</span> = {'{\n'}
                  {'  '}
                  <span className="text-[#93c5fd]">idea</span>:{' '}
                  <span className="text-[#fbbf24]">&quot;something lovely&quot;</span>,{'\n'}
                  {'  '}
                  <span className="text-[#93c5fd]">madeWith</span>:{' '}
                  <span className="text-[#fbbf24]">&quot;care + code&quot;</span>,{'\n'}
                  {'  '}
                  <span className="text-[#93c5fd]">feeling</span>:{' '}
                  <span className="text-[#fbbf24]">&quot;✨&quot;</span>
                  {'\n};\n\n'}
                  <span className="text-[#38bdf8]">create</span>(
                  <span className="text-[#60a5fa]">littleJoy</span>);
                </code>
              </pre>
            </div>

            <div className="absolute -bottom-3.5 right-2 bg-[#23222f] border border-white/[0.08] text-[#e5e7eb] text-[0.82rem] font-medium px-[1.1rem] py-[0.55rem] rounded-full shadow-[0_10px_25px_rgba(0,0,0,0.35)] -rotate-[3deg]">
              ✦ Made to make you smile
            </div>
          </div>
        </div>
      </main>

      {/* Projects Section */}
      <section id="projects" className="py-16 border-t border-white/[0.08]">
        <div className="w-[min(1140px,90%)] mx-auto">
          <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
            <div>
              <h2 className="text-[1.8rem] font-bold mb-1">My Projects</h2>
              <p className="text-[#9ca3af]">ইন্টারঅ্যাক্টিভ ডিজিটাল গিফট ও স্পেশাল ওয়েব এক্সপেরিয়েন্স প্রজেক্টসমূহ।</p>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('projects')}
              className="bg-[#635bff] hover:bg-[#746dff] text-white font-semibold text-sm px-5 py-2.5 rounded-[10px] shadow-[0_8px_20px_rgba(99,91,255,0.3)] transition cursor-pointer"
            >
              Open My Projects ↗
            </button>
          </div>
        </div>
      </section>
    </div>
  );
}

import Image from "next/image";
import Link from "next/link";
import { InstagramLogo, TiktokLogo } from "@phosphor-icons/react/ssr";
import { FaqAccordion } from "./components/faq-accordion";

const flexibilityPoints = [
  {
    title: "Atur layanan sesuai usaha Anda",
    description:
      "Sesuaikan Langganan dan Katering Acara dengan kebutuhan usaha.",
    src: "/assets/landing/atur-layanan.webp",
    alt: "Pemilik katering menata nasi box di dapur",
  },
  {
    title: "Pantau lewat dashboard",
    description:
      "Lihat ringkasan usaha dan laporan operasional dalam satu tampilan.",
    src: "/assets/landing/pantau-dashboard.webp",
    alt: "Pemilik katering memeriksa pesanan lewat tablet di dapur",
  },
  {
    title: "Toko online untuk pelanggan",
    description:
      "Tampilkan katalog dan pilihan layanan katering melalui halaman usaha Anda.",
    src: "/assets/landing/toko-online.webp",
    alt: "Pelanggan tersenyum memegang kotak katering di rumah",
  },
];

const focusRing =
  "focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#8ab69a]";
const ctaClasses =
  "inline-block max-w-full self-center cursor-pointer overflow-hidden whitespace-nowrap rounded-full border-2 border-black bg-black px-5 py-2 text-base font-bold tracking-[-0.01em] text-white no-underline transition-colors duration-150 ease-out focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent active:bg-black disabled:opacity-100 group-hover/trial:bg-[#3f3f43] motion-reduce:transition-none";

export default function Home() {
  return (
    <>
      <a
        className={`fixed left-3 top-3 z-20 -translate-y-[160%] rounded-lg bg-ink px-4 py-3 text-white transition-transform focus:translate-y-0 ${focusRing} motion-reduce:transition-none`}
        href="#konten"
      >
        Langsung ke konten
      </a>

      <header className="sticky top-0 z-10 border-b border-line/70 bg-page/95 backdrop-blur-[14px]">
        <div className="mx-auto flex min-h-[4.5rem] w-[calc(100%_-_3rem)] max-w-[1520px] items-center gap-4 max-[680px]:min-h-16 max-[680px]:w-[calc(100%_-_2rem)] max-[680px]:gap-2">
          <a
            aria-label="Sajiola, beranda"
            className={`inline-flex shrink-0 items-center no-underline ${focusRing}`}
            href="#awal"
          >
            <Image
              alt=""
              className="block h-auto w-[8.75rem] max-[680px]:w-[6.5rem]"
              height={756}
              src="/assets/sajiola-wordmark-hijau-tua.png"
              width={1971}
            />
          </a>
          <nav
            aria-label="Navigasi utama"
            className="group/site-nav relative ml-[clamp(1rem,2vw,1.5rem)] flex items-center gap-0.5 before:pointer-events-none before:absolute before:left-0 before:top-0 before:h-full before:w-[calc(100%_+_4rem)] before:-translate-x-8 before:content-[''] max-[680px]:ml-2 max-[680px]:gap-[0.4rem]"
          >
            <a
              className={`relative z-[1] px-3 py-2 text-lg text-muted no-underline transition-[opacity,color] duration-300 ease-out hover:text-accent-strong hover:opacity-100 focus-visible:opacity-100 ${focusRing} lg:group-hover/site-nav:opacity-50 lg:group-hover/site-nav:hover:opacity-100 max-[680px]:px-0 max-[680px]:text-base motion-reduce:transition-none`}
              href="#layanan"
            >
              Layanan
            </a>
            <a
              className={`relative z-[1] px-3 py-2 text-lg text-muted no-underline transition-[opacity,color] duration-300 ease-out hover:text-accent-strong hover:opacity-100 focus-visible:opacity-100 ${focusRing} lg:group-hover/site-nav:opacity-50 lg:group-hover/site-nav:hover:opacity-100 max-[680px]:px-0 max-[680px]:text-base motion-reduce:transition-none`}
              href="#product-pages-title"
            >
              Fitur
            </a>
            <a
              className={`relative z-[1] px-3 py-2 text-lg text-muted no-underline transition-[opacity,color] duration-300 ease-out hover:text-accent-strong hover:opacity-100 focus-visible:opacity-100 ${focusRing} lg:group-hover/site-nav:opacity-50 lg:group-hover/site-nav:hover:opacity-100 max-[680px]:px-0 max-[680px]:text-base motion-reduce:transition-none`}
              href="#faq-title"
            >
              FAQ
            </a>
          </nav>
          <div className="ml-auto flex items-center gap-[clamp(1rem,2vw,2rem)] max-[680px]:hidden">
            <Link
              className="whitespace-nowrap py-2 text-base text-black hover:underline hover:underline-offset-4 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-accent"
              href="/masuk"
            >
              Login
            </Link>
            <span className="group/trial inline-flex items-center">
              <button
                aria-label="Mulai gratis, belum tersedia untuk publik"
                className={ctaClasses}
                disabled
                type="button"
              >
                Mulai gratis
              </button>
            </span>
          </div>
        </div>
      </header>

      <main id="konten">
        <section
          aria-labelledby="hero-title"
          className="sm:-mt-hero-top mx-auto flex aspect-[20/9] w-full max-w-[1720px] flex-col items-center justify-center bg-[#f2f2f2] bg-cover bg-center bg-no-repeat px-4 pt-[2%] pb-[7%] text-center max-[680px]:aspect-auto max-[680px]:min-h-[min(52rem,calc(100dvh_-_4.5rem))] max-[680px]:pt-8 max-[680px]:pb-[clamp(4rem,8vh,6rem)]"
          id="awal"
          style={{ backgroundImage: "url(/assets/hero-dasbor.png)" }}
        >
          <div className="mx-auto flex w-full max-w-[74rem] flex-col items-center">
            <h1
              className="mb-[1.4rem] max-w-[24ch] text-balance text-[clamp(3rem,4.2vw,4.5rem)] font-normal leading-[1.02] tracking-[-0.055em] max-[680px]:text-[clamp(2.8rem,11vw,3.5rem)]"
              id="hero-title"
            >
              Satu platform untuk katering langganan dan acara
            </h1>
            <p className="mb-12 max-w-[55rem] text-[clamp(1.05rem,1.4vw,1.2rem)] leading-[1.65] text-muted max-[680px]:text-base">
              Rancang layanan langganan berbasis porsi dan kelola pesanan acara
              di satu tempat.
            </p>
            <div className="flex translate-y-4 flex-wrap items-center justify-center gap-5 max-[680px]:gap-4">
              <span className="group/trial inline-flex items-center">
                <button
                  aria-label="Mulai gratis, belum tersedia untuk publik"
                  className={`${ctaClasses} !min-w-[10.25rem] !px-6 !py-3 !text-lg`}
                  disabled
                  type="button"
                >
                  Mulai gratis
                </button>
              </span>
            </div>
            <p className="mt-[1.35rem] translate-y-4 text-sm text-muted">
              Sudah punya akun?{" "}
              <Link
                className="text-ink underline underline-offset-4 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-accent"
                href="/masuk"
              >
                Login untuk mengatur Sajiola-mu
              </Link>
            </p>
          </div>
        </section>

        <section
          aria-labelledby="layanan"
          className="mx-auto w-[calc(100%_-_3rem)] max-w-[74rem] py-[clamp(5rem,10vw,9rem)] max-[680px]:w-[calc(100%_-_2rem)]"
        >
          <h2
            className="richtext scroll-mt-24 mb-[clamp(2.25rem,5vw,4rem)] max-w-[16ch] text-t5 text-balance max-[680px]:text-[clamp(2.2rem,10vw,3rem)]"
            id="layanan"
          >
            Atur layanan sesuai kebutuhan usaha Anda
          </h2>
          <div className="grid grid-cols-3 gap-6 max-[680px]:grid-cols-1">
            {flexibilityPoints.map((point) => (
              <article key={point.title}>
                <div className="relative aspect-[4/5] overflow-hidden bg-[#f2f2f2]">
                  <Image
                    alt={point.alt}
                    className="object-cover"
                    fill
                    quality={90}
                    sizes="(max-width: 680px) 100vw, 33vw"
                    src={point.src}
                  />
                </div>
                <div className="mt-5 border-t border-line pt-5">
                  <h3 className="mb-2 text-[1.35rem] font-[620] tracking-[-0.035em]">
                    {point.title}
                  </h3>
                  <p className="richtext mb-0 pt-2 text-body-base text-ink opacity-body">
                    {point.description}
                  </p>
                </div>
              </article>
            ))}
          </div>
        </section>

        <section
          aria-labelledby="product-pages-title"
          className="mx-auto w-[calc(100%_-_3rem)] max-w-[74rem] pb-[clamp(5rem,10vw,9rem)] max-[680px]:w-[calc(100%_-_2rem)]"
        >
          <h2
            className="richtext scroll-mt-24 max-w-[24ch] text-t5 text-balance"
            id="product-pages-title"
          >
            Segala yang Anda butuhkan
            <br />
            untuk mengelola usaha katering
          </h2>
          <p className="richtext mb-0 mt-4 max-w-[65ch] pt-2 text-body-base text-ink opacity-body">
            Sajiola dirancang dengan halaman Langganan, pesanan Acara, dashboard
            laporan, dan toko online untuk pelanggan.
          </p>
        </section>

        <div aria-hidden="true" className="w-full overflow-hidden">
          <div className="relative h-[clamp(32rem,55vw,48rem)] w-full max-[680px]:h-[28rem]">
            <Image
              alt=""
              className="object-cover object-[85%_50%] max-[560px]:hidden"
              fill
              quality={90}
              sizes="100vw"
              src="/assets/landing/penyiapan-pesanan.webp"
            />
            <Image
              alt=""
              className="hidden object-cover max-[560px]:block"
              fill
              quality={90}
              sizes="100vw"
              src="/assets/landing/penyiapan-pesanan-potong.webp"
            />
          </div>
        </div>

        <FaqAccordion />

        <section
          aria-labelledby="closing-cta-title"
          className="flex min-h-[32rem] w-full flex-col items-center justify-center bg-[#015f1d] px-6 py-24 text-center text-white max-[680px]:min-h-[28rem] max-[680px]:py-16"
        >
          <h2
            className="richtext max-w-[20ch] text-t5 text-balance text-white"
            id="closing-cta-title"
          >
            Kelola usaha katering dengan cara Anda
          </h2>
          <span className="group/closing-cta mt-8 inline-flex items-center">
            <button
              aria-label="Mulai gratis, belum tersedia untuk publik"
              className="inline-block min-w-[15rem] max-w-full cursor-pointer overflow-hidden whitespace-nowrap rounded-full border-2 border-white bg-white px-7 py-3 text-lg font-bold tracking-[-0.01em] text-black transition-colors duration-150 ease-out group-hover/closing-cta:bg-[#f2f2f2] disabled:opacity-100 motion-reduce:transition-none"
              disabled
              type="button"
            >
              Mulai gratis
            </button>
          </span>
          <p className="mb-0 mt-4 text-sm text-white/75">
            Sudah punya akun?{" "}
              <span className="cursor-pointer text-white underline underline-offset-4 transition-colors duration-150 hover:no-underline hover:text-white/75 motion-reduce:transition-none">
              Login untuk mengatur Sajiola-mu
            </span>
          </p>
        </section>
      </main>

      <footer className="bg-white text-ink">
        <div className="mx-auto w-[calc(100%_-_3rem)] max-w-[1520px] max-[680px]:w-[calc(100%_-_2rem)]">
          <div className="grid min-h-[24rem] grid-cols-[0.86fr_4fr] gap-12 border-b border-line py-20 max-[680px]:min-h-0 max-[680px]:grid-cols-1 max-[680px]:gap-10 max-[680px]:py-10">
            <div>
              <Image
                alt="Sajiola"
                className="h-[3.25rem] w-[3.25rem]"
                height={1024}
                src="/assets/sajiola-inisial-hijau-tua.png"
                width={1024}
              />
            </div>

            <nav aria-label="Navigasi footer" className="grid grid-cols-4 gap-8 max-[680px]:grid-cols-2">
              <div className="flex flex-col items-start gap-3">
                <span className="mb-1 text-xl font-medium">Sajiola</span>
                <span className="text-lg text-muted">Beranda</span>
                <span className="text-lg text-muted">Layanan</span>
              </div>
              <div className="flex flex-col items-start gap-3">
                <span className="mb-1 text-xl font-medium">Produk</span>
                <span className="text-lg text-muted">Langganan</span>
                <span className="text-lg text-muted">Katering Acara</span>
                <span className="text-lg text-muted">Dashboard</span>
              </div>
              <div className="flex flex-col items-start gap-3">
                <span className="mb-1 text-xl font-medium">Pelanggan</span>
                <span className="text-lg text-muted">Toko Online</span>
              </div>
              <div className="flex flex-col items-start gap-3">
                <span className="mb-1 text-xl font-medium">Bantuan</span>
                <span className="text-lg text-muted">FAQ</span>
              </div>
            </nav>
          </div>

          <div className="flex min-h-[8.5rem] items-center justify-between gap-6 py-5 max-[680px]:min-h-0 max-[680px]:flex-col max-[680px]:items-start max-[680px]:gap-5">
            <div className="flex flex-wrap items-center gap-x-6 gap-y-3 text-base text-muted">
              <span>© 2026 Sajiola</span>
              <span>Kebijakan Privasi</span>
              <span>Syarat &amp; Ketentuan</span>
            </div>
            <div aria-label="Media sosial Sajiola" className="flex items-center gap-5">
              <span aria-label="Instagram" className="grid size-9 place-items-center rounded-full bg-black text-white" role="img">
                <InstagramLogo aria-hidden="true" size={22} weight="fill" />
              </span>
              <span aria-label="TikTok" className="grid size-9 place-items-center rounded-full bg-black text-white" role="img">
                <TiktokLogo aria-hidden="true" size={22} weight="fill" />
              </span>
            </div>
          </div>
        </div>
      </footer>
    </>
  );
}

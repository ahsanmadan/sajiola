function AssetPlaceholder({ label }: { label: string }) {
  return (
    <div
      className="asset-placeholder"
      role="img"
      aria-label={`Aset belum tersedia: ${label}`}
    >
      <span className="asset-placeholder__mark" aria-hidden="true">
        ＋
      </span>
      <span className="asset-placeholder__label">Aset belum tersedia</span>
      <span className="asset-placeholder__detail">{label}</span>
    </div>
  );
}

const faqs = [
  {
    question: "Apa itu Sajiola?",
    answer:
      "Sajiola adalah platform web yang sedang dikembangkan untuk membantu pengelolaan usaha katering, dengan layanan Langganan dan Katering Acara.",
  },
  {
    question: "Apakah Sajiola sudah bisa digunakan?",
    answer:
      "Sajiola masih dalam pengembangan dan belum tersedia untuk penggunaan publik.",
  },
  {
    question: "Apa yang dimaksud dengan preview di halaman ini?",
    answer:
      "Preview adalah tempat untuk menampilkan aset produk saat tersedia. Kotak abu-abu menandai aset yang belum disiapkan; bukan tampilan produk live.",
  },
  {
    question: "Apakah pembayaran dan notifikasi sudah terhubung ke layanan produksi?",
    answer:
      "Belum. Rancangan pembayaran menggunakan Xendit Sandbox dengan uang virtual. Notifikasi masih dirancang memakai mock provider dan ledger simulasi.",
  },
];

export default function Home() {
  return (
    <>
      <a className="skip-link" href="#konten">
        Langsung ke konten
      </a>

      <header className="site-header">
        <div className="shell site-header__inner">
          <a aria-label="Sajiola, beranda" className="wordmark" href="#awal">
            sajiola<span>.</span>
          </a>
          <nav aria-label="Navigasi utama" className="site-nav">
            <a href="#layanan">Layanan</a>
            <a href="#cara-kerja">Cara kerja</a>
            <a href="#faq">FAQ</a>
          </nav>
          <a className="button button--small" href="#layanan">
            Kenali Sajiola
          </a>
        </div>
      </header>

      <main id="konten">
        <section aria-labelledby="hero-title" className="hero shell" id="awal">
          <div className="hero__copy">
            <p className="eyebrow">Platform pengelolaan katering</p>
            <h1 id="hero-title">Satu platform.<br />Dua layanan.</h1>
            <p className="hero__description">
              Sajiola sedang dikembangkan untuk membantu usaha katering
              merencanakan layanan Langganan berbasis porsi dan Katering Acara.
            </p>
            <div className="hero__actions">
              <a className="button" href="#cara-kerja">
                Jelajahi cara kerja
              </a>
              <a className="text-link" href="#preview">
                Lihat area preview
              </a>
            </div>
            <p className="development-note">
              Dalam pengembangan · Belum tersedia untuk penggunaan publik
            </p>
          </div>
          <div className="hero__visual" id="preview">
            <AssetPlaceholder label="Visual utama Sajiola" />
            <span className="preview-caption">Area visual utama</span>
          </div>
        </section>

        <section aria-labelledby="services-title" className="section shell" id="layanan">
          <div className="section-intro">
            <h2 id="services-title">Dua layanan. Kebutuhan yang berbeda.</h2>
            <p>
              Sajiola dirancang untuk membedakan pola Langganan dan Acara,
              sambil menjaga gambaran operasional tetap terhubung.
            </p>
          </div>
          <div className="service-list">
            <article className="service-item">
              <span className="service-item__index" aria-hidden="true">01</span>
              <div>
                <h3>Katering Langganan</h3>
                <p>
                  Rancangan pengelolaan jatah per porsi, kalender pemenuhan,
                  serta tindakan Pause, Resume, dan Lewati Tanggal.
                </p>
              </div>
              <span className="service-item__tag">Berbasis porsi</span>
            </article>
            <article className="service-item">
              <span className="service-item__index" aria-hidden="true">02</span>
              <div>
                <h3>Katering Acara</h3>
                <p>
                  Rancangan alur pesanan acara dengan kapasitas, konfirmasi,
                  serta tahapan DP dan pelunasan.
                </p>
              </div>
              <span className="service-item__tag">Berbasis pesanan</span>
            </article>
          </div>
        </section>

        <section aria-labelledby="flow-title" className="flow-section" id="cara-kerja">
          <div className="shell flow-section__inner">
            <div className="section-intro section-intro--narrow">
              <h2 id="flow-title">Rencanakan alurnya, sebelum hari layanan.</h2>
              <p>
                Ini gambaran konsep, bukan jaminan bahwa seluruh proses sudah
                berjalan otomatis.
              </p>
            </div>
            <ol className="flow-list">
              <li>
                <span className="flow-list__number">01</span>
                <h3>Atur layanan</h3>
                <p>Siapkan katalog, paket, dan pilihan layanan.</p>
              </li>
              <li>
                <span className="flow-list__number">02</span>
                <h3>Kelola pesanan</h3>
                <p>Pisahkan kebutuhan Langganan dan Katering Acara.</p>
              </li>
              <li>
                <span className="flow-list__number">03</span>
                <h3>Periksa kapasitas</h3>
                <p>Rancangan kapasitas dapat dipilih harian atau per-slot.</p>
              </li>
              <li>
                <span className="flow-list__number">04</span>
                <h3>Siapkan pemenuhan</h3>
                <p>Rencanakan fulfillment dan pengantaran per kebutuhan.</p>
              </li>
            </ol>
          </div>
        </section>

        <section aria-labelledby="preview-title" className="section shell preview-section">
          <div className="section-intro">
            <h2 id="preview-title">Ruang untuk melihat Sajiola.</h2>
            <p>
              Preview antarmuka akan ditambahkan setelah aset produk siap.
              Untuk sekarang, area kosong ditandai apa adanya.
            </p>
          </div>
          <div className="preview-grid">
            <AssetPlaceholder label="Preview konsep Langganan" />
            <AssetPlaceholder label="Preview konsep Katering Acara" />
          </div>
          <p className="preview-disclaimer">
            Preview produk belum tersedia. Tidak ada screenshot atau tampilan
            aplikasi rekaan di halaman ini.
          </p>
        </section>

        <section aria-labelledby="status-title" className="status-section">
          <div className="shell status-section__inner">
            <div>
              <h2 id="status-title">Dibangun dengan batas yang jelas.</h2>
              <p>
                Kami membedakan rancangan produk dari integrasi dan layanan
                yang sudah tersedia.
              </p>
            </div>
            <ul className="status-list">
              <li><span>Pembayaran</span><strong>Xendit Sandbox · uang virtual</strong></li>
              <li><span>Notifikasi</span><strong>Mock provider · simulasi</strong></li>
              <li><span>Akses produk</span><strong>Belum tersedia untuk publik</strong></li>
            </ul>
          </div>
        </section>

        <section aria-labelledby="faq-title" className="section shell faq-section" id="faq">
          <div className="section-intro section-intro--narrow">
            <h2 id="faq-title">Pertanyaan yang wajar.</h2>
            <p>Informasi tentang status dan batas Sajiola saat ini.</p>
          </div>
          <div className="faq-list">
            {faqs.map((faq) => (
              <details className="faq-item" key={faq.question}>
                <summary>{faq.question}<span aria-hidden="true" /></summary>
                <p>{faq.answer}</p>
              </details>
            ))}
          </div>
        </section>

      </main>

      <footer className="site-footer">
        <div className="shell site-footer__inner">
          <a aria-label="Sajiola, kembali ke atas" className="wordmark" href="#awal">
            sajiola<span>.</span>
          </a>
          <p>Platform pengelolaan katering · Dalam pengembangan</p>
          <a className="footer-link" href="#awal">Kembali ke atas</a>
        </div>
      </footer>
    </>
  );
}

import { WhatsappLogo } from "@phosphor-icons/react/dist/ssr";
import { gayaLatar, judul, tepi } from "../../_pelanggan/gaya";
import { JudulNaik } from "../../_pelanggan/gerak";
import { nomorWa, tautanEmail, tautanTelepon } from "./kontak-toko";
import { PetunjukEditor, type PropsBagian } from "./konteks";

/** Cara menghubungi toko. Yang kosong tidak ditampilkan. */
export function Kontak({ bagian }: PropsBagian) {
  const { bidang, batas, penuh, fokus } = gayaLatar[bagian.latar];
  const isi = (kunci: string) => bagian.atur[kunci]?.trim() ?? "";
  const wa = nomorWa(isi("whatsapp"));
  const baris = [
    { label: "WhatsApp", teks: isi("whatsapp"), href: null },
    { label: "Telepon", teks: isi("telepon"), href: tautanTelepon(isi("telepon")) },
    { label: "Email", teks: isi("email"), href: tautanEmail(isi("email")) },
    { label: "Alamat", teks: isi("alamat"), href: null },
    { label: "Jam buka", teks: isi("jam"), href: null },
  ].filter((b) => b.teks);

  if (baris.length === 0) {
    return (
      <PetunjukEditor id={bagian.id}>
        Isi nomor WhatsApp, telepon, email, alamat, atau jam buka supaya bagian
        ini tampil.
      </PetunjukEditor>
    );
  }

  return (
    <section
      className={`py-[clamp(2.5rem,6vw,6rem)] ${bidang} ${tepi}`}
      data-atur={bagian.id}
    >
      <div className="grid grid-cols-[minmax(0,1fr)] gap-10 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:gap-16">
        <div>
          {isi("judul") ? (
            <JudulNaik
              className={`${judul} text-[clamp(2.25rem,4.9vw,5.25rem)] leading-[0.95] break-words`}
              teks={isi("judul")}
            />
          ) : null}
          {wa ? (
            <a
              className={`${penuh} mt-7`}
              href={`https://wa.me/${wa}`}
              rel="noreferrer"
              target="_blank"
            >
              <WhatsappLogo aria-hidden="true" size={22} weight="bold" />
              Tulis lewat WhatsApp
            </a>
          ) : null}
        </div>
        <dl className="m-0 min-w-0">
          {baris.map((b) => (
            <div
              className={`grid gap-2 border-t-2 py-5 sm:grid-cols-[minmax(0,1fr)_minmax(0,2.4fr)] sm:gap-8 ${batas}`}
              key={b.label}
            >
              <dt className="text-[1.0625rem] font-semibold">{b.label}</dt>
              <dd
                className={`${judul} m-0 text-[clamp(1.375rem,2.2vw,2rem)] leading-tight break-words whitespace-pre-line`}
              >
                {b.href ? (
                  <a
                    className={`rounded-md text-inherit underline decoration-2 underline-offset-4 ${fokus}`}
                    href={b.href}
                  >
                    {b.teks}
                  </a>
                ) : (
                  b.teks
                )}
              </dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  );
}

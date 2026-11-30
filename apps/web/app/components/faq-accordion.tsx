"use client";

import { Accordion as AccordionPrimitive } from "@animate-ui/react/primitives/base-ui/accordion";
import { Plus } from "@phosphor-icons/react";

const faqs = [
  {
    value: "features",
    question: "Apa saja yang bisa dikelola di Sajiola?",
    answer:
      "Sajiola dirancang untuk mengelola profil dan katalog usaha, layanan Langganan, pesanan Katering Acara, kapasitas, dan pemenuhan.",
  },
  {
    value: "service-types",
    question: "Apa perbedaan Langganan dan Katering Acara?",
    answer:
      "Langganan mengelola jadwal rutin dan jatah porsi. Katering Acara mengelola pesanan untuk tanggal acara, termasuk kapasitas, DP, dan pelunasan.",
  },
  {
    value: "capacity",
    question: "Apakah kapasitas bisa diatur sesuai usaha?",
    answer:
      "Pemilik usaha dapat memilih kapasitas harian atau per slot. Pengaturan kapasitas digunakan bersama oleh layanan Langganan dan Katering Acara.",
  },
  {
    value: "customer-orders",
    question: "Bagaimana pelanggan melihat katalog dan memesan?",
    answer:
      "Pelanggan dapat melihat halaman usaha dan katalog tanpa login. Login diperlukan untuk checkout, melihat riwayat pesanan, dan mengelola Langganan.",
  },
  {
    value: "subscription-schedule",
    question: "Bisakah pelanggan mengubah jadwal Langganan?",
    answer:
      "Pelanggan dapat menjeda, melanjutkan, atau melewati tanggal tertentu. Jadwal yang sudah melewati batas penguncian tetap berjalan.",
  },
  {
    value: "event-payment",
    question: "Bagaimana pembayaran untuk Katering Acara diatur?",
    answer:
      "Pemilik usaha menetapkan uang muka dan tenggat untuk setiap pesanan. Produksi dimulai setelah pelunasan diverifikasi.",
  },
];

export function FaqAccordion() {
  return (
    <section aria-labelledby="faq-title" className="w-full bg-[#171717] py-24 text-white max-[680px]:py-16">
      <div className="mx-auto w-[calc(100%_-_3rem)] max-w-[74rem] max-[680px]:w-[calc(100%_-_2rem)]">
        <h2
          className="scroll-mt-24 mb-12 max-w-[18ch] text-balance text-t5 text-white max-[680px]:mb-8"
          id="faq-title"
        >
          Tanya jawab umum
        </h2>

        <AccordionPrimitive.Root className="flex w-full flex-col">
          {faqs.map((faq) => (
            <AccordionPrimitive.Item
              className="border-b border-white/20"
              key={faq.value}
              value={faq.value}
            >
              <AccordionPrimitive.Header className="flex">
                <AccordionPrimitive.Trigger className="group/faq-trigger flex min-h-[5.5rem] flex-1 items-center justify-between gap-6 rounded-lg border border-transparent py-4 text-left text-lg font-medium text-white transition-colors hover:text-white/80 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#8ab69a] motion-reduce:transition-none">
                  <span>{faq.question}</span>
                  <span className="grid size-12 shrink-0 place-items-center rounded-full bg-white text-black">
                    <Plus
                      aria-hidden="true"
                      className="transition-transform duration-300 group-aria-expanded/faq-trigger:rotate-45 motion-reduce:transition-none"
                      size={24}
                      weight="regular"
                    />
                  </span>
                </AccordionPrimitive.Trigger>
              </AccordionPrimitive.Header>
              <AccordionPrimitive.Panel className="overflow-hidden">
                <div className="max-w-[65ch] pb-6 pr-16 text-base leading-relaxed text-white/70">
                  {faq.answer}
                </div>
              </AccordionPrimitive.Panel>
            </AccordionPrimitive.Item>
          ))}
        </AccordionPrimitive.Root>
      </div>
    </section>
  );
}

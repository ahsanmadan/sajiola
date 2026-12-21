import { BerandaComposer } from "./components/beranda-composer";
import { BerandaSetup } from "./components/beranda-setup";

export default function DashboardBeranda() {
  return (
    <div className="flex flex-col items-center p-8 pt-16">
      <h1 className="text-center text-[1.75rem] font-medium leading-[1.2] tracking-[-0.02em] text-ink">
        Selamat datang di <span className="text-[#015f1d] italic">Sajiola</span>
        <br />
        Mari siapkan Katering anda
      </h1>
      <div className="mt-7 w-full max-w-[620px]">
        <BerandaComposer />
      </div>
      <div className="mt-18 w-full max-w-[932px]">
        <BerandaSetup />
      </div>
    </div>
  );
}

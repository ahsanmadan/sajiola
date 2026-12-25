"use client";

import "leaflet/dist/leaflet.css";
import { Crosshair, GpsFix } from "@phosphor-icons/react";
import type * as LeafletNS from "leaflet";
import { useEffect, useRef, useState } from "react";

const DAPUR_COORD: [number, number] = [-0.9295, 100.3695];

export type TitikStop = {
  id: string;
  urutan: number;
  nama: string;
  lat: number;
  lng: number;
  aktif: boolean;
  selesai: boolean;
};

export function KurirPeta({
  dapurNama,
  tujuanNama,
  tujuanAlamat,
  tujuanLat,
  tujuanLng,
  statusLabel,
  titikStops = [],
}: {
  dapurNama: string;
  tujuanNama: string;
  tujuanAlamat: string;
  tujuanLat: number;
  tujuanLng: number;
  statusLabel: string;
  titikStops?: TitikStop[];
}) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const mapRef = useRef<LeafletNS.Map | null>(null);
  const leafletRef = useRef<typeof LeafletNS | null>(null);
  const routePtsRef = useRef<[number, number][]>([]);
  const userMarkerRef = useRef<LeafletNS.Marker | null>(null);
  const [gagalMuat, setGagalMuat] = useState(false);
  const [infoJarak, setInfoJarak] = useState("Menghitung jalan…");
  const [pesanGps, setPesanGps] = useState("");
  const [gpsLoading, setGpsLoading] = useState(false);

  const stopsKey = titikStops
    .map((s) => `${s.id}:${s.urutan}:${s.aktif ? 1 : 0}:${s.selesai ? 1 : 0}`)
    .join("|");

  function tampilPesanGps(pesan: string) {
    setPesanGps(pesan);
    window.setTimeout(() => setPesanGps(""), 2200);
  }

  function pusatkanPeta() {
    const map = mapRef.current;
    const L = leafletRef.current;
    const pts = routePtsRef.current;
    if (!map || !L || !pts.length) return;
    const allPts: [number, number][] = [
      ...pts,
      ...titikStops.map((s) => [s.lat, s.lng] as [number, number]),
    ];
    map.fitBounds(L.latLngBounds(allPts), { padding: [52, 52], maxZoom: 15 });
  }

  function lacakLokasi() {
    const map = mapRef.current;
    const L = leafletRef.current;
    if (!map || !L) return;
    if (typeof navigator === "undefined" || !navigator.geolocation) {
      tampilPesanGps("Lokasi tidak didukung");
      return;
    }
    setGpsLoading(true);
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setGpsLoading(false);
        const coord: [number, number] = [
          pos.coords.latitude,
          pos.coords.longitude,
        ];
        if (userMarkerRef.current) {
          userMarkerRef.current.setLatLng(coord);
        } else {
          userMarkerRef.current = L.marker(coord, {
            title: "Posisi saya",
            icon: L.divIcon({
              className: "",
              html: '<div style="width:18px;height:18px;border-radius:50%;background:#1d6bf3;border:3px solid #fff;box-shadow:0 0 0 4px rgba(29,107,243,.25),0 2px 6px rgba(0,0,0,.3)"></div>',
              iconSize: [18, 18],
              iconAnchor: [9, 9],
            }),
          })
            .addTo(map)
            .bindTooltip("Posisi saya", { direction: "top" });
        }
        map.setView(coord, Math.max(map.getZoom(), 15));
      },
      () => {
        setGpsLoading(false);
        tampilPesanGps("Izin lokasi ditolak");
      },
      { enableHighAccuracy: true, timeout: 7000, maximumAge: 10000 },
    );
  }

  useEffect(() => {
    let aktif = true;
    let tileSukses = 0;
    let tileGagal = 0;
    setGagalMuat(false);
    setInfoJarak("Menghitung jalan…");

    const el = containerRef.current;
    if (!el) return;

    const controller = new AbortController();
    let map: LeafletNS.Map | null = null;
    let garisBingkai: LeafletNS.Polyline | null = null;
    let garisUtama: LeafletNS.Polyline | null = null;

    void import("leaflet").then((L) => {
      if (!aktif || !el) return;

      leafletRef.current = L;
      map = L.map(el, {
        zoomControl: false,
        scrollWheelZoom: false,
        attributionControl: true,
      });
      mapRef.current = map;
      userMarkerRef.current = null;
      map.attributionControl.setPrefix(false);

      const tiles = L.tileLayer(
        "https://server.arcgisonline.com/ArcGIS/rest/services/World_Street_Map/MapServer/tile/{z}/{y}/{x}",
        {
          maxZoom: 19,
          attribution: "Tiles © Esri",
        },
      );
      tiles.on("tileload", () => {
        tileSukses += 1;
        if (aktif) setGagalMuat(false);
      });
      tiles.on("tileerror", () => {
        tileGagal += 1;
        if (aktif && tileSukses === 0 && tileGagal >= 4) {
          setGagalMuat(true);
        }
      });
      tiles.addTo(map);

      const tujuanCoord: [number, number] = [tujuanLat, tujuanLng];
      const gambarGaris = (pts: [number, number][]) => {
        if (!map) return;
        routePtsRef.current = pts;
        if (garisBingkai) map.removeLayer(garisBingkai);
        if (garisUtama) map.removeLayer(garisUtama);
        garisBingkai = L.polyline(pts, {
          color: "#ffffff",
          weight: 9,
          opacity: 0.95,
          lineCap: "round",
          lineJoin: "round",
        }).addTo(map);
        garisUtama = L.polyline(pts, {
          color: "#28744a",
          weight: 5,
          opacity: 0.95,
          lineCap: "round",
          lineJoin: "round",
        }).addTo(map);
        const allPts: [number, number][] = [
          ...pts,
          ...titikStops.map((s) => [s.lat, s.lng] as [number, number]),
        ];
        map.fitBounds(L.latLngBounds(allPts), {
          padding: [52, 52],
          maxZoom: 15,
        });
      };

      L.marker(DAPUR_COORD, {
        title: dapurNama,
        icon: L.divIcon({
          className: "",
          html: '<div style="width:22px;height:22px;border-radius:50%;background:#35684a;border:2.5px solid #fff;box-shadow:0 2px 8px rgba(0,0,0,.28);display:grid;place-items:center"><span style="width:6px;height:6px;border-radius:50%;background:#fff"></span></div>',
          iconSize: [22, 22],
          iconAnchor: [11, 11],
        }),
      })
        .addTo(map)
        .bindTooltip(dapurNama, { direction: "top" });

      if (titikStops.length > 0) {
        for (const stop of titikStops) {
          const bg = stop.aktif
            ? "#101010"
            : stop.selesai
              ? "#7f9686"
              : "#28744a";
          const size = stop.aktif ? 32 : 26;
          L.marker([stop.lat, stop.lng], {
            title: `${stop.urutan}. ${stop.nama}`,
            zIndexOffset: stop.aktif ? 500 : 100,
            icon: L.divIcon({
              className: "",
              html: `<div style="width:${size}px;height:${size}px;border-radius:50%;background:${bg};color:#fff;font-size:${stop.aktif ? 13 : 12}px;font-weight:700;border:2.5px solid #fff;box-shadow:0 3px 10px rgba(0,0,0,.34);display:grid;place-items:center">${stop.urutan}</div>`,
              iconSize: [size, size],
              iconAnchor: [size / 2, size / 2],
            }),
          })
            .addTo(map)
            .bindTooltip(`${stop.urutan}. ${stop.nama}`, { direction: "top" });
        }
      } else {
        L.marker(tujuanCoord, {
          title: tujuanNama,
          icon: L.divIcon({
            className: "",
            html: '<div style="width:28px;height:28px;border-radius:50% 50% 50% 4px;transform:rotate(-45deg);background:#101010;border:2px solid #fff;box-shadow:0 2px 8px rgba(0,0,0,.32);display:grid;place-items:center"><span style="width:8px;height:8px;border-radius:50%;background:#fff"></span></div>',
            iconSize: [28, 28],
            iconAnchor: [14, 26],
          }),
        })
          .addTo(map)
          .bindTooltip(tujuanNama, { direction: "top" });
      }

      gambarGaris([DAPUR_COORD, tujuanCoord]);

      const osrmUrl = `https://router.project-osrm.org/route/v1/driving/${DAPUR_COORD[1]},${DAPUR_COORD[0]};${tujuanLng},${tujuanLat}?overview=full&geometries=geojson`;
      fetch(osrmUrl, { signal: controller.signal })
        .then((r) => r.json())
        .then(
          (json: {
            routes?: {
              distance: number;
              duration: number;
              geometry?: { coordinates?: [number, number][] };
            }[];
          }) => {
            if (!aktif) return;
            const rt = json?.routes?.[0];
            if (rt?.geometry?.coordinates?.length) {
              const pts: [number, number][] = rt.geometry.coordinates.map(
                (c) => [c[1], c[0]],
              );
              const menit = Math.max(1, Math.round(rt.duration / 60));
              const km = (rt.distance / 1000).toFixed(1).replace(".", ",");
              setInfoJarak(`${menit} menit · ${km} km`);
              gambarGaris(pts);
            } else {
              setInfoJarak("Rute siap");
            }
          },
        )
        .catch(() => {
          if (aktif) setInfoJarak("Rute langsung");
        });
    });

    return () => {
      aktif = false;
      controller.abort();
      if (map) {
        try {
          map.remove();
        } catch {}
      }
      mapRef.current = null;
      userMarkerRef.current = null;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [dapurNama, tujuanLat, tujuanLng, tujuanNama, stopsKey]);

  return (
    <div className="relative h-[30dvh] min-h-[210px] max-h-[260px] w-full shrink-0 overflow-hidden bg-[#e9efea] lg:h-full lg:max-h-none">
      <div className="z-0 h-full w-full" ref={containerRef} />

      {gagalMuat ? (
        <div className="absolute inset-0 z-[500] flex flex-col items-center justify-center gap-2.5 bg-[#edf3ee] p-5 text-center">
          <strong className="text-sm font-semibold text-[#17231b]">
            Peta tidak termuat
          </strong>
          <a
            className="inline-flex h-9 items-center rounded-full bg-[#101010] px-4 text-xs font-semibold text-white no-underline hover:bg-[#2a2a2a]"
            href={`https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(tujuanAlamat)}`}
            rel="noopener noreferrer"
            target="_blank"
          >
            Buka Google Maps ↗
          </a>
        </div>
      ) : null}

      <div className="pointer-events-none absolute inset-x-3 top-3 z-[450] flex items-center justify-between gap-2">
        <span className="rounded-full bg-white/95 px-3 py-1 text-xs font-semibold text-[#234d35] shadow-md">
          {statusLabel}
        </span>
        <span className="inline-flex items-center gap-1.5 rounded-full bg-[#101010]/90 px-3 py-1 text-xs font-semibold text-white shadow-md">
          <span className="size-2 rounded-full bg-[#7fd18b]" />
          {infoJarak}
        </span>
      </div>

      {pesanGps ? (
        <div className="pointer-events-none absolute bottom-3 left-1/2 z-[460] -translate-x-1/2 rounded-full bg-[#101010]/90 px-3 py-1 text-[11px] font-medium text-white shadow-md">
          {pesanGps}
        </div>
      ) : null}

      {!gagalMuat ? (
        <>
          <div className="absolute bottom-3 left-3 z-[450] flex flex-col overflow-hidden rounded-lg border border-black/15 bg-white shadow-sm">
            <button
              aria-label="Perbesar peta"
              className="grid size-8 place-items-center text-base font-semibold text-[#101010] hover:bg-[#f2f4f2]"
              onClick={() => mapRef.current?.zoomIn()}
              type="button"
            >
              +
            </button>
            <button
              aria-label="Perkecil peta"
              className="grid size-8 place-items-center border-t border-black/10 text-base font-semibold text-[#101010] hover:bg-[#f2f4f2]"
              onClick={() => mapRef.current?.zoomOut()}
              type="button"
            >
              −
            </button>
          </div>
          <div className="absolute right-3 bottom-7 z-[450] flex items-center gap-1.5">
            <button
              aria-label="Pusatkan rute"
              className="inline-flex h-8 items-center gap-1.5 rounded-full border border-black/15 bg-white/95 px-2.5 text-[11px] font-semibold text-[#101010] shadow-sm hover:bg-[#f2f4f2]"
              onClick={pusatkanPeta}
              type="button"
            >
              <Crosshair size={14} />
              <span>Rute</span>
            </button>
            <button
              aria-label="Posisi saya"
              className={`inline-flex h-8 items-center gap-1.5 rounded-full border border-black/15 bg-white/95 px-2.5 text-[11px] font-semibold shadow-sm hover:bg-[#f2f4f2] ${
                gpsLoading ? "text-[#1d6bf3]" : "text-[#101010]"
              }`}
              onClick={lacakLokasi}
              type="button"
            >
              <GpsFix size={14} />
              <span>Posisi saya</span>
            </button>
          </div>
        </>
      ) : null}
    </div>
  );
}

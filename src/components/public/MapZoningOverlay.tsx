import React from 'react';
import { Polygon, Popup, Tooltip } from 'react-leaflet';

export interface ZoningDistrict {
  id: string;
  name: string;
  code: string;
  description: string;
  color: string;
  fillOpacity: number;
  maxHeight: string;
  coverage: string;
  coordinates: [number, number][];
}

// Master Plan zones for Kigali & Environs (Rwanda National Land Use Master Plan)
export const MASTER_PLAN_ZONES: ZoningDistrict[] = [
  {
    id: 'cbd-nyarugenge',
    name: 'Kigali Central Business District',
    code: 'C1 / Commercial Core',
    description: 'High-density commercial, financial headquarters, mixed retail, and luxury apartments.',
    color: '#1B395F',
    fillOpacity: 0.18,
    maxHeight: 'G+8 to G+15 Floors',
    coverage: 'Max 80% Plot Coverage',
    coordinates: [
      [-1.948, 30.052],
      [-1.942, 30.063],
      [-1.956, 30.068],
      [-1.959, 30.055],
    ],
  },
  {
    id: 'gasabo-residential-r1',
    name: 'Gasabo Prestige Residential (Kibagabaga & Nyarutarama)',
    code: 'R1 / Low-Density Residential',
    description: 'High-end villas, detached single-family residences, private gardens, and diplomatic residences.',
    color: '#0D9488',
    fillOpacity: 0.16,
    maxHeight: 'G+1 to G+2 Floors',
    coverage: 'Max 50% Plot Coverage',
    coordinates: [
      [-1.932, 30.092],
      [-1.921, 30.115],
      [-1.940, 30.132],
      [-1.949, 30.108],
    ],
  },
  {
    id: 'kacyiru-admin',
    name: 'Kacyiru & Kimihurura Diplomatic & Admin Sector',
    code: 'PA / Public Admin & Diplomatic',
    description: 'Embassy zone, ministry offices, NGO headquarters, and cultural centers.',
    color: '#2563EB',
    fillOpacity: 0.16,
    maxHeight: 'G+3 to G+5 Floors',
    coverage: 'Max 60% Plot Coverage',
    coordinates: [
      [-1.943, 30.075],
      [-1.932, 30.091],
      [-1.952, 30.099],
      [-1.958, 30.081],
    ],
  },
  {
    id: 'kicukiro-mixed',
    name: 'Kicukiro Urban Growth Corridor (Kagarama & Niboye)',
    code: 'R2 / Medium-Density Residential',
    description: 'Multi-family residential apartments, townhouses, and commercial street frontage.',
    color: '#10B981',
    fillOpacity: 0.16,
    maxHeight: 'G+2 to G+4 Floors',
    coverage: 'Max 60% Plot Coverage',
    coordinates: [
      [-1.975, 30.095],
      [-1.965, 30.125],
      [-1.988, 30.138],
      [-1.996, 30.105],
    ],
  },
  {
    id: 'masoro-sez',
    name: 'Kigali Special Economic Zone (KSEZ - Masoro)',
    code: 'I / Industrial & Logistics',
    description: 'Light manufacturing, technology hubs, pharmaceutical warehousing, and supply chain hubs.',
    color: '#475569',
    fillOpacity: 0.18,
    maxHeight: 'G+2 Warehouse / Factory Units',
    coverage: 'Max 70% Plot Coverage',
    coordinates: [
      [-1.968, 30.165],
      [-1.955, 30.195],
      [-1.982, 30.210],
      [-1.992, 30.178],
    ],
  },
  {
    id: 'nyabarongo-buffer',
    name: 'Nyabarongo River Ecological Buffer (Protected Area)',
    code: 'A / Ecological & Wetland Reserve',
    description: 'Strict environmental buffer under REMA conservation guidelines. Non-buildable wetland plateau.',
    color: '#D97706',
    fillOpacity: 0.22,
    maxHeight: 'Non-Buildable / Eco-Tourism Only',
    coverage: '0% Permanent Concrete Footprint',
    coordinates: [
      [-1.980, 30.015],
      [-1.950, 30.025],
      [-1.965, 30.045],
      [-1.995, 30.035],
    ],
  },
];

interface MapZoningOverlayProps {
  isVisible: boolean;
}

export const MapZoningOverlay: React.FC<MapZoningOverlayProps> = ({ isVisible }) => {
  if (!isVisible) return null;

  return (
    <>
      {MASTER_PLAN_ZONES.map((zone) => (
        <Polygon
          key={zone.id}
          positions={zone.coordinates}
          pathOptions={{
            color: zone.color,
            fillColor: zone.color,
            fillOpacity: zone.fillOpacity,
            weight: 2,
            dashArray: zone.code.startsWith('A') ? '6, 6' : undefined,
          }}
        >
          <Tooltip sticky direction="top">
            <span className="font-extrabold text-xs">{zone.name}</span>
            <br />
            <span className="text-[10px] text-slate-500 font-mono">{zone.code}</span>
          </Tooltip>
          <Popup>
            <div className="p-2 space-y-1.5 max-w-[240px]">
              <div className="flex items-center gap-1.5">
                <span
                  className="w-2.5 h-2.5 rounded-full shrink-0"
                  style={{ backgroundColor: zone.color }}
                />
                <span className="text-xs font-black text-slate-900 leading-tight">
                  {zone.name}
                </span>
              </div>
              <span className="inline-block px-2 py-0.5 rounded text-[10px] font-extrabold bg-slate-100 text-slate-800 border border-slate-200">
                {zone.code}
              </span>
              <p className="text-[11px] text-slate-600 leading-relaxed">
                {zone.description}
              </p>
              <div className="pt-1.5 border-t border-slate-100 text-[10px] text-slate-500 space-y-0.5">
                <p><strong>Permitted Height:</strong> {zone.maxHeight}</p>
                <p><strong>Coverage Ratio:</strong> {zone.coverage}</p>
              </div>
            </div>
          </Popup>
        </Polygon>
      ))}
    </>
  );
};

export default MapZoningOverlay;

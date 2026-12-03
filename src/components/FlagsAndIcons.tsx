import React from 'react';
import { Ideology, UnitType } from '../types/game';

export const IdeologyIcon32: React.FC<{ ideology: Ideology; className?: string }> = ({
  ideology,
  className = '',
}) => {
  switch (ideology) {
    case 'Far-Left':
      return (
        <svg
          width={32}
          height={32}
          viewBox="0 0 32 32"
          className={`shrink-0 ${className}`}
          aria-label="Far-Left Hammer and Sickle"
        >
          <rect width="32" height="32" rx="6" fill="#7f1d1d" stroke="#ef4444" strokeWidth="1.5" />
          {/* Sickle */}
          <path
            d="M19.5 7.5C23.5 10.5 24 16.5 20.5 20.5C17.8 23.5 13.5 24 10.5 22L12.2 19.8C14.3 21.1 17.1 20.8 18.8 18.8C21.2 16 20.9 11.7 18.1 9.4L19.5 7.5Z"
            fill="#fbbf24"
          />
          <rect x="8" y="21.5" width="4.2" height="2.4" rx="1" transform="rotate(-38 8 21.5)" fill="#f59e0b" />
          {/* Hammer */}
          <path
            d="M11 8.5L15.8 13.3L13.6 15.5L8.8 10.7L7.5 12L6.2 10.7L9.7 7.2L11 8.5Z"
            fill="#fde68a"
          />
          <rect x="13.2" y="13.5" width="2.8" height="11.5" rx="1" transform="rotate(-45 13.2 13.5)" fill="#fbbf24" />
        </svg>
      );
    case 'Left':
      return (
        <svg
          width={32}
          height={32}
          viewBox="0 0 32 32"
          className={`shrink-0 ${className}`}
          aria-label="Left Rose"
        >
          <rect width="32" height="32" rx="6" fill="#881337" stroke="#fb7185" strokeWidth="1.5" />
          {/* Stem & Leaves */}
          <path d="M16 17V27" stroke="#4ade80" strokeWidth="2.2" strokeLinecap="round" />
          <path d="M16 22C13 21 11 19 11.5 17.5C13 17.5 15 19.5 16 22Z" fill="#22c55e" />
          <path d="M16 23.5C19 22.5 21 20.5 20.5 19C19 19 17 21 16 23.5Z" fill="#22c55e" />
          {/* Rose Petals */}
          <circle cx="16" cy="12" r="6" fill="#e11d48" />
          <path
            d="M12.5 10.5C13.5 8.2 18.5 8.2 19.5 10.5C20.5 13 18 15.8 16 16C14 15.8 11.5 13 12.5 10.5Z"
            fill="#fb7185"
          />
          <path
            d="M14.2 11.2C14.8 9.8 17.2 9.8 17.8 11.2C18 12.5 16.8 13.8 16 14C15.2 13.8 14 12.5 14.2 11.2Z"
            fill="#9f1239"
          />
        </svg>
      );
    case 'Center':
      return (
        <svg
          width={32}
          height={32}
          viewBox="0 0 32 32"
          className={`shrink-0 ${className}`}
          aria-label="Center Star"
        >
          <rect width="32" height="32" rx="6" fill="#1e3a8a" stroke="#60a5fa" strokeWidth="1.5" />
          <polygon
            points="16,5 19.1,12.2 26.8,12.9 20.9,18 22.7,25.6 16,21.5 9.3,25.6 11.1,18 5.2,12.9 12.9,12.2"
            fill="#f8fafc"
            stroke="#93c5fd"
            strokeWidth="1"
          />
        </svg>
      );
    case 'Right':
      return (
        <svg
          width={32}
          height={32}
          viewBox="0 0 32 32"
          className={`shrink-0 ${className}`}
          aria-label="Right Tricolor Flame"
        >
          <rect width="32" height="32" rx="6" fill="#1e293b" stroke="#94a3b8" strokeWidth="1.5" />
          {/* Pedestal */}
          <rect x="9" y="23.5" width="14" height="3" rx="1" fill="#cbd5e1" />
          {/* Green-White-Red Flame */}
          <path d="M10.5 23C9 17 12.5 11.5 15 8C14 13 13 18 13.8 23H10.5Z" fill="#16a34a" />
          <path d="M13.8 23C13.5 17 15.5 10.5 16.5 6.5C17.2 11 18 17 18.2 23H13.8Z" fill="#f8fafc" />
          <path d="M18.2 23C18.5 18 19 13 18.5 9.5C21.5 13 23 18 21.5 23H18.2Z" fill="#dc2626" />
        </svg>
      );
    case 'Far-Right':
      return (
        <svg
          width={32}
          height={32}
          viewBox="0 0 32 32"
          className={`shrink-0 ${className}`}
          aria-label="Far-Right Eagle"
        >
          <rect width="32" height="32" rx="6" fill="#27272a" stroke="#f59e0b" strokeWidth="1.5" />
          {/* Stylized Imperial Eagle */}
          <path
            d="M16 7L17.8 9.2L16.8 11.2L26 9.5L23.5 13.5L20 14.2L22 17L17.8 16.8L19.2 23.5L16 25.5L12.8 23.5L14.2 16.8L10 17L12 14.2L8.5 13.5L6 9.5L15.2 11.2L14.2 9.2L16 7Z"
            fill="#fbbf24"
          />
          <circle cx="16" cy="14" r="1.4" fill="#18181b" />
        </svg>
      );
  }
};

// State Inspector Small Icons
export const MoneyGdpIcon: React.FC = () => (
  <svg width="16" height="16" viewBox="0 0 16 16" className="shrink-0" aria-hidden="true">
    <circle cx="8" cy="8" r="6.8" fill="#eab308" stroke="#fef08a" strokeWidth="1" />
    <text x="8" y="11" textAnchor="middle" fontSize="9.5" fontWeight="700" fill="#422006">€</text>
  </svg>
);

export const RoadInfraIcon: React.FC = () => (
  <svg width="16" height="16" viewBox="0 0 16 16" className="shrink-0" aria-hidden="true">
    <path d="M4.5 2H11.5L14 14H2L4.5 2Z" fill="#475569" stroke="#94a3b8" strokeWidth="0.9" />
    <path d="M8 3.5V6M8 7.5V10M8 11.5V13" stroke="#f8fafc" strokeWidth="1.4" strokeLinecap="round" />
  </svg>
);

export const OrangeCivsIcon: React.FC = () => (
  <svg width="16" height="16" viewBox="0 0 16 16" className="shrink-0" aria-hidden="true">
    <path d="M2 14V7L6 9V7L10 9V4H14V14H2Z" fill="#f97316" stroke="#fed7aa" strokeWidth="0.9" />
    <rect x="4" y="11" width="2" height="2" fill="#fff7ed" />
    <rect x="8" y="11" width="2" height="2" fill="#fff7ed" />
  </svg>
);

export const GreenMilsIcon: React.FC = () => (
  <svg width="16" height="16" viewBox="0 0 16 16" className="shrink-0" aria-hidden="true">
    <path d="M2 14V7L6 9V7L10 9V4H14V14H2Z" fill="#16a34a" stroke="#bbf7d0" strokeWidth="0.9" />
    <rect x="4" y="11" width="2" height="2" fill="#f0fdf4" />
    <rect x="8" y="11" width="2" height="2" fill="#f0fdf4" />
  </svg>
);

export const BlueDocksIcon: React.FC = () => (
  <svg width="16" height="16" viewBox="0 0 16 16" className="shrink-0" aria-hidden="true">
    <circle cx="8" cy="3.5" r="1.4" fill="none" stroke="#60a5fa" strokeWidth="1.4" />
    <path d="M8 5V13M5 7.5H11M3.5 10.5C4.5 12.5 6.2 13.5 8 13.5C9.8 13.5 11.5 12.5 12.5 10.5" fill="none" stroke="#3b82f6" strokeWidth="1.6" strokeLinecap="round" />
  </svg>
);

export const UnitTypeIcon: React.FC<{ unitType: UnitType; size?: number }> = ({
  unitType,
  size = 16,
}) => {
  switch (unitType) {
    case 'MBT':
      return (
        <svg width={size} height={size} viewBox="0 0 20 20" aria-label="MBT">
          <rect x="3" y="11" width="14" height="4.5" rx="2" fill="#e2e8f0" />
          <rect x="6" y="7.5" width="7" height="3.8" rx="1" fill="#cbd5e1" />
          <rect x="12.5" y="8.6" width="6" height="1.5" fill="#f8fafc" />
        </svg>
      );
    case 'Motorized':
      return (
        <svg width={size} height={size} viewBox="0 0 20 20" aria-label="Motorized">
          <rect x="3" y="7" width="10" height="6" rx="1" fill="#e2e8f0" />
          <path d="M13 8.5H16L17.5 11V13H13V8.5Z" fill="#cbd5e1" />
          <circle cx="6.2" cy="14" r="2" fill="#f8fafc" />
          <circle cx="14.8" cy="14" r="2" fill="#f8fafc" />
        </svg>
      );
    case 'Marine':
      return (
        <svg width={size} height={size} viewBox="0 0 20 20" aria-label="Marine">
          <path d="M10 3.5V14.5M6.5 7H13.5M4.5 12C6 15 14 15 15.5 12" fill="none" stroke="#7dd3fc" strokeWidth="2" strokeLinecap="round" />
          <circle cx="10" cy="3.5" r="1.5" fill="#bae6fd" />
        </svg>
      );
    case 'Mountaineer':
      return (
        <svg width={size} height={size} viewBox="0 0 20 20" aria-label="Mountaineer">
          <polygon points="3,16 9.5,5 16,16" fill="#e2e8f0" />
          <polygon points="9.5,5 12,9.2 9.5,8.2 7,9.2" fill="#f8fafc" />
          <polygon points="10.5,16 14.5,9.5 18.5,16" fill="#94a3b8" />
        </svg>
      );
    case 'Infantry':
    default:
      return (
        <svg width={size} height={size} viewBox="0 0 20 20" aria-label="Infantry">
          <line x1="4" y1="16" x2="16" y2="4" stroke="#f8fafc" strokeWidth="2.1" strokeLinecap="round" />
          <line x1="16" y1="16" x2="4" y2="4" stroke="#f8fafc" strokeWidth="2.1" strokeLinecap="round" />
        </svg>
      );
  }
};

export const RegionFlag: React.FC<{ flagId: string; width?: number; height?: number; className?: string }> = ({
  flagId,
  width = 36,
  height = 24,
  className = '',
}) => {
  const renderArt = () => {
    switch (flagId) {
      case 'italy':
        return (
          <>
            <rect width="12" height="24" x="0" fill="#16a34a" />
            <rect width="12" height="24" x="12" fill="#f8fafc" />
            <rect width="12" height="24" x="24" fill="#dc2626" />
            <polygon points="18,8 19.2,11 22.3,11 19.8,12.9 20.8,16 18,14.1 15.2,16 16.2,12.9 13.7,11 16.8,11" fill="#eab308" />
          </>
        );
      case 'lombardy':
        return (
          <>
            <rect width="36" height="24" fill="#15803d" />
            <path d="M18 6C20 6 21 8 19 10C21 9 23 10 22 12C23 14 21 15 19 14C20 16 18 18 16 17C14 18 13 15 15 13C13 12 13 10 15 9C14 7 16 6 18 6Z" fill="#f8fafc" />
          </>
        );
      case 'piedmont':
        return (
          <>
            <rect width="36" height="24" fill="#1d4ed8" />
            <rect x="3" y="3" width="30" height="18" fill="#dc2626" />
            <rect x="15.5" y="3" width="5" height="18" fill="#f8fafc" />
            <rect x="3" y="9.5" width="30" height="5" fill="#f8fafc" />
          </>
        );
      case 'veneto':
        return (
          <>
            <rect width="36" height="24" fill="#991b1b" />
            <rect x="2" y="2" width="32" height="20" fill="none" stroke="#f59e0b" strokeWidth="1.5" />
            <circle cx="15" cy="12" r="5" fill="#fbbf24" />
            <rect x="22" y="6" width="11" height="2" fill="#f59e0b" />
            <rect x="22" y="11" width="11" height="2" fill="#f59e0b" />
            <rect x="22" y="16" width="11" height="2" fill="#f59e0b" />
          </>
        );
      case 'sicily':
        return (
          <>
            <polygon points="0,0 36,0 0,24" fill="#dc2626" />
            <polygon points="36,0 36,24 0,24" fill="#facc15" />
            <circle cx="18" cy="12" r="4.2" fill="#fef08a" stroke="#7f1d1d" strokeWidth="1" />
            <path d="M18 7.5L21 15M18 7.5L14 13M18 12L23 11" stroke="#7f1d1d" strokeWidth="1.2" />
          </>
        );
      case 'sardinia':
        return (
          <>
            <rect width="36" height="24" fill="#f8fafc" />
            <rect x="15.5" y="0" width="5" height="24" fill="#dc2626" />
            <rect x="0" y="9.5" width="36" height="5" fill="#dc2626" />
            <circle cx="8" cy="5" r="2.5" fill="#0f172a" />
            <circle cx="28" cy="5" r="2.5" fill="#0f172a" />
            <circle cx="8" cy="19" r="2.5" fill="#0f172a" />
            <circle cx="28" cy="19" r="2.5" fill="#0f172a" />
          </>
        );
      case 'liguria':
        return (
          <>
            <rect width="12" height="24" x="0" fill="#16a34a" />
            <rect width="12" height="24" x="12" fill="#dc2626" />
            <rect width="12" height="24" x="24" fill="#1d4ed8" />
            <path d="M13 8H23V14C23 17 18 19 18 19C18 19 13 17 13 14V8Z" fill="#f8fafc" />
            <rect x="17" y="8.5" width="2" height="9" fill="#dc2626" />
            <rect x="13.5" y="12" width="9" height="2" fill="#dc2626" />
          </>
        );
      case 'tuscany':
        return (
          <>
            <rect width="36" height="24" fill="#f8fafc" />
            <rect width="36" height="4" y="0" fill="#dc2626" />
            <rect width="36" height="4" y="20" fill="#dc2626" />
            <path d="M13 15L16 9L23 11L20 15H13Z" fill="#cbd5e1" stroke="#475569" strokeWidth="1" />
          </>
        );
      case 'lazio':
        return (
          <>
            <rect width="36" height="24" fill="#0284c7" />
            <rect x="11" y="5" width="14" height="14" rx="2" fill="#eab308" />
            <text x="18" y="14.5" textAnchor="middle" fontSize="6.5" fontWeight="700" fill="#713f12">SPQR</text>
          </>
        );
      case 'campania':
        return (
          <>
            <rect width="36" height="24" fill="#0369a1" />
            <path d="M12 5H24V14C24 18 18 20 18 20C18 20 12 18 12 14V5Z" fill="#f8fafc" />
            <line x1="12.5" y1="6" x2="23.5" y2="17" stroke="#dc2626" strokeWidth="3.5" />
          </>
        );
      case 'emilia_romagna':
        return (
          <>
            <rect width="36" height="24" fill="#f8fafc" />
            <rect x="11" y="5" width="14" height="10" fill="#16a34a" />
            <rect x="11" y="16.5" width="14" height="2" fill="#dc2626" />
          </>
        );
      case 'aosta_valley':
        return (
          <>
            <rect width="18" height="24" x="0" fill="#111827" />
            <rect width="18" height="24" x="18" fill="#dc2626" />
            <circle cx="18" cy="12" r="4" fill="#f59e0b" />
          </>
        );
      case 'trentino':
        return (
          <>
            <rect width="36" height="12" y="0" fill="#f8fafc" />
            <rect width="36" height="12" y="12" fill="#0284c7" />
            <polygon points="18,6 22,12 18,18 14,12" fill="#18181b" />
          </>
        );
      case 'friuli':
        return (
          <>
            <rect width="36" height="24" fill="#1d4ed8" />
            <path d="M11 9L18 6L25 9L22 14L18 18L14 14Z" fill="#facc15" />
          </>
        );
      case 'umbria':
        return (
          <>
            <rect width="36" height="24" fill="#15803d" />
            <rect x="12" y="5" width="12" height="14" fill="#dc2626" />
            <rect x="14" y="8" width="2" height="8" fill="#f8fafc" />
            <rect x="17" y="7" width="2" height="9" fill="#f8fafc" />
            <rect x="20" y="8" width="2" height="8" fill="#f8fafc" />
          </>
        );
      case 'marche':
        return (
          <>
            <rect width="36" height="24" fill="#f8fafc" />
            <rect x="12" y="4" width="12" height="16" fill="none" stroke="#16a34a" strokeWidth="2" />
            <polygon points="15,15 18,7 22,14" fill="#18181b" />
          </>
        );
      case 'abruzzo':
        return (
          <>
            <polygon points="0,0 36,0 0,24" fill="#f8fafc" />
            <polygon points="36,0 36,24 0,24" fill="#1d4ed8" />
            <polygon points="10,24 28,0 36,0 18,24" fill="#16a34a" />
            <circle cx="18" cy="12" r="4" fill="#eab308" />
          </>
        );
      case 'molise':
        return (
          <>
            <rect width="36" height="24" fill="#0284c7" />
            <rect x="11" y="4" width="14" height="16" fill="#dc2626" />
            <line x1="11" y1="18" x2="25" y2="6" stroke="#f8fafc" strokeWidth="2.5" />
            <circle cx="15" cy="8" r="1.5" fill="#facc15" />
          </>
        );
      case 'apulia':
        return (
          <>
            <rect width="36" height="24" fill="#f8fafc" />
            <rect x="3" y="3" width="4" height="18" fill="#16a34a" />
            <rect x="29" y="3" width="4" height="18" fill="#dc2626" />
            <polygon points="18,5 23,8 23,15 18,18 13,15 13,8" fill="#eab308" />
          </>
        );
      case 'basilicata':
        return (
          <>
            <rect width="36" height="24" fill="#1e40af" />
            <path d="M12 6H24V15C24 18 18 20 18 20C18 20 12 18 12 15V6Z" fill="#f8fafc" />
            <path d="M12 10Q15 8 18 10T24 10M12 14Q15 12 18 14T24 14" fill="none" stroke="#1d4ed8" strokeWidth="1.5" />
          </>
        );
      case 'calabria':
        return (
          <>
            <rect width="36" height="24" fill="#0f766e" />
            <rect x="10" y="4" width="8" height="8" fill="#f8fafc" />
            <rect x="18" y="12" width="8" height="8" fill="#f8fafc" />
            <circle cx="14" cy="8" r="2.2" fill="#16a34a" />
            <rect x="21" y="14" width="2" height="4" fill="#18181b" />
          </>
        );
      // Formables
      case 'two_sicilies':
        return (
          <>
            <rect width="36" height="24" fill="#f8fafc" />
            <rect x="11" y="4" width="14" height="16" rx="2" fill="#1d4ed8" stroke="#eab308" strokeWidth="1.5" />
            <circle cx="18" cy="10" r="2.5" fill="#facc15" />
            <circle cx="14.5" cy="15" r="2" fill="#facc15" />
            <circle cx="21.5" cy="15" r="2" fill="#facc15" />
          </>
        );
      case 'kingdom_of_naples':
        return (
          <>
            <rect width="36" height="24" fill="#1e3a8a" />
            <rect x="0" y="0" width="36" height="4" fill="#dc2626" />
            <circle cx="12" cy="12" r="2.2" fill="#facc15" />
            <circle cx="18" cy="12" r="2.2" fill="#facc15" />
            <circle cx="24" cy="12" r="2.2" fill="#facc15" />
          </>
        );
      case 'kingdom_of_sicily':
        return (
          <>
            <polygon points="0,0 36,0 36,24" fill="#dc2626" />
            <polygon points="0,0 0,24 36,24" fill="#eab308" />
            <polygon points="15,6 18,4 21,6 21,9 15,9" fill="#f8fafc" />
            <circle cx="18" cy="14" r="3.5" fill="#18181b" />
          </>
        );
      case 'central_italian_republic':
        return (
          <>
            <rect width="36" height="8" y="0" fill="#7c3aed" />
            <rect width="36" height="8" y="8" fill="#f8fafc" />
            <rect width="36" height="8" y="16" fill="#d97706" />
            <circle cx="18" cy="12" r="3" fill="#7c3aed" />
          </>
        );
      case 'padania':
        return (
          <>
            <rect width="36" height="24" fill="#f8fafc" />
            <circle cx="18" cy="12" r="6" fill="none" stroke="#16a34a" strokeWidth="2.5" />
            <circle cx="18" cy="12" r="2.2" fill="#16a34a" />
          </>
        );
      case 'venetia_lombardy':
        return (
          <>
            <rect width="18" height="24" x="0" fill="#eab308" />
            <rect width="18" height="24" x="18" fill="#b91c1c" />
            <rect x="13" y="8" width="10" height="8" rx="1" fill="#18181b" stroke="#facc15" strokeWidth="1.2" />
          </>
        );
      case 'kingdom_of_savoy':
        return (
          <>
            <rect width="36" height="24" fill="#1d4ed8" />
            <rect x="9" y="5" width="18" height="14" fill="#dc2626" />
            <rect x="16" y="5" width="4" height="14" fill="#f8fafc" />
            <rect x="9" y="10" width="18" height="4" fill="#f8fafc" />
          </>
        );
      case 'papal_state':
        return (
          <>
            <rect width="18" height="24" x="0" fill="#facc15" />
            <rect width="18" height="24" x="18" fill="#f8fafc" />
            <line x1="22" y1="8" x2="31" y2="17" stroke="#eab308" strokeWidth="2.2" />
            <line x1="31" y1="8" x2="22" y2="17" stroke="#94a3b8" strokeWidth="2.2" />
          </>
        );
      case 'greater_lombardy':
        return (
          <>
            <rect width="36" height="24" fill="#166534" />
            <rect x="0" y="0" width="36" height="4" fill="#f8fafc" />
            <rect x="0" y="20" width="36" height="4" fill="#f8fafc" />
            <path d="M18 6.5C20.5 6.5 21.5 8.5 19.5 10.5C21.5 9.5 23.5 10.5 22.5 12.5C23.5 14.5 21.5 15.5 19.5 14.5C20.5 16.5 18 18 16 17C14 18 13 15 15 13C13 12 13 10 15 9C14 7 16 6.5 18 6.5Z" fill="#fde047" />
          </>
        );
      case 'ligurian_maritime_empire':
        return (
          <>
            <rect width="36" height="24" fill="#0f766e" />
            <rect x="15.5" y="0" width="5" height="24" fill="#dc2626" />
            <rect x="0" y="9.5" width="36" height="5" fill="#dc2626" />
            <circle cx="18" cy="12" r="4.2" fill="#f8fafc" stroke="#eab308" strokeWidth="1.2" />
            <path d="M18 9V15M15.5 11.5H20.5" stroke="#0f766e" strokeWidth="1.4" />
          </>
        );
      case 'roman_republic':
        return (
          <>
            <rect width="36" height="24" fill="#7f1d1d" />
            <rect x="2" y="2" width="32" height="20" fill="none" stroke="#eab308" strokeWidth="1.4" />
            <text x="18" y="14.5" textAnchor="middle" fontSize="8" fontWeight="800" fill="#fde047">SPQR</text>
          </>
        );
      case 'greater_naples':
        return (
          <>
            <rect width="36" height="24" fill="#1e3a8a" />
            <rect x="0" y="8" width="36" height="8" fill="#eab308" />
            <circle cx="12" cy="12" r="2.2" fill="#1e3a8a" />
            <circle cx="18" cy="12" r="2.2" fill="#1e3a8a" />
            <circle cx="24" cy="12" r="2.2" fill="#1e3a8a" />
          </>
        );
      case 'united_italian_isles':
        return (
          <>
            <rect width="18" height="24" x="0" fill="#f8fafc" />
            <rect width="18" height="24" x="18" fill="#dc2626" />
            <rect x="7" y="4" width="4" height="16" fill="#dc2626" />
            <rect x="2" y="10" width="14" height="4" fill="#dc2626" />
            <circle cx="27" cy="12" r="5" fill="#facc15" stroke="#7f1d1d" strokeWidth="1" />
          </>
        );
      default:
        return (
          <>
            <rect width="36" height="24" fill="#334155" />
            <circle cx="18" cy="12" r="5" fill="#94a3b8" />
          </>
        );
    }
  };

  return (
    <svg
      width={width}
      height={height}
      viewBox="0 0 36 24"
      className={`rounded-[3px] border border-white/25 shadow-sm shrink-0 ${className}`}
      aria-label={`${flagId} flag`}
    >
      {renderArt()}
    </svg>
  );
};

export const EquipmentIllustration: React.FC<{ itemType: string; className?: string }> = ({
  itemType,
  className = '',
}) => {
  switch (itemType) {
    case 'infantryEquipment':
      return (
        <svg width="110" height="52" viewBox="0 0 110 52" className={`shrink-0 ${className}`} aria-label="Infantry Rifle">
          <rect width="110" height="52" rx="6" fill="#0f172a" stroke="#334155" strokeWidth="1" />
          <path d="M14 31L27 28L34 25H74L77 27H96V29H77L74 31H56L54 38H49L50 31H35L25 36L14 35Z" fill="#cbd5e1" />
          <rect x="44" y="20" width="18" height="4" rx="1" fill="#64748b" />
          <rect x="57" y="31" width="5" height="9" rx="1" transform="rotate(12 57 31)" fill="#94a3b8" />
          <rect x="14" y="28" width="15" height="7" rx="1" fill="#78350f" />
        </svg>
      );
    case 'mainBattleTanks':
      return (
        <svg width="110" height="52" viewBox="0 0 110 52" className={`shrink-0 ${className}`} aria-label="Main Battle Tank">
          <rect width="110" height="52" rx="6" fill="#0f172a" stroke="#334155" strokeWidth="1" />
          <rect x="18" y="30" width="60" height="11" rx="5.5" fill="#475569" stroke="#cbd5e1" strokeWidth="1.2" />
          <circle cx="26" cy="35.5" r="3" fill="#94a3b8" />
          <circle cx="37" cy="35.5" r="3" fill="#94a3b8" />
          <circle cx="48" cy="35.5" r="3" fill="#94a3b8" />
          <circle cx="59" cy="35.5" r="3" fill="#94a3b8" />
          <circle cx="70" cy="35.5" r="3" fill="#94a3b8" />
          <path d="M24 28L30 22H66L72 28Z" fill="#64748b" />
          <path d="M35 22L40 15H60L64 22Z" fill="#94a3b8" />
          <rect x="62" y="16.5" width="34" height="3.2" rx="1" fill="#e2e8f0" />
        </svg>
      );
    case 'fighterAircraft':
      return (
        <svg width="110" height="52" viewBox="0 0 110 52" className={`shrink-0 ${className}`} aria-label="Fighter Aircraft">
          <rect width="110" height="52" rx="6" fill="#0f172a" stroke="#334155" strokeWidth="1" />
          <path d="M16 29L34 25H66L92 28L76 31H34L16 29Z" fill="#cbd5e1" />
          <path d="M40 25L52 12L61 25Z" fill="#94a3b8" />
          <path d="M44 31L54 42L62 31Z" fill="#64748b" />
          <path d="M22 26L28 16L34 25Z" fill="#94a3b8" />
          <ellipse cx="73" cy="25" rx="9" ry="3" fill="#38bdf8" />
        </svg>
      );
    case 'drones':
      return (
        <svg width="110" height="52" viewBox="0 0 110 52" className={`shrink-0 ${className}`} aria-label="Recon Strike Drone">
          <rect width="110" height="52" rx="6" fill="#0f172a" stroke="#334155" strokeWidth="1" />
          <rect x="18" y="24" width="74" height="3.2" rx="1.6" fill="#94a3b8" />
          <path d="M36 26C36 21 52 19 64 23L74 26L64 29C52 31 36 30 36 26Z" fill="#e2e8f0" />
          <path d="M30 25L22 17H28L36 25Z" fill="#64748b" />
          <circle cx="63" cy="24" r="2.2" fill="#38bdf8" />
        </svg>
      );
    case 'motorizedVehicle':
      return (
        <svg width="110" height="52" viewBox="0 0 110 52" className={`shrink-0 ${className}`} aria-label="Motorized Vehicle">
          <rect width="110" height="52" rx="6" fill="#0f172a" stroke="#334155" strokeWidth="1" />
          <rect x="20" y="16" width="44" height="19" rx="2" fill="#64748b" />
          <path d="M64 19H79L87 26V35H64V19Z" fill="#94a3b8" />
          <rect x="68" y="21" width="10" height="6" rx="1" fill="#38bdf8" />
          <circle cx="32" cy="37" r="6" fill="#1e293b" stroke="#e2e8f0" strokeWidth="2" />
          <circle cx="74" cy="37" r="6" fill="#1e293b" stroke="#e2e8f0" strokeWidth="2" />
        </svg>
      );
    case 'logisticEquipment':
      return (
        <svg width="110" height="52" viewBox="0 0 110 52" className={`shrink-0 ${className}`} aria-label="Logistic Supply Crates">
          <rect width="110" height="52" rx="6" fill="#0f172a" stroke="#334155" strokeWidth="1" />
          <rect x="22" y="18" width="28" height="22" rx="2" fill="#d97706" stroke="#fde68a" strokeWidth="1.2" />
          <line x1="22" y1="25" x2="50" y2="25" stroke="#fef3c7" strokeWidth="1.2" />
          <line x1="36" y1="18" x2="36" y2="40" stroke="#fef3c7" strokeWidth="1.2" />
          <rect x="56" y="22" width="28" height="18" rx="2" fill="#b45309" stroke="#fcd34d" strokeWidth="1.2" />
          <rect x="62" y="13" width="16" height="9" rx="1.5" fill="#78350f" stroke="#fbbf24" strokeWidth="1" />
        </svg>
      );
    case 'destroyer':
      return (
        <svg width="110" height="52" viewBox="0 0 110 52" className={`shrink-0 ${className}`} aria-label="Destroyer">
          <rect width="110" height="52" rx="6" fill="#082f49" stroke="#1e40af" strokeWidth="1" />
          <path d="M16 33L24 40H84L95 31H24Z" fill="#94a3b8" />
          <rect x="38" y="22" width="26" height="9" rx="1" fill="#cbd5e1" />
          <rect x="46" y="15" width="9" height="7" fill="#64748b" />
          <rect x="70" y="27" width="12" height="3" fill="#e2e8f0" />
        </svg>
      );
    case 'battleship':
      return (
        <svg width="110" height="52" viewBox="0 0 110 52" className={`shrink-0 ${className}`} aria-label="Battleship">
          <rect width="110" height="52" rx="6" fill="#082f49" stroke="#1e40af" strokeWidth="1" />
          <path d="M12 34L22 42H88L98 31H20Z" fill="#cbd5e1" />
          <rect x="36" y="19" width="32" height="12" rx="1" fill="#94a3b8" />
          <rect x="44" y="11" width="14" height="8" fill="#64748b" />
          <rect x="72" y="25" width="18" height="4" fill="#f8fafc" />
          <rect x="18" y="26" width="15" height="4" fill="#f8fafc" />
        </svg>
      );
    case 'carrier':
    default:
      return (
        <svg width="110" height="52" viewBox="0 0 110 52" className={`shrink-0 ${className}`} aria-label="Aircraft Carrier">
          <rect width="110" height="52" rx="6" fill="#082f49" stroke="#1e40af" strokeWidth="1" />
          <path d="M12 33L22 42H88L98 31H18Z" fill="#64748b" />
          <rect x="14" y="27" width="84" height="5" rx="1" fill="#cbd5e1" />
          <rect x="64" y="17" width="13" height="10" rx="1" fill="#94a3b8" />
          <line x1="20" y1="29.5" x2="90" y2="29.5" stroke="#fbbf24" strokeDasharray="4 3" strokeWidth="1.2" />
        </svg>
      );
  }
};

export const ExecuteArrowIcon32: React.FC<{ active?: boolean; className?: string }> = ({
  active = false,
  className = '',
}) => (
  <svg
    width={32}
    height={32}
    viewBox="0 0 32 32"
    className={`shrink-0 block ${className}`}
    aria-hidden="true"
  >
    {/* Dotted border line being broken across the middle */}
    <line
      x1="17"
      y1="3"
      x2="17"
      y2="9.5"
      stroke={active ? '#fde68a' : '#94a3b8'}
      strokeWidth="2.4"
      strokeDasharray="2.5 2.5"
      strokeLinecap="round"
    />
    <line
      x1="17"
      y1="22.5"
      x2="17"
      y2="29"
      stroke={active ? '#fde68a' : '#94a3b8'}
      strokeWidth="2.4"
      strokeDasharray="2.5 2.5"
      strokeLinecap="round"
    />
    {/* Shattered border sparks around the breach */}
    <path
      d="M15.5 11.5L12.5 8.8M18.5 11.5L21 9M15.5 20.5L12.5 23.2M18.5 20.5L21 23"
      stroke={active ? '#fcd34d' : '#cbd5e1'}
      strokeWidth="1.4"
      strokeLinecap="round"
    />
    {/* Offensive spear/arrow punching left-to-right through the dotted line */}
    <path
      d="M4 16H26.5M26.5 16L20 10.5M26.5 16L20 21.5"
      fill="none"
      stroke={active ? '#ecfdf5' : '#f59e0b'}
      strokeWidth="3.2"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
);



import {
  FormableDefinition,
  Ideology,
  Point,
  Province,
  SeaZone,
  State,
  TerrainType,
} from '../types/game';

export interface RegionSeed {
  id: string;
  tag: string;
  name: string;
  color: string;
  flagId: string;
  ideology: Ideology;
  gdpBillions: number; // Regional GDP in EUR billions (Lombardy is highest ~440)
  capitalName: string;
  capitalLat: number;
  capitalLon: number;
  cities: { name: string; lat: number; lon: number }[];
  states: {
    id: string;
    name: string;
    population: number;
    gdpShare: number;
    landmass: 'mainland' | 'sicily' | 'sardinia';
    provinces: {
      id: string;
      name: string;
      lat: number;
      lon: number;
      terrain: TerrainType;
      isRiverBorder?: boolean;
    }[];
  }[];
}

export const MAP_WIDTH = 960;
export const MAP_HEIGHT = 1120;

export function latLonToXY(lat: number, lon: number): Point {
  const x = 48 + ((lon - 6.45) / 12.35) * 860;
  const y = 38 + ((47.25 - lat) / 10.85) * 1040;
  return { x: Math.round(x * 10) / 10, y: Math.round(y * 10) / 10 };
}

// Detailed outlines in [lat, lon]
const MAINLAND_LATLON: [number, number][] = [
  [45.85, 6.85], // Mont Blanc / W Aosta
  [46.02, 7.65], // Matterhorn
  [46.45, 8.40], // Simplon / Ossola
  [46.22, 9.05], // Chiavenna
  [46.58, 10.15], // Livigno
  [46.85, 10.50], // Reschen Pass
  [47.08, 11.50], // Brenner
  [47.06, 12.22], // Aurina
  [46.66, 13.70], // Tarvisio
  [46.15, 13.65], // Gorizia N
  [45.64, 13.85], // Trieste E
  [45.58, 13.72], // Trieste Bay
  [45.77, 13.45], // Grado
  [45.60, 12.90], // Caorle
  [45.43, 12.38], // Venice Lagoon
  [45.00, 12.52], // Po Delta
  [44.45, 12.30], // Ravenna
  [44.06, 12.58], // Rimini
  [43.62, 13.53], // Ancona
  [43.00, 13.88], // San Benedetto
  [42.47, 14.23], // Pescara
  [42.02, 15.02], // Termoli
  [41.92, 15.65], // Gargano N
  [41.88, 16.18], // Vieste
  [41.52, 15.92], // Manfredonia
  [41.13, 16.88], // Bari
  [40.64, 17.95], // Brindisi
  [40.14, 18.52], // Otranto
  [39.79, 18.36], // Santa Maria di Leuca
  [40.05, 17.98], // Gallipoli
  [40.46, 17.22], // Taranto
  [40.22, 16.70], // Policoro
  [39.65, 16.55], // Sibari
  [39.10, 17.15], // Crotone
  [38.82, 16.62], // Squillace
  [37.92, 16.06], // Bova Marina
  [38.09, 15.63], // Reggio Calabria
  [38.75, 16.14], // Tropea
  [39.55, 15.82], // Cetraro
  [40.02, 15.58], // Sapri
  [40.00, 15.26], // Palinuro
  [40.42, 14.98], // Agropoli
  [40.67, 14.76], // Salerno
  [40.82, 14.12], // Naples
  [41.22, 13.57], // Gaeta
  [41.45, 12.63], // Anzio
  [41.73, 12.27], // Ostia
  [42.10, 11.78], // Civitavecchia
  [42.42, 11.12], // Argentario
  [42.92, 10.52], // Piombino
  [43.55, 10.30], // Livorno
  [44.03, 10.02], // Carrara
  [44.10, 9.75], // La Spezia
  [44.32, 9.20], // Portofino
  [44.40, 8.92], // Genoa
  [44.28, 8.48], // Savona
  [43.88, 8.02], // Imperia
  [43.78, 7.60], // Ventimiglia
  [44.12, 7.68], // Tenda
  [44.38, 6.92], // Maddalena Pass
  [44.95, 6.72], // Bardonecchia
  [45.32, 7.05], // Lanzo
];

const SICILY_LATLON: [number, number][] = [
  [38.27, 15.65], // Messina Strait
  [37.50, 15.12], // Catania
  [37.05, 15.30], // Syracuse
  [36.68, 15.10], // Capo Passero
  [37.06, 14.25], // Gela
  [37.30, 13.58], // Agrigento
  [37.58, 12.78], // Mazara
  [37.80, 12.43], // Marsala
  [38.05, 12.52], // Trapani
  [38.18, 13.28], // Palermo
  [38.04, 14.02], // Cefalu
  [38.18, 14.78], // Capo d'Orlando
  [38.24, 15.24], // Milazzo
];

const SARDINIA_LATLON: [number, number][] = [
  [41.24, 9.28], // Santa Teresa Gallura
  [40.92, 9.65], // Olbia
  [40.28, 9.66], // Dorgali
  [39.65, 9.68], // Tortoli
  [39.12, 9.53], // Villasimius
  [39.20, 9.10], // Cagliari
  [38.90, 8.88], // Pula
  [39.06, 8.42], // Sant'Antioco
  [39.58, 8.45], // Buggerru
  [39.90, 8.50], // Oristano
  [40.55, 8.32], // Alghero
  [40.95, 8.22], // Stintino
  [40.86, 8.70], // Castelsardo
];

export const REGION_SEEDS: RegionSeed[] = [
  {
    id: 'piedmont',
    tag: 'PIE',
    name: 'Piedmont',
    color: '#2563eb',
    flagId: 'piedmont',
    ideology: 'Center',
    gdpBillions: 148,
    capitalName: 'Turin',
    capitalLat: 45.07,
    capitalLon: 7.68,
    cities: [
      { name: 'Novara', lat: 45.45, lon: 8.62 },
      { name: 'Cuneo', lat: 44.38, lon: 7.55 },
      { name: 'Alessandria', lat: 44.91, lon: 8.61 },
      { name: 'Asti', lat: 44.90, lon: 8.21 },
      { name: 'Vercelli', lat: 45.32, lon: 8.42 },
      { name: 'Ivrea', lat: 45.45, lon: 7.88 },
    ],
    states: [
      {
        id: 'st_torino',
        name: 'Torino Metropolitan',
        population: 2200000,
        gdpShare: 0.44,
        landmass: 'mainland',
        provinces: [
          { id: 'pr_torino_c', name: 'Torino', lat: 45.07, lon: 7.68, terrain: 'City' },
          { id: 'pr_susa', name: 'Val di Susa', lat: 45.12, lon: 7.05, terrain: 'Mountains' },
          { id: 'pr_ivrea', name: 'Ivrea', lat: 45.45, lon: 7.88, terrain: 'Plains' },
        ],
      },
      {
        id: 'st_cuneo',
        name: 'Cuneo & Maritime Alps',
        population: 580000,
        gdpShare: 0.17,
        landmass: 'mainland',
        provinces: [
          { id: 'pr_cuneo', name: 'Cuneo', lat: 44.38, lon: 7.55, terrain: 'Mountains' },
          { id: 'pr_alba', name: 'Alba', lat: 44.70, lon: 8.03, terrain: 'Forest' },
          { id: 'pr_saluzzo', name: 'Saluzzo', lat: 44.64, lon: 7.25, terrain: 'Mountains' },
        ],
      },
      {
        id: 'st_alessandria',
        name: 'Alessandria & Monferrato',
        population: 620000,
        gdpShare: 0.18,
        landmass: 'mainland',
        provinces: [
          { id: 'pr_alessandria', name: 'Alessandria', lat: 44.91, lon: 8.61, terrain: 'Plains' },
          { id: 'pr_asti', name: 'Asti', lat: 44.90, lon: 8.21, terrain: 'Plains' },
          { id: 'pr_casale', name: 'Casale Monferrato', lat: 45.14, lon: 8.45, terrain: 'Plains', isRiverBorder: true },
        ],
      },
      {
        id: 'st_novara',
        name: 'Novara & Verbano',
        population: 850000,
        gdpShare: 0.21,
        landmass: 'mainland',
        provinces: [
          { id: 'pr_novara', name: 'Novara', lat: 45.45, lon: 8.62, terrain: 'Plains' },
          { id: 'pr_vercelli', name: 'Vercelli', lat: 45.32, lon: 8.42, terrain: 'Plains' },
          { id: 'pr_verbania', name: 'Verbano-Ossola', lat: 46.05, lon: 8.40, terrain: 'Mountains' },
        ],
      },
    ],
  },
  {
    id: 'aosta_valley',
    tag: 'AOS',
    name: 'Aosta Valley',
    color: '#0891b2',
    flagId: 'aosta_valley',
    ideology: 'Center',
    gdpBillions: 5.5,
    capitalName: 'Aosta',
    capitalLat: 45.74,
    capitalLon: 7.32,
    cities: [
      { name: 'Courmayeur', lat: 45.79, lon: 6.97 },
      { name: 'Saint-Vincent', lat: 45.75, lon: 7.64 },
    ],
    states: [
      {
        id: 'st_aosta_west',
        name: 'Upper Dora Baltea',
        population: 45000,
        gdpShare: 0.35,
        landmass: 'mainland',
        provinces: [
          { id: 'pr_courmayeur', name: 'Courmayeur', lat: 45.79, lon: 6.97, terrain: 'Mountains' },
          { id: 'pr_morgex', name: 'Morgex', lat: 45.75, lon: 7.10, terrain: 'Mountains' },
          { id: 'pr_cogne', name: 'Gran Paradiso', lat: 45.60, lon: 7.25, terrain: 'Mountains' },
        ],
      },
      {
        id: 'st_aosta_center',
        name: 'Aosta Central Valley',
        population: 52000,
        gdpShare: 0.40,
        landmass: 'mainland',
        provinces: [
          { id: 'pr_aosta', name: 'Aosta', lat: 45.74, lon: 7.32, terrain: 'City' },
          { id: 'pr_st_vincent', name: 'Saint-Vincent', lat: 45.75, lon: 7.64, terrain: 'Mountains' },
          { id: 'pr_cervinia', name: 'Valtournenche', lat: 45.92, lon: 7.62, terrain: 'Mountains' },
        ],
      },
      {
        id: 'st_aosta_east',
        name: 'Lower Valley & Monte Rosa',
        population: 28000,
        gdpShare: 0.25,
        landmass: 'mainland',
        provinces: [
          { id: 'pr_verres', name: 'Verres', lat: 45.66, lon: 7.69, terrain: 'Mountains' },
          { id: 'pr_gressoney', name: 'Gressoney', lat: 45.82, lon: 7.82, terrain: 'Mountains' },
          { id: 'pr_pont_st_martin', name: 'Pont-Saint-Martin', lat: 45.60, lon: 7.79, terrain: 'Mountains' },
        ],
      },
    ],
  },
  {
    id: 'lombardy',
    tag: 'LOM',
    name: 'Lombardy',
    color: '#16a34a',
    flagId: 'lombardy',
    ideology: 'Right',
    gdpBillions: 440, // Highest Italian region
    capitalName: 'Milan',
    capitalLat: 45.46,
    capitalLon: 9.19,
    cities: [
      { name: 'Brescia', lat: 45.54, lon: 10.21 },
      { name: 'Bergamo', lat: 45.70, lon: 9.67 },
      { name: 'Pavia', lat: 45.18, lon: 9.16 },
      { name: 'Monza', lat: 45.58, lon: 9.27 },
      { name: 'Como', lat: 45.81, lon: 9.08 },
      { name: 'Varese', lat: 45.82, lon: 8.82 },
      { name: 'Cremona', lat: 45.13, lon: 10.02 },
      { name: 'Mantova', lat: 45.16, lon: 10.79 },
    ],
    states: [
      {
        id: 'st_milano',
        name: 'Milano & Brianza',
        population: 4100000,
        gdpShare: 0.45,
        landmass: 'mainland',
        provinces: [
          { id: 'pr_milano', name: 'Milano', lat: 45.46, lon: 9.19, terrain: 'City' },
          { id: 'pr_monza', name: 'Monza', lat: 45.58, lon: 9.27, terrain: 'City' },
          { id: 'pr_legnano', name: 'Legnano', lat: 45.60, lon: 8.91, terrain: 'Plains' },
        ],
      },
      {
        id: 'st_como_sondrio',
        name: 'Insubria & Valtellina',
        population: 1650000,
        gdpShare: 0.14,
        landmass: 'mainland',
        provinces: [
          { id: 'pr_como', name: 'Como', lat: 45.81, lon: 9.08, terrain: 'Forest' },
          { id: 'pr_varese', name: 'Varese', lat: 45.82, lon: 8.82, terrain: 'Forest' },
          { id: 'pr_sondrio', name: 'Sondrio', lat: 46.17, lon: 9.87, terrain: 'Mountains' },
        ],
      },
      {
        id: 'st_bergamo',
        name: 'Bergamo & Orobie',
        population: 1120000,
        gdpShare: 0.13,
        landmass: 'mainland',
        provinces: [
          { id: 'pr_bergamo', name: 'Bergamo', lat: 45.70, lon: 9.67, terrain: 'City' },
          { id: 'pr_clusone', name: 'Val Seriana', lat: 45.88, lon: 9.95, terrain: 'Mountains' },
          { id: 'pr_treviglio', name: 'Treviglio', lat: 45.52, lon: 9.59, terrain: 'Plains' },
        ],
      },
      {
        id: 'st_brescia',
        name: 'Brescia & Garda',
        population: 1260000,
        gdpShare: 0.15,
        landmass: 'mainland',
        provinces: [
          { id: 'pr_brescia', name: 'Brescia', lat: 45.54, lon: 10.21, terrain: 'City' },
          { id: 'pr_camonica', name: 'Val Camonica', lat: 46.02, lon: 10.32, terrain: 'Mountains' },
          { id: 'pr_desenzano', name: 'Garda West', lat: 45.47, lon: 10.54, terrain: 'Plains' },
        ],
      },
      {
        id: 'st_pavia_mantova',
        name: 'Pavia & Po Plain',
        population: 1870000,
        gdpShare: 0.13,
        landmass: 'mainland',
        provinces: [
          { id: 'pr_pavia', name: 'Pavia', lat: 45.18, lon: 9.16, terrain: 'Plains', isRiverBorder: true },
          { id: 'pr_cremona', name: 'Cremona', lat: 45.13, lon: 10.02, terrain: 'Plains', isRiverBorder: true },
          { id: 'pr_mantova', name: 'Mantova', lat: 45.16, lon: 10.79, terrain: 'Plains', isRiverBorder: true },
        ],
      },
    ],
  },
  {
    id: 'trentino',
    tag: 'TRE',
    name: 'Trentino-Alto Adige',
    color: '#059669',
    flagId: 'trentino',
    ideology: 'Center',
    gdpBillions: 52,
    capitalName: 'Trento',
    capitalLat: 46.07,
    capitalLon: 11.12,
    cities: [
      { name: 'Bolzano', lat: 46.50, lon: 11.35 },
      { name: 'Rovereto', lat: 45.89, lon: 11.04 },
      { name: 'Merano', lat: 46.67, lon: 11.16 },
    ],
    states: [
      {
        id: 'st_bolzano',
        name: 'South Tyrol / Bolzano',
        population: 340000,
        gdpShare: 0.38,
        landmass: 'mainland',
        provinces: [
          { id: 'pr_bolzano', name: 'Bolzano', lat: 46.50, lon: 11.35, terrain: 'City' },
          { id: 'pr_merano', name: 'Merano', lat: 46.67, lon: 11.16, terrain: 'Mountains' },
          { id: 'pr_bressanone', name: 'Bressanone', lat: 46.72, lon: 11.65, terrain: 'Mountains' },
        ],
      },
      {
        id: 'st_pusteria',
        name: 'Val Pusteria & Venosta',
        population: 195000,
        gdpShare: 0.20,
        landmass: 'mainland',
        provinces: [
          { id: 'pr_brunico', name: 'Brunico', lat: 46.80, lon: 11.94, terrain: 'Mountains' },
          { id: 'pr_silandro', name: 'Val Venosta', lat: 46.63, lon: 10.77, terrain: 'Mountains' },
          { id: 'pr_vipiteno', name: 'Brenner Pass', lat: 46.90, lon: 11.43, terrain: 'Mountains' },
        ],
      },
      {
        id: 'st_trento',
        name: 'Trento & Adige Valley',
        population: 545000,
        gdpShare: 0.42,
        landmass: 'mainland',
        provinces: [
          { id: 'pr_trento', name: 'Trento', lat: 46.07, lon: 11.12, terrain: 'City' },
          { id: 'pr_rovereto', name: 'Rovereto', lat: 45.89, lon: 11.04, terrain: 'Mountains' },
          { id: 'pr_cles', name: 'Val di Non', lat: 46.36, lon: 11.03, terrain: 'Mountains' },
        ],
      },
    ],
  },
  {
    id: 'veneto',
    tag: 'VEN',
    name: 'Veneto',
    color: '#d97706',
    flagId: 'veneto',
    ideology: 'Right',
    gdpBillions: 184,
    capitalName: 'Venice',
    capitalLat: 45.44,
    capitalLon: 12.31,
    cities: [
      { name: 'Verona', lat: 45.44, lon: 10.99 },
      { name: 'Padua', lat: 45.41, lon: 11.88 },
      { name: 'Treviso', lat: 45.67, lon: 12.24 },
      { name: 'Vicenza', lat: 45.55, lon: 11.54 },
      { name: 'Rovigo', lat: 45.07, lon: 11.79 },
      { name: 'Belluno', lat: 46.14, lon: 12.22 },
    ],
    states: [
      {
        id: 'st_venezia',
        name: 'Venezia Lagoon',
        population: 840000,
        gdpShare: 0.22,
        landmass: 'mainland',
        provinces: [
          { id: 'pr_venezia', name: 'Venezia', lat: 45.44, lon: 12.31, terrain: 'City' },
          { id: 'pr_chioggia', name: 'Chioggia', lat: 45.22, lon: 12.28, terrain: 'Beach' },
          { id: 'pr_jesolo', name: 'Jesolo', lat: 45.54, lon: 12.64, terrain: 'Beach' },
        ],
      },
      {
        id: 'st_verona',
        name: 'Verona & Adige',
        population: 930000,
        gdpShare: 0.22,
        landmass: 'mainland',
        provinces: [
          { id: 'pr_verona', name: 'Verona', lat: 45.44, lon: 10.99, terrain: 'City' },
          { id: 'pr_legnago', name: 'Legnago', lat: 45.19, lon: 11.31, terrain: 'Plains' },
          { id: 'pr_lessinia', name: 'Lessinia', lat: 45.63, lon: 11.00, terrain: 'Mountains' },
        ],
      },
      {
        id: 'st_padova',
        name: 'Padova & Vicenza',
        population: 1790000,
        gdpShare: 0.34,
        landmass: 'mainland',
        provinces: [
          { id: 'pr_padova', name: 'Padova', lat: 45.41, lon: 11.88, terrain: 'City' },
          { id: 'pr_vicenza', name: 'Vicenza', lat: 45.55, lon: 11.54, terrain: 'Plains' },
          { id: 'pr_rovigo', name: 'Rovigo', lat: 45.07, lon: 11.79, terrain: 'Plains', isRiverBorder: true },
        ],
      },
      {
        id: 'st_treviso_belluno',
        name: 'Treviso & Dolomites',
        population: 1090000,
        gdpShare: 0.22,
        landmass: 'mainland',
        provinces: [
          { id: 'pr_treviso', name: 'Treviso', lat: 45.67, lon: 12.24, terrain: 'Plains' },
          { id: 'pr_belluno', name: 'Belluno', lat: 46.14, lon: 12.22, terrain: 'Mountains' },
          { id: 'pr_cortina', name: 'Cadore', lat: 46.54, lon: 12.14, terrain: 'Mountains' },
        ],
      },
    ],
  },
  {
    id: 'friuli',
    tag: 'FVG',
    name: 'Friuli-Venezia Giulia',
    color: '#0284c7',
    flagId: 'friuli',
    ideology: 'Right',
    gdpBillions: 44,
    capitalName: 'Trieste',
    capitalLat: 45.65,
    capitalLon: 13.78,
    cities: [
      { name: 'Udine', lat: 46.07, lon: 13.23 },
      { name: 'Pordenone', lat: 45.96, lon: 12.66 },
      { name: 'Gorizia', lat: 45.94, lon: 13.62 },
    ],
    states: [
      {
        id: 'st_trieste',
        name: 'Trieste & Karst',
        population: 370000,
        gdpShare: 0.32,
        landmass: 'mainland',
        provinces: [
          { id: 'pr_trieste', name: 'Trieste', lat: 45.65, lon: 13.78, terrain: 'City' },
          { id: 'pr_monfalcone', name: 'Gorizia Coast', lat: 45.81, lon: 13.53, terrain: 'Beach' },
          { id: 'pr_gorizia', name: 'Gorizia', lat: 45.94, lon: 13.62, terrain: 'Plains' },
        ],
      },
      {
        id: 'st_udine',
        name: 'Udine & Carnia',
        population: 520000,
        gdpShare: 0.42,
        landmass: 'mainland',
        provinces: [
          { id: 'pr_udine', name: 'Udine', lat: 46.07, lon: 13.23, terrain: 'City' },
          { id: 'pr_tolmezzo', name: 'Carnia', lat: 46.40, lon: 13.02, terrain: 'Mountains' },
          { id: 'pr_grado', name: 'Lignano-Grado', lat: 45.72, lon: 13.20, terrain: 'Beach' },
        ],
      },
      {
        id: 'st_pordenone',
        name: 'Pordenone & Tagliamento',
        population: 310000,
        gdpShare: 0.26,
        landmass: 'mainland',
        provinces: [
          { id: 'pr_pordenone', name: 'Pordenone', lat: 45.96, lon: 12.66, terrain: 'Plains' },
          { id: 'pr_spilimbergo', name: 'Spilimbergo', lat: 46.11, lon: 12.90, terrain: 'Forest' },
          { id: 'pr_maniago', name: 'Prealps', lat: 46.20, lon: 12.65, terrain: 'Mountains' },
        ],
      },
    ],
  },
  {
    id: 'liguria',
    tag: 'LIG',
    name: 'Liguria',
    color: '#0d9488',
    flagId: 'liguria',
    ideology: 'Left',
    gdpBillions: 54,
    capitalName: 'Genoa',
    capitalLat: 44.41,
    capitalLon: 8.93,
    cities: [
      { name: 'La Spezia', lat: 44.10, lon: 9.82 },
      { name: 'Savona', lat: 44.31, lon: 8.48 },
      { name: 'Imperia', lat: 43.89, lon: 8.03 },
      { name: 'Sanremo', lat: 43.82, lon: 7.77 },
    ],
    states: [
      {
        id: 'st_genova',
        name: 'Genova Gulf',
        population: 820000,
        gdpShare: 0.55,
        landmass: 'mainland',
        provinces: [
          { id: 'pr_genova', name: 'Genova', lat: 44.41, lon: 8.93, terrain: 'City' },
          { id: 'pr_rapallo', name: 'Tigullio', lat: 44.35, lon: 9.23, terrain: 'Beach' },
          { id: 'pr_busalla', name: 'Giovi Pass', lat: 44.58, lon: 8.95, terrain: 'Mountains' },
        ],
      },
      {
        id: 'st_savona_imperia',
        name: 'Riviera di Ponente',
        population: 480000,
        gdpShare: 0.28,
        landmass: 'mainland',
        provinces: [
          { id: 'pr_savona', name: 'Savona', lat: 44.31, lon: 8.48, terrain: 'Beach' },
          { id: 'pr_imperia', name: 'Imperia', lat: 43.89, lon: 8.03, terrain: 'Beach' },
          { id: 'pr_sanremo', name: 'Sanremo', lat: 43.82, lon: 7.77, terrain: 'Mountains' },
        ],
      },
      {
        id: 'st_laspezia',
        name: 'Riviera di Levante',
        population: 220000,
        gdpShare: 0.17,
        landmass: 'mainland',
        provinces: [
          { id: 'pr_laspezia', name: 'La Spezia', lat: 44.10, lon: 9.82, terrain: 'City' },
          { id: 'pr_levanto', name: 'Cinque Terre', lat: 44.17, lon: 9.61, terrain: 'Mountains' },
          { id: 'pr_sarzana', name: 'Sarzana', lat: 44.11, lon: 9.96, terrain: 'Forest' },
        ],
      },
    ],
  },
  {
    id: 'emilia_romagna',
    tag: 'EMI',
    name: 'Emilia-Romagna',
    color: '#dc2626',
    flagId: 'emilia_romagna',
    ideology: 'Left',
    gdpBillions: 178,
    capitalName: 'Bologna',
    capitalLat: 44.49,
    capitalLon: 11.34,
    cities: [
      { name: 'Parma', lat: 44.80, lon: 10.33 },
      { name: 'Modena', lat: 44.65, lon: 10.92 },
      { name: 'Rimini', lat: 44.06, lon: 12.57 },
      { name: 'Piacenza', lat: 45.05, lon: 9.69 },
      { name: 'Reggio Emilia', lat: 44.70, lon: 10.63 },
      { name: 'Ferrara', lat: 44.84, lon: 11.62 },
      { name: 'Ravenna', lat: 44.42, lon: 12.20 },
    ],
    states: [
      {
        id: 'st_bologna',
        name: 'Bologna & Apennines',
        population: 1020000,
        gdpShare: 0.26,
        landmass: 'mainland',
        provinces: [
          { id: 'pr_bologna', name: 'Bologna', lat: 44.49, lon: 11.34, terrain: 'City' },
          { id: 'pr_imola', name: 'Imola', lat: 44.35, lon: 11.71, terrain: 'Plains' },
          { id: 'pr_porretta', name: 'Porretta', lat: 44.16, lon: 10.97, terrain: 'Mountains' },
        ],
      },
      {
        id: 'st_parma_piacenza',
        name: 'Emilia Occidentale',
        population: 740000,
        gdpShare: 0.20,
        landmass: 'mainland',
        provinces: [
          { id: 'pr_piacenza', name: 'Piacenza', lat: 45.05, lon: 9.69, terrain: 'Plains', isRiverBorder: true },
          { id: 'pr_parma', name: 'Parma', lat: 44.80, lon: 10.33, terrain: 'City' },
          { id: 'pr_borgotaro', name: 'Val Taro', lat: 44.49, lon: 9.77, terrain: 'Mountains' },
        ],
      },
      {
        id: 'st_modena_reggio',
        name: 'Modena & Reggio',
        population: 1230000,
        gdpShare: 0.28,
        landmass: 'mainland',
        provinces: [
          { id: 'pr_reggio_emilia', name: 'Reggio Emilia', lat: 44.70, lon: 10.63, terrain: 'Plains' },
          { id: 'pr_modena', name: 'Modena', lat: 44.65, lon: 10.92, terrain: 'City' },
          { id: 'pr_pavullo', name: 'Frignano', lat: 44.33, lon: 10.83, terrain: 'Mountains' },
        ],
      },
      {
        id: 'st_romagna',
        name: 'Romagna & Ferrara',
        population: 1460000,
        gdpShare: 0.26,
        landmass: 'mainland',
        provinces: [
          { id: 'pr_ferrara', name: 'Ferrara', lat: 44.84, lon: 11.62, terrain: 'Plains', isRiverBorder: true },
          { id: 'pr_ravenna', name: 'Ravenna', lat: 44.42, lon: 12.20, terrain: 'Beach' },
          { id: 'pr_rimini', name: 'Rimini', lat: 44.06, lon: 12.57, terrain: 'Beach' },
        ],
      },
    ],
  },
  {
    id: 'tuscany',
    tag: 'TUS',
    name: 'Tuscany',
    color: '#9333ea',
    flagId: 'tuscany',
    ideology: 'Left',
    gdpBillions: 128,
    capitalName: 'Florence',
    capitalLat: 43.77,
    capitalLon: 11.25,
    cities: [
      { name: 'Pisa', lat: 43.72, lon: 10.40 },
      { name: 'Siena', lat: 43.32, lon: 11.33 },
      { name: 'Livorno', lat: 43.55, lon: 10.31 },
      { name: 'Lucca', lat: 43.84, lon: 10.50 },
      { name: 'Arezzo', lat: 43.46, lon: 11.88 },
      { name: 'Grosseto', lat: 42.76, lon: 11.11 },
      { name: 'Pistoia', lat: 43.93, lon: 10.92 },
    ],
    states: [
      {
        id: 'st_firenze',
        name: 'Firenze & Prato',
        population: 1450000,
        gdpShare: 0.40,
        landmass: 'mainland',
        provinces: [
          { id: 'pr_firenze', name: 'Firenze', lat: 43.77, lon: 11.25, terrain: 'City' },
          { id: 'pr_pistoia', name: 'Pistoia', lat: 43.93, lon: 10.92, terrain: 'Mountains' },
          { id: 'pr_empoli', name: 'Empoli', lat: 43.72, lon: 10.95, terrain: 'Plains' },
        ],
      },
      {
        id: 'st_pisa_lucca',
        name: 'Pisa & Versilia',
        population: 1150000,
        gdpShare: 0.28,
        landmass: 'mainland',
        provinces: [
          { id: 'pr_pisa', name: 'Pisa', lat: 43.72, lon: 10.40, terrain: 'Plains' },
          { id: 'pr_livorno', name: 'Livorno', lat: 43.55, lon: 10.31, terrain: 'City' },
          { id: 'pr_lucca', name: 'Lucca', lat: 43.84, lon: 10.50, terrain: 'Forest' },
        ],
      },
      {
        id: 'st_siena_arezzo',
        name: 'Siena & Valdichiana',
        population: 610000,
        gdpShare: 0.17,
        landmass: 'mainland',
        provinces: [
          { id: 'pr_siena', name: 'Siena', lat: 43.32, lon: 11.33, terrain: 'Forest' },
          { id: 'pr_arezzo', name: 'Arezzo', lat: 43.46, lon: 11.88, terrain: 'Mountains' },
          { id: 'pr_montepulciano', name: 'Val d\'Orcia', lat: 43.10, lon: 11.78, terrain: 'Forest' },
        ],
      },
      {
        id: 'st_grosseto',
        name: 'Maremma & Piombino',
        population: 450000,
        gdpShare: 0.15,
        landmass: 'mainland',
        provinces: [
          { id: 'pr_grosseto', name: 'Grosseto', lat: 42.76, lon: 11.11, terrain: 'Plains' },
          { id: 'pr_piombino', name: 'Piombino', lat: 42.93, lon: 10.53, terrain: 'Beach' },
          { id: 'pr_orbetello', name: 'Argentario', lat: 42.44, lon: 11.21, terrain: 'Beach' },
        ],
      },
    ],
  },
  {
    id: 'umbria',
    tag: 'UMB',
    name: 'Umbria',
    color: '#15803d',
    flagId: 'umbria',
    ideology: 'Far-Left',
    gdpBillions: 25,
    capitalName: 'Perugia',
    capitalLat: 43.11,
    capitalLon: 12.39,
    cities: [
      { name: 'Terni', lat: 42.56, lon: 12.64 },
      { name: 'Foligno', lat: 42.96, lon: 12.70 },
      { name: 'Orvieto', lat: 42.72, lon: 12.11 },
    ],
    states: [
      {
        id: 'st_perugia',
        name: 'Perugia & Trasimeno',
        population: 420000,
        gdpShare: 0.48,
        landmass: 'mainland',
        provinces: [
          { id: 'pr_perugia', name: 'Perugia', lat: 43.11, lon: 12.39, terrain: 'City' },
          { id: 'pr_citta_castello', name: 'Alto Tevere', lat: 43.46, lon: 12.24, terrain: 'Forest' },
          { id: 'pr_foligno', name: 'Foligno', lat: 42.96, lon: 12.70, terrain: 'Plains' },
        ],
      },
      {
        id: 'st_spoleto',
        name: 'Valnerina & Sibillini',
        population: 210000,
        gdpShare: 0.24,
        landmass: 'mainland',
        provinces: [
          { id: 'pr_spoleto', name: 'Spoleto', lat: 42.74, lon: 12.74, terrain: 'Mountains' },
          { id: 'pr_norcia', name: 'Norcia', lat: 42.79, lon: 13.09, terrain: 'Mountains' },
          { id: 'pr_gubbio', name: 'Gubbio', lat: 43.35, lon: 12.58, terrain: 'Mountains' },
        ],
      },
      {
        id: 'st_terni',
        name: 'Terni & Orvieto',
        population: 225000,
        gdpShare: 0.28,
        landmass: 'mainland',
        provinces: [
          { id: 'pr_terni', name: 'Terni', lat: 42.56, lon: 12.64, terrain: 'City' },
          { id: 'pr_orvieto', name: 'Orvieto', lat: 42.72, lon: 12.11, terrain: 'Forest' },
          { id: 'pr_narni', name: 'Narni', lat: 42.52, lon: 12.51, terrain: 'Forest' },
        ],
      },
    ],
  },
  {
    id: 'marche',
    tag: 'MAR',
    name: 'Marche',
    color: '#ca8a04',
    flagId: 'marche',
    ideology: 'Right',
    gdpBillions: 48,
    capitalName: 'Ancona',
    capitalLat: 43.62,
    capitalLon: 13.51,
    cities: [
      { name: 'Pesaro', lat: 43.91, lon: 12.91 },
      { name: 'Ascoli Piceno', lat: 42.85, lon: 13.57 },
      { name: 'Macerata', lat: 43.30, lon: 13.45 },
      { name: 'Urbino', lat: 43.73, lon: 12.64 },
    ],
    states: [
      {
        id: 'st_pesaro',
        name: 'Pesaro & Urbino',
        population: 350000,
        gdpShare: 0.24,
        landmass: 'mainland',
        provinces: [
          { id: 'pr_pesaro', name: 'Pesaro', lat: 43.91, lon: 12.91, terrain: 'Beach' },
          { id: 'pr_urbino', name: 'Urbino', lat: 43.73, lon: 12.64, terrain: 'Mountains' },
          { id: 'pr_fano', name: 'Fano', lat: 43.84, lon: 13.02, terrain: 'Beach' },
        ],
      },
      {
        id: 'st_ancona',
        name: 'Ancona & Conero',
        population: 470000,
        gdpShare: 0.34,
        landmass: 'mainland',
        provinces: [
          { id: 'pr_ancona', name: 'Ancona', lat: 43.62, lon: 13.51, terrain: 'City' },
          { id: 'pr_jesi', name: 'Jesi', lat: 43.52, lon: 13.24, terrain: 'Plains' },
          { id: 'pr_fabriano', name: 'Fabriano', lat: 43.34, lon: 12.90, terrain: 'Mountains' },
        ],
      },
      {
        id: 'st_macerata_ascoli',
        name: 'Macerata & Piceno',
        population: 660000,
        gdpShare: 0.42,
        landmass: 'mainland',
        provinces: [
          { id: 'pr_macerata', name: 'Macerata', lat: 43.30, lon: 13.45, terrain: 'Forest' },
          { id: 'pr_civitanova', name: 'Civitanova', lat: 43.31, lon: 13.73, terrain: 'Beach' },
          { id: 'pr_ascoli', name: 'Ascoli Piceno', lat: 42.85, lon: 13.57, terrain: 'Mountains' },
        ],
      },
    ],
  },
  {
    id: 'lazio',
    tag: 'LAZ',
    name: 'Lazio',
    color: '#eab308',
    flagId: 'lazio',
    ideology: 'Center',
    gdpBillions: 218,
    capitalName: 'Rome',
    capitalLat: 41.90,
    capitalLon: 12.50,
    cities: [
      { name: 'Latina', lat: 41.47, lon: 12.90 },
      { name: 'Viterbo', lat: 42.42, lon: 12.11 },
      { name: 'Frosinone', lat: 41.64, lon: 13.35 },
      { name: 'Civitavecchia', lat: 42.09, lon: 11.79 },
      { name: 'Rieti', lat: 42.40, lon: 12.86 },
      { name: 'Tivoli', lat: 41.96, lon: 12.80 },
    ],
    states: [
      {
        id: 'st_roma',
        name: 'Roma Capitale',
        population: 4200000,
        gdpShare: 0.72,
        landmass: 'mainland',
        provinces: [
          { id: 'pr_roma', name: 'Roma', lat: 41.90, lon: 12.50, terrain: 'City' },
          { id: 'pr_ostia', name: 'Ostia', lat: 41.74, lon: 12.29, terrain: 'Beach' },
          { id: 'pr_tivoli', name: 'Tivoli', lat: 41.96, lon: 12.80, terrain: 'Mountains' },
        ],
      },
      {
        id: 'st_viterbo',
        name: 'Tuscia & Rieti',
        population: 470000,
        gdpShare: 0.09,
        landmass: 'mainland',
        provinces: [
          { id: 'pr_viterbo', name: 'Viterbo', lat: 42.42, lon: 12.11, terrain: 'Forest' },
          { id: 'pr_civitavecchia', name: 'Civitavecchia', lat: 42.09, lon: 11.79, terrain: 'Beach' },
          { id: 'pr_rieti', name: 'Rieti', lat: 42.40, lon: 12.86, terrain: 'Mountains' },
        ],
      },
      {
        id: 'st_latina',
        name: 'Pontine Coast',
        population: 570000,
        gdpShare: 0.10,
        landmass: 'mainland',
        provinces: [
          { id: 'pr_latina', name: 'Latina', lat: 41.47, lon: 12.90, terrain: 'Plains' },
          { id: 'pr_anzio', name: 'Anzio', lat: 41.45, lon: 12.63, terrain: 'Beach' },
          { id: 'pr_gaeta', name: 'Gaeta', lat: 41.22, lon: 13.57, terrain: 'Beach' },
        ],
      },
      {
        id: 'st_frosinone',
        name: 'Ciociaria',
        population: 470000,
        gdpShare: 0.09,
        landmass: 'mainland',
        provinces: [
          { id: 'pr_frosinone', name: 'Frosinone', lat: 41.64, lon: 13.35, terrain: 'Forest' },
          { id: 'pr_cassino', name: 'Cassino', lat: 41.49, lon: 13.83, terrain: 'Mountains' },
          { id: 'pr_sora', name: 'Sora', lat: 41.72, lon: 13.61, terrain: 'Mountains' },
        ],
      },
    ],
  },
  {
    id: 'abruzzo',
    tag: 'ABR',
    name: 'Abruzzo',
    color: '#10b981',
    flagId: 'abruzzo',
    ideology: 'Right',
    gdpBillions: 37,
    capitalName: "L'Aquila",
    capitalLat: 42.35,
    capitalLon: 13.40,
    cities: [
      { name: 'Pescara', lat: 42.46, lon: 14.21 },
      { name: 'Teramo', lat: 42.66, lon: 13.70 },
      { name: 'Chieti', lat: 42.35, lon: 14.17 },
    ],
    states: [
      {
        id: 'st_laquila',
        name: "L'Aquila & Gran Sasso",
        population: 290000,
        gdpShare: 0.24,
        landmass: 'mainland',
        provinces: [
          { id: 'pr_laquila', name: "L'Aquila", lat: 42.35, lon: 13.40, terrain: 'Mountains' },
          { id: 'pr_avezzano', name: 'Avezzano', lat: 42.03, lon: 13.43, terrain: 'Mountains' },
          { id: 'pr_sulmona', name: 'Sulmona', lat: 42.05, lon: 13.93, terrain: 'Mountains' },
        ],
      },
      {
        id: 'st_pescara_teramo',
        name: 'Pescara & Teramo',
        population: 615000,
        gdpShare: 0.48,
        landmass: 'mainland',
        provinces: [
          { id: 'pr_pescara', name: 'Pescara', lat: 42.46, lon: 14.21, terrain: 'City' },
          { id: 'pr_teramo', name: 'Teramo', lat: 42.66, lon: 13.70, terrain: 'Forest' },
          { id: 'pr_giulianova', name: 'Giulianova', lat: 42.75, lon: 13.96, terrain: 'Beach' },
        ],
      },
      {
        id: 'st_chieti',
        name: 'Chieti & Maiella',
        population: 375000,
        gdpShare: 0.28,
        landmass: 'mainland',
        provinces: [
          { id: 'pr_chieti', name: 'Chieti', lat: 42.35, lon: 14.17, terrain: 'Forest' },
          { id: 'pr_lanciano', name: 'Lanciano', lat: 42.23, lon: 14.39, terrain: 'Plains' },
          { id: 'pr_vasto', name: 'Vasto', lat: 42.11, lon: 14.71, terrain: 'Beach' },
        ],
      },
    ],
  },
  {
    id: 'molise',
    tag: 'MOL',
    name: 'Molise',
    color: '#6366f1',
    flagId: 'molise',
    ideology: 'Center',
    gdpBillions: 7.2,
    capitalName: 'Campobasso',
    capitalLat: 41.56,
    capitalLon: 14.66,
    cities: [
      { name: 'Termoli', lat: 42.00, lon: 15.00 },
      { name: 'Isernia', lat: 41.59, lon: 14.23 },
    ],
    states: [
      {
        id: 'st_campobasso',
        name: 'Campobasso Hills',
        population: 135000,
        gdpShare: 0.44,
        landmass: 'mainland',
        provinces: [
          { id: 'pr_campobasso', name: 'Campobasso', lat: 41.56, lon: 14.66, terrain: 'Mountains' },
          { id: 'pr_bojano', name: 'Bojano', lat: 41.48, lon: 14.47, terrain: 'Mountains' },
          { id: 'pr_riccia', name: 'Fortore', lat: 41.49, lon: 14.84, terrain: 'Forest' },
        ],
      },
      {
        id: 'st_termoli',
        name: 'Biferno Coast',
        population: 75000,
        gdpShare: 0.30,
        landmass: 'mainland',
        provinces: [
          { id: 'pr_termoli', name: 'Termoli', lat: 42.00, lon: 15.00, terrain: 'Beach' },
          { id: 'pr_larino', name: 'Larino', lat: 41.80, lon: 14.91, terrain: 'Plains' },
          { id: 'pr_montenero', name: 'Trigno', lat: 41.96, lon: 14.78, terrain: 'Beach' },
        ],
      },
      {
        id: 'st_isernia',
        name: 'Isernia & Matese',
        population: 80000,
        gdpShare: 0.26,
        landmass: 'mainland',
        provinces: [
          { id: 'pr_isernia', name: 'Isernia', lat: 41.59, lon: 14.23, terrain: 'Mountains' },
          { id: 'pr_venafro', name: 'Venafro', lat: 41.49, lon: 14.04, terrain: 'Forest' },
          { id: 'pr_agnone', name: 'Agnone', lat: 41.81, lon: 14.38, terrain: 'Mountains' },
        ],
      },
    ],
  },
  {
    id: 'campania',
    tag: 'CAM',
    name: 'Campania',
    color: '#0ea5e9',
    flagId: 'campania',
    ideology: 'Left',
    gdpBillions: 120,
    capitalName: 'Naples',
    capitalLat: 40.85,
    capitalLon: 14.27,
    cities: [
      { name: 'Salerno', lat: 40.68, lon: 14.77 },
      { name: 'Caserta', lat: 41.07, lon: 14.33 },
      { name: 'Avellino', lat: 40.91, lon: 14.79 },
      { name: 'Benevento', lat: 41.13, lon: 14.78 },
      { name: 'Pozzuoli', lat: 40.82, lon: 14.12 },
    ],
    states: [
      {
        id: 'st_napoli',
        name: 'Napoli Metropolitan',
        population: 2980000,
        gdpShare: 0.54,
        landmass: 'mainland',
        provinces: [
          { id: 'pr_napoli', name: 'Napoli', lat: 40.85, lon: 14.27, terrain: 'City' },
          { id: 'pr_pozzuoli', name: 'Flegrei', lat: 40.82, lon: 14.12, terrain: 'Beach' },
          { id: 'pr_castellammare', name: 'Sorrento', lat: 40.63, lon: 14.38, terrain: 'Mountains' },
        ],
      },
      {
        id: 'st_caserta',
        name: 'Caserta & Volturno',
        population: 910000,
        gdpShare: 0.14,
        landmass: 'mainland',
        provinces: [
          { id: 'pr_caserta', name: 'Caserta', lat: 41.07, lon: 14.33, terrain: 'Plains' },
          { id: 'pr_mondragone', name: 'Domitia Coast', lat: 41.11, lon: 13.89, terrain: 'Beach' },
          { id: 'pr_capua', name: 'Teano', lat: 41.25, lon: 14.07, terrain: 'Forest' },
        ],
      },
      {
        id: 'st_irpinia',
        name: 'Irpinia & Sannio',
        population: 670000,
        gdpShare: 0.11,
        landmass: 'mainland',
        provinces: [
          { id: 'pr_avellino', name: 'Avellino', lat: 40.91, lon: 14.79, terrain: 'Mountains' },
          { id: 'pr_benevento', name: 'Benevento', lat: 41.13, lon: 14.78, terrain: 'Forest' },
          { id: 'pr_ariano', name: 'Ariano Irpino', lat: 41.15, lon: 15.09, terrain: 'Mountains' },
        ],
      },
      {
        id: 'st_salerno',
        name: 'Salerno & Cilento',
        population: 1060000,
        gdpShare: 0.21,
        landmass: 'mainland',
        provinces: [
          { id: 'pr_salerno', name: 'Salerno', lat: 40.68, lon: 14.77, terrain: 'City' },
          { id: 'pr_eboli', name: 'Piana del Sele', lat: 40.61, lon: 15.06, terrain: 'Plains' },
          { id: 'pr_palinuro', name: 'Cilento', lat: 40.15, lon: 15.32, terrain: 'Beach' },
        ],
      },
    ],
  },
  {
    id: 'apulia',
    tag: 'APU',
    name: 'Apulia',
    color: '#22c55e',
    flagId: 'apulia',
    ideology: 'Center',
    gdpBillions: 85,
    capitalName: 'Bari',
    capitalLat: 41.12,
    capitalLon: 16.87,
    cities: [
      { name: 'Taranto', lat: 40.47, lon: 17.24 },
      { name: 'Foggia', lat: 41.46, lon: 15.55 },
      { name: 'Lecce', lat: 40.35, lon: 18.17 },
      { name: 'Brindisi', lat: 40.63, lon: 17.94 },
      { name: 'Barletta', lat: 41.32, lon: 16.28 },
      { name: 'Altamura', lat: 40.82, lon: 16.55 },
    ],
    states: [
      {
        id: 'st_foggia',
        name: 'Capitanata & Gargano',
        population: 600000,
        gdpShare: 0.16,
        landmass: 'mainland',
        provinces: [
          { id: 'pr_foggia', name: 'Foggia', lat: 41.46, lon: 15.55, terrain: 'Plains' },
          { id: 'pr_vieste', name: 'Gargano', lat: 41.88, lon: 16.05, terrain: 'Mountains' },
          { id: 'pr_cerignola', name: 'Tavoliere', lat: 41.26, lon: 15.90, terrain: 'Plains' },
        ],
      },
      {
        id: 'st_bari',
        name: 'Terra di Bari',
        population: 1620000,
        gdpShare: 0.42,
        landmass: 'mainland',
        provinces: [
          { id: 'pr_bari', name: 'Bari', lat: 41.12, lon: 16.87, terrain: 'City' },
          { id: 'pr_barletta', name: 'Barletta', lat: 41.32, lon: 16.28, terrain: 'Beach' },
          { id: 'pr_altamura', name: 'Murgia', lat: 40.82, lon: 16.55, terrain: 'Forest' },
        ],
      },
      {
        id: 'st_taranto',
        name: 'Taranto & Brindisi',
        population: 940000,
        gdpShare: 0.22,
        landmass: 'mainland',
        provinces: [
          { id: 'pr_taranto', name: 'Taranto', lat: 40.47, lon: 17.24, terrain: 'City' },
          { id: 'pr_brindisi', name: 'Brindisi', lat: 40.63, lon: 17.94, terrain: 'Beach' },
          { id: 'pr_martina', name: 'Valle d\'Itria', lat: 40.70, lon: 17.34, terrain: 'Forest' },
        ],
      },
      {
        id: 'st_lecce',
        name: 'Salento',
        population: 780000,
        gdpShare: 0.20,
        landmass: 'mainland',
        provinces: [
          { id: 'pr_lecce', name: 'Lecce', lat: 40.35, lon: 18.17, terrain: 'Plains' },
          { id: 'pr_otranto', name: 'Otranto', lat: 40.14, lon: 18.49, terrain: 'Beach' },
          { id: 'pr_gallipoli', name: 'Gallipoli', lat: 40.05, lon: 18.00, terrain: 'Beach' },
        ],
      },
    ],
  },
  {
    id: 'basilicata',
    tag: 'BAS',
    name: 'Basilicata',
    color: '#65a30d',
    flagId: 'basilicata',
    ideology: 'Left',
    gdpBillions: 14,
    capitalName: 'Potenza',
    capitalLat: 40.64,
    capitalLon: 15.80,
    cities: [
      { name: 'Matera', lat: 40.67, lon: 16.60 },
      { name: 'Melfi', lat: 40.99, lon: 15.65 },
    ],
    states: [
      {
        id: 'st_potenza',
        name: 'Potenza & Vulture',
        population: 220000,
        gdpShare: 0.42,
        landmass: 'mainland',
        provinces: [
          { id: 'pr_potenza', name: 'Potenza', lat: 40.64, lon: 15.80, terrain: 'Mountains' },
          { id: 'pr_melfi', name: 'Melfi', lat: 40.99, lon: 15.65, terrain: 'Forest' },
          { id: 'pr_lagonegro', name: 'Lagonegro', lat: 40.12, lon: 15.76, terrain: 'Mountains' },
        ],
      },
      {
        id: 'st_matera',
        name: 'Matera & Bradano',
        population: 195000,
        gdpShare: 0.36,
        landmass: 'mainland',
        provinces: [
          { id: 'pr_matera', name: 'Matera', lat: 40.67, lon: 16.60, terrain: 'City' },
          { id: 'pr_ferrandina', name: 'Basento', lat: 40.49, lon: 16.45, terrain: 'Plains' },
          { id: 'pr_pisticci', name: 'Metaponto', lat: 40.38, lon: 16.65, terrain: 'Beach' },
        ],
      },
      {
        id: 'st_pollino_lucano',
        name: 'Agri & Ionian Basilicata',
        population: 125000,
        gdpShare: 0.22,
        landmass: 'mainland',
        provinces: [
          { id: 'pr_senise', name: 'Sinni Valley', lat: 40.14, lon: 16.29, terrain: 'Mountains' },
          { id: 'pr_policoro', name: 'Policoro', lat: 40.21, lon: 16.67, terrain: 'Beach' },
          { id: 'pr_stigliano', name: 'Dolomiti Lucane', lat: 40.45, lon: 16.15, terrain: 'Mountains' },
        ],
      },
    ],
  },
  {
    id: 'calabria',
    tag: 'CAL',
    name: 'Calabria',
    color: '#14b8a6',
    flagId: 'calabria',
    ideology: 'Far-Right',
    gdpBillions: 36,
    capitalName: 'Catanzaro',
    capitalLat: 38.91,
    capitalLon: 16.59,
    cities: [
      { name: 'Reggio Calabria', lat: 38.11, lon: 15.65 },
      { name: 'Cosenza', lat: 39.30, lon: 16.25 },
      { name: 'Crotone', lat: 39.08, lon: 17.13 },
      { name: 'Vibo Valentia', lat: 38.68, lon: 16.10 },
    ],
    states: [
      {
        id: 'st_cosenza',
        name: 'Cosenza & Sila',
        population: 675000,
        gdpShare: 0.36,
        landmass: 'mainland',
        provinces: [
          { id: 'pr_cosenza', name: 'Cosenza', lat: 39.30, lon: 16.25, terrain: 'Mountains' },
          { id: 'pr_paola', name: 'Paola Coast', lat: 39.36, lon: 16.03, terrain: 'Beach' },
          { id: 'pr_corigliano', name: 'Sibari', lat: 39.62, lon: 16.51, terrain: 'Plains' },
        ],
      },
      {
        id: 'st_catanzaro',
        name: 'Catanzaro & Crotone',
        population: 625000,
        gdpShare: 0.34,
        landmass: 'mainland',
        provinces: [
          { id: 'pr_catanzaro', name: 'Catanzaro', lat: 38.91, lon: 16.59, terrain: 'City' },
          { id: 'pr_crotone', name: 'Crotone', lat: 39.08, lon: 17.13, terrain: 'Beach' },
          { id: 'pr_lamezia', name: 'Lamezia', lat: 38.97, lon: 16.31, terrain: 'Plains' },
        ],
      },
      {
        id: 'st_reggio_calabria',
        name: 'Aspromonte & Reggio',
        population: 520000,
        gdpShare: 0.30,
        landmass: 'mainland',
        provinces: [
          { id: 'pr_reggio_cal', name: 'Reggio Calabria', lat: 38.11, lon: 15.65, terrain: 'City' },
          { id: 'pr_locri', name: 'Locride', lat: 38.24, lon: 16.26, terrain: 'Beach' },
          { id: 'pr_vibo', name: 'Vibo Valentia', lat: 38.68, lon: 16.10, terrain: 'Forest' },
        ],
      },
    ],
  },
  {
    id: 'sicily',
    tag: 'SIC',
    name: 'Sicily',
    color: '#f59e0b',
    flagId: 'sicily',
    ideology: 'Right',
    gdpBillions: 98,
    capitalName: 'Palermo',
    capitalLat: 38.12,
    capitalLon: 13.36,
    cities: [
      { name: 'Catania', lat: 37.50, lon: 15.09 },
      { name: 'Messina', lat: 38.19, lon: 15.55 },
      { name: 'Syracuse', lat: 37.07, lon: 15.29 },
      { name: 'Agrigento', lat: 37.31, lon: 13.58 },
      { name: 'Trapani', lat: 38.02, lon: 12.53 },
      { name: 'Ragusa', lat: 36.93, lon: 14.72 },
      { name: 'Enna', lat: 37.57, lon: 14.28 },
    ],
    states: [
      {
        id: 'st_palermo',
        name: 'Palermo & Trapani',
        population: 1610000,
        gdpShare: 0.34,
        landmass: 'sicily',
        provinces: [
          { id: 'pr_palermo', name: 'Palermo', lat: 38.12, lon: 13.36, terrain: 'City' },
          { id: 'pr_trapani', name: 'Trapani', lat: 38.02, lon: 12.53, terrain: 'Beach' },
          { id: 'pr_cefalu', name: 'Madonie', lat: 37.92, lon: 14.02, terrain: 'Mountains' },
        ],
      },
      {
        id: 'st_messina',
        name: 'Messina & Nebrodi',
        population: 600000,
        gdpShare: 0.14,
        landmass: 'sicily',
        provinces: [
          { id: 'pr_messina', name: 'Messina', lat: 38.19, lon: 15.55, terrain: 'City' },
          { id: 'pr_milazzo', name: 'Milazzo', lat: 38.17, lon: 15.10, terrain: 'Beach' },
          { id: 'pr_nebrodi', name: 'Nebrodi', lat: 37.96, lon: 14.62, terrain: 'Mountains' },
        ],
      },
      {
        id: 'st_catania',
        name: 'Catania & Etna',
        population: 1320000,
        gdpShare: 0.28,
        landmass: 'sicily',
        provinces: [
          { id: 'pr_catania', name: 'Catania', lat: 37.50, lon: 15.09, terrain: 'City' },
          { id: 'pr_siracusa', name: 'Siracusa', lat: 37.07, lon: 15.29, terrain: 'Beach' },
          { id: 'pr_enna', name: 'Enna', lat: 37.57, lon: 14.28, terrain: 'Mountains' },
        ],
      },
      {
        id: 'st_agrigento',
        name: 'Agrigento & Val di Noto',
        population: 1270000,
        gdpShare: 0.24,
        landmass: 'sicily',
        provinces: [
          { id: 'pr_agrigento', name: 'Agrigento', lat: 37.31, lon: 13.58, terrain: 'Plains' },
          { id: 'pr_caltanissetta', name: 'Gela', lat: 37.18, lon: 14.12, terrain: 'Plains' },
          { id: 'pr_ragusa', name: 'Ragusa', lat: 36.93, lon: 14.72, terrain: 'Forest' },
        ],
      },
    ],
  },
  {
    id: 'sardinia',
    tag: 'SAR',
    name: 'Sardinia',
    color: '#e11d48',
    flagId: 'sardinia',
    ideology: 'Far-Left',
    gdpBillions: 38,
    capitalName: 'Cagliari',
    capitalLat: 39.22,
    capitalLon: 9.12,
    cities: [
      { name: 'Sassari', lat: 40.73, lon: 8.56 },
      { name: 'Olbia', lat: 40.92, lon: 9.50 },
      { name: 'Nuoro', lat: 40.32, lon: 9.33 },
      { name: 'Oristano', lat: 39.91, lon: 8.59 },
      { name: 'Alghero', lat: 40.56, lon: 8.33 },
    ],
    states: [
      {
        id: 'st_cagliari',
        name: 'Cagliari & Campidano',
        population: 740000,
        gdpShare: 0.46,
        landmass: 'sardinia',
        provinces: [
          { id: 'pr_cagliari', name: 'Cagliari', lat: 39.22, lon: 9.12, terrain: 'City' },
          { id: 'pr_iglesias', name: 'Sulcis', lat: 39.25, lon: 8.55, terrain: 'Forest' },
          { id: 'pr_muravera', name: 'Sarrabus', lat: 39.42, lon: 9.52, terrain: 'Beach' },
        ],
      },
      {
        id: 'st_sassari',
        name: 'Sassari & Gallura',
        population: 480000,
        gdpShare: 0.30,
        landmass: 'sardinia',
        provinces: [
          { id: 'pr_sassari', name: 'Sassari', lat: 40.73, lon: 8.56, terrain: 'City' },
          { id: 'pr_olbia', name: 'Olbia', lat: 40.92, lon: 9.50, terrain: 'Beach' },
          { id: 'pr_alghero', name: 'Alghero', lat: 40.56, lon: 8.33, terrain: 'Beach' },
        ],
      },
      {
        id: 'st_nuoro',
        name: 'Nuoro & Oristano',
        population: 360000,
        gdpShare: 0.24,
        landmass: 'sardinia',
        provinces: [
          { id: 'pr_nuoro', name: 'Nuoro', lat: 40.32, lon: 9.33, terrain: 'Mountains' },
          { id: 'pr_oristano', name: 'Oristano', lat: 39.91, lon: 8.59, terrain: 'Plains' },
          { id: 'pr_lanusei', name: 'Ogliastra', lat: 39.88, lon: 9.55, terrain: 'Mountains' },
        ],
      },
    ],
  },
];

// Geometry helpers for spike-free Voronoi clipping against concave landmass polygons
function signedArea2(poly: Point[]): number {
  let area = 0;
  for (let i = 0; i < poly.length; i++) {
    const a = poly[i];
    const b = poly[(i + 1) % poly.length];
    area += a.x * b.y - b.x * a.y;
  }
  return area;
}

function ensureCWScreen(poly: Point[]): Point[] {
  return signedArea2(poly) < 0 ? [...poly].reverse() : poly.map((p) => ({ ...p }));
}

function canonicalIntersect(
  a: Point,
  b: Point,
  da: number,
  db: number
): Point {
  const denom = da - db;
  if (Math.abs(denom) < 1e-9) return { x: a.x, y: a.y };
  // Canonicalize endpoint order so (a,b) and (b,a) yield bitwise-identical intersections
  const swap = a.x > b.x || (a.x === b.x && a.y > b.y);
  const p = swap ? b : a;
  const q = swap ? a : b;
  const dp = swap ? db : da;
  const dq = swap ? da : db;
  const t = dp / (dp - dq);
  return {
    x: p.x + t * (q.x - p.x),
    y: p.y + t * (q.y - p.y),
  };
}

function clipPolygonHalfPlane(poly: Point[], p1: Point, p2: Point): Point[] {
  // Keep points closer to p1 than p2 (i.e. (X - M) . (p1 - p2) >= 0 where M = (p1+p2)/2)
  const mx = (p1.x + p2.x) * 0.5;
  const my = (p1.y + p2.y) * 0.5;
  const nx = p1.x - p2.x;
  const ny = p1.y - p2.y;

  const evalFn = (pt: Point) => (pt.x - mx) * nx + (pt.y - my) * ny;
  const isInside = (d: number) => d >= -1e-6;

  const out: Point[] = [];
  if (poly.length === 0) return out;
  for (let i = 0; i < poly.length; i++) {
    const curr = poly[i];
    const prev = poly[(i + poly.length - 1) % poly.length];
    const dCurr = evalFn(curr);
    const dPrev = evalFn(prev);
    const currIn = isInside(dCurr);
    const prevIn = isInside(dPrev);
    if (currIn) {
      if (!prevIn) out.push(canonicalIntersect(prev, curr, dPrev, dCurr));
      out.push(curr);
    } else if (prevIn) {
      out.push(canonicalIntersect(prev, curr, dPrev, dCurr));
    }
  }
  return out;
}

function clipPolyByDirectedLine(poly: Point[], la: Point, lb: Point): Point[] {
  // In screen space (+y down, CW loop), interior is (lb - la) x (pt - la) >= 0
  const dx = lb.x - la.x;
  const dy = lb.y - la.y;
  const evalFn = (pt: Point) => dx * (pt.y - la.y) - dy * (pt.x - la.x);

  const out: Point[] = [];
  if (poly.length === 0) return out;
  for (let i = 0; i < poly.length; i++) {
    const curr = poly[i];
    const prev = poly[(i + poly.length - 1) % poly.length];
    const dCurr = evalFn(curr);
    const dPrev = evalFn(prev);
    const currIn = dCurr >= -1e-6;
    const prevIn = dPrev >= -1e-6;
    if (currIn) {
      if (!prevIn) out.push(canonicalIntersect(prev, curr, dPrev, dCurr));
      out.push(curr);
    } else if (prevIn) {
      out.push(canonicalIntersect(prev, curr, dPrev, dCurr));
    }
  }
  return out;
}

function pointInTriScreen(p: Point, a: Point, b: Point, c: Point): boolean {
  const c1 = (b.x - a.x) * (p.y - a.y) - (b.y - a.y) * (p.x - a.x);
  const c2 = (c.x - b.x) * (p.y - b.y) - (c.y - b.y) * (p.x - b.x);
  const c3 = (a.x - c.x) * (p.y - c.y) - (a.y - c.y) * (p.x - c.x);
  return c1 >= -1e-6 && c2 >= -1e-6 && c3 >= -1e-6;
}

interface LandmassTri {
  pts: [Point, Point, Point];
  minX: number;
  maxX: number;
  minY: number;
  maxY: number;
}

function earClipTriangulate(rawPoly: Point[]): LandmassTri[] {
  const pts = ensureCWScreen(rawPoly);
  const remaining = pts.map((_, i) => i);
  const tris: LandmassTri[] = [];
  let guard = 0;

  while (remaining.length > 3 && guard < 1000) {
    guard++;
    let clipped = false;
    for (let k = 0; k < remaining.length; k++) {
      const iPrev = remaining[(k - 1 + remaining.length) % remaining.length];
      const iCurr = remaining[k];
      const iNext = remaining[(k + 1) % remaining.length];
      const a = pts[iPrev];
      const b = pts[iCurr];
      const c = pts[iNext];

      const cross = (b.x - a.x) * (c.y - b.y) - (b.y - a.y) * (c.x - b.x);
      if (cross <= 1e-5) continue;

      let containsOther = false;
      for (let m = 0; m < remaining.length; m++) {
        const idx = remaining[m];
        if (idx === iPrev || idx === iCurr || idx === iNext) continue;
        if (pointInTriScreen(pts[idx], a, b, c)) {
          containsOther = true;
          break;
        }
      }
      if (containsOther) continue;

      tris.push({
        pts: [a, b, c],
        minX: Math.min(a.x, b.x, c.x),
        maxX: Math.max(a.x, b.x, c.x),
        minY: Math.min(a.y, b.y, c.y),
        maxY: Math.max(a.y, b.y, c.y),
      });
      remaining.splice(k, 1);
      clipped = true;
      break;
    }
    if (!clipped) break;
  }

  if (remaining.length === 3) {
    const a = pts[remaining[0]];
    const b = pts[remaining[1]];
    const c = pts[remaining[2]];
    if (Math.abs((b.x - a.x) * (c.y - b.y) - (b.y - a.y) * (c.x - b.x)) > 1e-5) {
      tris.push({
        pts: [a, b, c],
        minX: Math.min(a.x, b.x, c.x),
        maxX: Math.max(a.x, b.x, c.x),
        minY: Math.min(a.y, b.y, c.y),
        maxY: Math.max(a.y, b.y, c.y),
      });
    }
  }
  return tris;
}

function dedupeConsecutive(poly: Point[], eps = 1e-3): Point[] {
  const out: Point[] = [];
  for (const pt of poly) {
    if (out.length === 0) {
      out.push(pt);
    } else {
      const prev = out[out.length - 1];
      if (Math.hypot(pt.x - prev.x, pt.y - prev.y) > eps) {
        out.push(pt);
      }
    }
  }
  if (out.length > 1 && Math.hypot(out[0].x - out[out.length - 1].x, out[0].y - out[out.length - 1].y) <= eps) {
    out.pop();
  }
  return out;
}

function removeCollinear(poly: Point[]): Point[] {
  if (poly.length <= 3) return poly;
  const out: Point[] = [];
  for (let i = 0; i < poly.length; i++) {
    const prev = poly[(i - 1 + poly.length) % poly.length];
    const curr = poly[i];
    const next = poly[(i + 1) % poly.length];
    const dx1 = curr.x - prev.x;
    const dy1 = curr.y - prev.y;
    const dx2 = next.x - curr.x;
    const dy2 = next.y - curr.y;
    const len1 = Math.hypot(dx1, dy1);
    const len2 = Math.hypot(dx2, dy2);
    if (len1 < 1e-4 || len2 < 1e-4) continue;
    const sinTheta = Math.abs(dx1 * dy2 - dy1 * dx2) / (len1 * len2);
    const dot = dx1 * dx2 + dy1 * dy2;
    if (sinTheta < 1e-3 && dot > 0) continue;
    out.push(curr);
  }
  return out.length >= 3 ? out : poly;
}

function intersectConvexWithTriangles(
  convexCell: Point[],
  tris: LandmassTri[],
  seedPt: Point
): Point[] {
  const cell = ensureCWScreen(dedupeConsecutive(convexCell));
  if (cell.length < 3) return [];

  let cMinX = Infinity;
  let cMaxX = -Infinity;
  let cMinY = Infinity;
  let cMaxY = -Infinity;
  for (const v of cell) {
    if (v.x < cMinX) cMinX = v.x;
    if (v.x > cMaxX) cMaxX = v.x;
    if (v.y < cMinY) cMinY = v.y;
    if (v.y > cMaxY) cMaxY = v.y;
  }

  interface DirEdge {
    a: Point;
    b: Point;
    removed: boolean;
  }
  const pool: DirEdge[] = [];

  for (const tri of tris) {
    if (tri.maxX < cMinX - 0.1 || tri.minX > cMaxX + 0.1 || tri.maxY < cMinY - 0.1 || tri.minY > cMaxY + 0.1) {
      continue;
    }
    let piece: Point[] = [...tri.pts];
    for (let i = 0; i < cell.length; i++) {
      piece = clipPolyByDirectedLine(piece, cell[i], cell[(i + 1) % cell.length]);
      if (piece.length < 3) break;
    }
    piece = dedupeConsecutive(piece, 1e-3);
    if (piece.length < 3) continue;
    const area2 = signedArea2(piece);
    if (Math.abs(area2) < 0.05) continue;
    if (area2 < 0) piece.reverse();

    for (let i = 0; i < piece.length; i++) {
      const a = piece[i];
      const b = piece[(i + 1) % piece.length];
      if (Math.hypot(b.x - a.x, b.y - a.y) > 1e-3) {
        pool.push({ a, b, removed: false });
      }
    }
  }

  if (pool.length < 3) return [];

  // Cancel internal shared triangle diagonals (opposite directed edges)
  const tol = 0.06;
  for (let i = 0; i < pool.length; i++) {
    if (pool[i].removed) continue;
    const e1 = pool[i];
    for (let j = i + 1; j < pool.length; j++) {
      if (pool[j].removed) continue;
      const e2 = pool[j];
      if (
        Math.hypot(e1.a.x - e2.b.x, e1.a.y - e2.b.y) <= tol &&
        Math.hypot(e1.b.x - e2.a.x, e1.b.y - e2.a.y) <= tol
      ) {
        e1.removed = true;
        e2.removed = true;
        break;
      }
    }
  }

  const remaining = pool.filter((e) => !e.removed);
  if (remaining.length < 3) return [];

  // Trace closed boundary loop(s)
  const used = new Array<boolean>(remaining.length).fill(false);
  const loops: Point[][] = [];

  for (let startIdx = 0; startIdx < remaining.length; startIdx++) {
    if (used[startIdx]) continue;
    const loop: Point[] = [];
    let curIdx = startIdx;
    let steps = 0;
    while (curIdx !== -1 && !used[curIdx] && steps <= remaining.length) {
      used[curIdx] = true;
      const edge = remaining[curIdx];
      loop.push(edge.a);
      steps++;

      if (Math.hypot(edge.b.x - remaining[startIdx].a.x, edge.b.y - remaining[startIdx].a.y) <= tol && loop.length >= 3) {
        break;
      }

      let bestNext = -1;
      let bestDist = tol;
      for (let k = 0; k < remaining.length; k++) {
        if (used[k]) continue;
        const d = Math.hypot(edge.b.x - remaining[k].a.x, edge.b.y - remaining[k].a.y);
        if (d <= bestDist) {
          bestDist = d;
          bestNext = k;
        }
      }
      curIdx = bestNext;
    }

    const clean = removeCollinear(dedupeConsecutive(loop, 1e-2));
    if (clean.length >= 3 && Math.abs(signedArea2(clean)) > 0.25) {
      loops.push(clean);
    }
  }

  if (loops.length === 0) return [];
  if (loops.length === 1) return loops[0];

  // If convex Voronoi cell spanned a bay, keep only the lobe containing seedPt (or closest/largest)
  const containing = loops.find((l) => pointInPolygonXY(seedPt, l));
  if (containing) return containing;

  let bestLoop = loops[0];
  let bestScore = -Infinity;
  for (const l of loops) {
    const c = polygonCentroid(l);
    const area = Math.abs(signedArea2(l));
    const dist = Math.hypot(c.x - seedPt.x, c.y - seedPt.y);
    const score = area - dist * 15;
    if (score > bestScore) {
      bestScore = score;
      bestLoop = l;
    }
  }
  return bestLoop;
}

function polygonCentroid(poly: Point[]): Point {
  if (poly.length === 0) return { x: 0, y: 0 };
  let sx = 0;
  let sy = 0;
  let area = 0;
  for (let i = 0; i < poly.length; i++) {
    const a = poly[i];
    const b = poly[(i + 1) % poly.length];
    const cross = a.x * b.y - b.x * a.y;
    area += cross;
    sx += (a.x + b.x) * cross;
    sy += (a.y + b.y) * cross;
  }
  area *= 0.5;
  if (Math.abs(area) < 1e-3) {
    const ax = poly.reduce((acc, p) => acc + p.x, 0) / poly.length;
    const ay = poly.reduce((acc, p) => acc + p.y, 0) / poly.length;
    return { x: ax, y: ay };
  }
  return { x: sx / (6 * area), y: sy / (6 * area) };
}

function distPointToSegSq(p: Point, a: Point, b: Point): number {
  const dx = b.x - a.x;
  const dy = b.y - a.y;
  const len2 = dx * dx + dy * dy;
  if (len2 < 1e-6) return (p.x - a.x) ** 2 + (p.y - a.y) ** 2;
  let t = ((p.x - a.x) * dx + (p.y - a.y) * dy) / len2;
  t = Math.max(0, Math.min(1, t));
  const px = a.x + t * dx;
  const py = a.y + t * dy;
  return (p.x - px) ** 2 + (p.y - py) ** 2;
}

function edgesShareSegment(polyA: Point[], polyB: Point[]): boolean {
  const epsSq = 2.4 * 2.4;
  let contactsOnA = 0;
  for (const a of polyA) {
    for (let j = 0; j < polyB.length; j++) {
      if (distPointToSegSq(a, polyB[j], polyB[(j + 1) % polyB.length]) <= epsSq) {
        contactsOnA++;
        break;
      }
    }
    if (contactsOnA >= 2) return true;
  }
  let contactsOnB = 0;
  for (const b of polyB) {
    for (let i = 0; i < polyA.length; i++) {
      if (distPointToSegSq(b, polyA[i], polyA[(i + 1) % polyA.length]) <= epsSq) {
        contactsOnB++;
        break;
      }
    }
    if (contactsOnB >= 2) return true;
  }
  // Check if at least one vertex of A touches B and one vertex of B touches A (T-junction overlap)
  return contactsOnA >= 1 && contactsOnB >= 1;
}

export function getProvincePolygonArea(poly: Point[]): number {
  return Math.abs(signedArea2(poly)) * 0.5;
}

function snapNearVertices(poly: Point[], refVerts: Point[], tol = 0.95): Point[] {
  return poly.map((v) => {
    let best = v;
    let bestD = tol;
    for (const rv of refVerts) {
      const d = Math.hypot(v.x - rv.x, v.y - rv.y);
      if (d <= bestD) {
        bestD = d;
        best = rv;
      }
    }
    return best;
  });
}

function subdividePolygonByOpponentVertices(poly: Point[], opponent: Point[]): Point[] {
  const pts = ensureCWScreen(dedupeConsecutive(poly, 1e-2));
  if (pts.length < 3) return pts;
  const out: Point[] = [];
  const thrSq = 0.95 * 0.95;

  for (let i = 0; i < pts.length; i++) {
    const a = pts[i];
    const b = pts[(i + 1) % pts.length];
    out.push(a);

    const dx = b.x - a.x;
    const dy = b.y - a.y;
    const len2 = dx * dx + dy * dy;
    if (len2 < 1e-4) continue;

    const splits: { t: number; pt: Point }[] = [];
    for (const v of opponent) {
      if (Math.hypot(v.x - a.x, v.y - a.y) <= 0.95 || Math.hypot(v.x - b.x, v.y - b.y) <= 0.95) {
        continue;
      }
      const t = ((v.x - a.x) * dx + (v.y - a.y) * dy) / len2;
      if (t <= 1e-4 || t >= 1 - 1e-4) continue;
      const px = a.x + t * dx;
      const py = a.y + t * dy;
      if ((v.x - px) ** 2 + (v.y - py) ** 2 <= thrSq) {
        splits.push({ t, pt: { x: v.x, y: v.y } });
      }
    }
    splits.sort((u, v) => u.t - v.t);
    for (const s of splits) {
      out.push(s.pt);
    }
  }
  return dedupeConsecutive(out, 0.25);
}

export function unionAdjacentPolygons(polyA: Point[], polyB: Point[]): Point[] | null {
  const cleanA = ensureCWScreen(dedupeConsecutive(polyA, 0.25));
  const cleanB = snapNearVertices(ensureCWScreen(dedupeConsecutive(polyB, 0.25)), cleanA, 1.1);
  const subA = subdividePolygonByOpponentVertices(cleanA, cleanB);
  const subB = subdividePolygonByOpponentVertices(cleanB, subA);
  if (subA.length < 3 || subB.length < 3) return null;

  interface DirEdge {
    a: Point;
    b: Point;
    removed: boolean;
  }
  const pool: DirEdge[] = [];
  for (let i = 0; i < subA.length; i++) {
    pool.push({ a: subA[i], b: subA[(i + 1) % subA.length], removed: false });
  }
  const bStart = pool.length;
  for (let i = 0; i < subB.length; i++) {
    pool.push({ a: subB[i], b: subB[(i + 1) % subB.length], removed: false });
  }

  const tol = 1.35;
  let canceled = 0;
  for (let i = 0; i < bStart; i++) {
    const e1 = pool[i];
    if (e1.removed) continue;
    for (let j = bStart; j < pool.length; j++) {
      const e2 = pool[j];
      if (e2.removed) continue;
      if (
        Math.hypot(e1.a.x - e2.b.x, e1.a.y - e2.b.y) <= tol &&
        Math.hypot(e1.b.x - e2.a.x, e1.b.y - e2.a.y) <= tol
      ) {
        e1.removed = true;
        e2.removed = true;
        canceled++;
        break;
      }
    }
  }

  if (canceled === 0) return null;

  const remaining = pool.filter((e) => !e.removed);
  if (remaining.length < 3) return null;

  const used = new Array<boolean>(remaining.length).fill(false);
  const loops: Point[][] = [];

  for (let startIdx = 0; startIdx < remaining.length; startIdx++) {
    if (used[startIdx]) continue;
    const loop: Point[] = [];
    let curIdx = startIdx;
    let steps = 0;
    let closed = false;

    while (curIdx !== -1 && !used[curIdx] && steps <= remaining.length) {
      used[curIdx] = true;
      const edge = remaining[curIdx];
      loop.push(edge.a);
      steps++;

      if (
        loop.length >= 3 &&
        Math.hypot(edge.b.x - remaining[startIdx].a.x, edge.b.y - remaining[startIdx].a.y) <= tol
      ) {
        closed = true;
        break;
      }

      let bestNext = -1;
      let bestDist = tol;
      for (let k = 0; k < remaining.length; k++) {
        if (used[k]) continue;
        const d = Math.hypot(edge.b.x - remaining[k].a.x, edge.b.y - remaining[k].a.y);
        if (d <= bestDist) {
          bestDist = d;
          bestNext = k;
        }
      }
      curIdx = bestNext;
    }

    if (closed) {
      const clean = removeCollinear(dedupeConsecutive(loop, 0.05));
      if (clean.length >= 3 && getProvincePolygonArea(clean) > 0.5) {
        loops.push(ensureCWScreen(clean));
      }
    }
  }

  if (loops.length === 0) return null;
  loops.sort((x, y) => getProvincePolygonArea(y) - getProvincePolygonArea(x));
  return loops[0];
}

function createMulberry32(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function symmetricEdgeNoise(a: Point, b: Point, seed: number): number {
  const ax = Math.round(a.x * 10);
  const ay = Math.round(a.y * 10);
  const bx = Math.round(b.x * 10);
  const by = Math.round(b.y * 10);
  const firstA = ax < bx || (ax === bx && ay <= by);
  const x1 = firstA ? ax : bx;
  const y1 = firstA ? ay : by;
  const x2 = firstA ? bx : ax;
  const y2 = firstA ? by : ay;
  let h = (seed ^ (x1 * 374761393) ^ (y1 * 668265263) ^ (x2 * 2147483647) ^ (y2 * 1274126177)) >>> 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177) >>> 0;
  h = (h ^ (h >>> 16)) >>> 0;
  // Return -1..+1 with consistent sign relative to canonical (p1 -> p2)
  const raw = (h / 4294967295) * 2 - 1;
  return firstA ? raw : -raw;
}

function perturbInteriorEdges(poly: Point[], massPoly: Point[], seed: number): Point[] {
  if (poly.length < 3) return poly;
  const out: Point[] = [];
  for (let i = 0; i < poly.length; i++) {
    const a = poly[i];
    const b = poly[(i + 1) % poly.length];
    out.push(a);

    const dx = b.x - a.x;
    const dy = b.y - a.y;
    const len = Math.hypot(dx, dy);
    if (len < 9) continue;

    const mid: Point = { x: (a.x + b.x) * 0.5, y: (a.y + b.y) * 0.5 };
    // Only curve internal edges away from landmass outer coastline so outer coast silhouette stays crisp
    if (pointNearBoundary(mid, massPoly, 2.2)) continue;

    const nx = -dy / len;
    const ny = dx / len;
    const amp = Math.min(2.2, len * 0.1);
    const n1 = symmetricEdgeNoise(a, b, seed);
    out.push({
      x: Math.round((mid.x + nx * amp * n1) * 100) / 100,
      y: Math.round((mid.y + ny * amp * n1) * 100) / 100,
    });
  }
  return out;
}

export interface BuiltItalyMap {
  states: Record<string, State>;
  provinces: Record<string, Province>;
  seaZones: Record<string, SeaZone>;
  highestRegionGdp: number;
  allStateIds: string[];
}

function buildSeaZones(): Record<string, SeaZone> {
  // Geographic sea zones contoured around the Italian peninsula, Sicily, and Sardinia
  const makeZone = (
    id: string,
    name: string,
    coords: [number, number][],
    neighbors: string[]
  ): SeaZone => {
    const polygon = coords.map(([lat, lon]) => latLonToXY(lat, lon));
    const centroid = polygonCentroid(polygon);
    return { id, name, polygon, centroid, neighbors, coastalProvinceIds: [] };
  };

  const zones: SeaZone[] = [
    makeZone(
      'sea_ligurian',
      'Ligurian Sea',
      [
        [43.75, 7.35],
        [44.52, 8.95],
        [44.15, 10.15],
        [43.15, 10.65],
        [42.85, 9.45],
        [43.25, 7.65],
      ],
      ['sea_north_tyrrhenian', 'sea_sardinian']
    ),
    makeZone(
      'sea_sardinian',
      'Sardinian Sea',
      [
        [43.25, 7.65],
        [42.85, 9.45],
        [41.25, 9.40],
        [39.00, 9.65],
        [38.20, 8.60],
        [38.55, 6.95],
        [41.40, 6.95],
      ],
      ['sea_ligurian', 'sea_north_tyrrhenian', 'sea_south_tyrrhenian', 'sea_sicily_strait']
    ),
    makeZone(
      'sea_north_tyrrhenian',
      'North Tyrrhenian Sea',
      [
        [43.15, 10.65],
        [42.30, 11.45],
        [41.40, 12.90],
        [40.65, 11.80],
        [41.25, 9.40],
        [42.85, 9.45],
      ],
      ['sea_ligurian', 'sea_sardinian', 'sea_south_tyrrhenian']
    ),
    makeZone(
      'sea_south_tyrrhenian',
      'South Tyrrhenian Sea',
      [
        [41.40, 12.90],
        [40.85, 14.35],
        [39.75, 15.85],
        [38.15, 15.70],
        [38.05, 12.35],
        [39.00, 9.65],
        [41.25, 9.40],
        [40.65, 11.80],
      ],
      ['sea_north_tyrrhenian', 'sea_sardinian', 'sea_sicily_strait', 'sea_ionian']
    ),
    makeZone(
      'sea_sicily_strait',
      'Strait of Sicily',
      [
        [38.20, 8.60],
        [39.00, 9.65],
        [38.05, 12.35],
        [37.20, 13.75],
        [36.55, 15.25],
        [36.15, 13.40],
        [36.75, 9.80],
      ],
      ['sea_sardinian', 'sea_south_tyrrhenian', 'sea_ionian']
    ),
    makeZone(
      'sea_ionian',
      'Ionian Sea',
      [
        [38.15, 15.70],
        [39.65, 16.65],
        [39.85, 18.45],
        [38.40, 19.10],
        [36.25, 17.50],
        [36.55, 15.25],
      ],
      ['sea_south_tyrrhenian', 'sea_sicily_strait', 'sea_taranto', 'sea_south_adriatic']
    ),
    makeZone(
      'sea_taranto',
      'Gulf of Taranto',
      [
        [40.55, 16.60],
        [40.52, 17.65],
        [39.85, 18.45],
        [39.65, 16.65],
        [39.05, 17.25],
      ],
      ['sea_ionian', 'sea_south_adriatic']
    ),
    makeZone(
      'sea_south_adriatic',
      'South Adriatic Sea',
      [
        [42.20, 14.70],
        [42.85, 16.35],
        [41.20, 18.85],
        [39.85, 18.45],
        [40.70, 17.75],
        [41.70, 16.20],
      ],
      ['sea_ionian', 'sea_taranto', 'sea_mid_adriatic']
    ),
    makeZone(
      'sea_mid_adriatic',
      'Central Adriatic Sea',
      [
        [44.10, 12.45],
        [44.55, 14.05],
        [42.85, 16.35],
        [42.20, 14.70],
        [43.60, 13.55],
      ],
      ['sea_south_adriatic', 'sea_north_adriatic']
    ),
    makeZone(
      'sea_north_adriatic',
      'North Adriatic Sea',
      [
        [45.80, 12.30],
        [45.75, 13.95],
        [44.55, 14.05],
        [44.10, 12.45],
        [45.05, 12.45],
      ],
      ['sea_mid_adriatic']
    ),
  ];

  const record: Record<string, SeaZone> = {};
  for (const z of zones) record[z.id] = z;
  return record;
}

function pointNearBoundary(pt: Point, poly: Point[], threshold = 16): boolean {
  for (let i = 0; i < poly.length; i++) {
    const a = poly[i];
    const b = poly[(i + 1) % poly.length];
    const dx = b.x - a.x;
    const dy = b.y - a.y;
    const len2 = dx * dx + dy * dy;
    if (len2 === 0) continue;
    let t = ((pt.x - a.x) * dx + (pt.y - a.y) * dy) / len2;
    t = Math.max(0, Math.min(1, t));
    const px = a.x + t * dx;
    const py = a.y + t * dy;
    const dist = Math.hypot(pt.x - px, pt.y - py);
    if (dist <= threshold) return true;
  }
  return false;
}

let cachedMap: BuiltItalyMap | null = null;

function pointInPolygonXY(pt: Point, poly: Point[]): boolean {
  let inside = false;
  for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
    const xi = poly[i].x;
    const yi = poly[i].y;
    const xj = poly[j].x;
    const yj = poly[j].y;
    const intersect =
      yi > pt.y !== yj > pt.y &&
      pt.x < ((xj - xi) * (pt.y - yi)) / (yj - yi + 1e-9) + xi;
    if (intersect) inside = !inside;
  }
  return inside;
}

function clampPointInsidePolygon(pt: Point, poly: Point[]): Point {
  if (pointInPolygonXY(pt, poly)) return pt;
  const cw = ensureCWScreen(poly);
  let bestDist2 = Infinity;
  let bestProj: Point = { ...pt };
  let bestInward: Point = { x: 0, y: 0 };

  for (let i = 0; i < cw.length; i++) {
    const a = cw[i];
    const b = cw[(i + 1) % cw.length];
    const dx = b.x - a.x;
    const dy = b.y - a.y;
    const len2 = dx * dx + dy * dy;
    if (len2 < 1e-6) continue;
    const t = Math.max(0, Math.min(1, ((pt.x - a.x) * dx + (pt.y - a.y) * dy) / len2));
    const px = a.x + t * dx;
    const py = a.y + t * dy;
    const d2 = (pt.x - px) ** 2 + (pt.y - py) ** 2;
    if (d2 < bestDist2) {
      bestDist2 = d2;
      bestProj = { x: px, y: py };
      const len = Math.sqrt(len2);
      // In screen space (+y down, CW), inward normal of (a->b) is (-dy, dx)/len
      bestInward = { x: -dy / len, y: dx / len };
    }
  }

  for (const step of [1.6, 3.0, 0.8]) {
    const cand = {
      x: bestProj.x + bestInward.x * step,
      y: bestProj.y + bestInward.y * step,
    };
    if (pointInPolygonXY(cand, cw)) return cand;
  }
  return bestProj;
}

export function buildItalyMap(seed?: number): BuiltItalyMap {
  if (seed === undefined && cachedMap) return cachedMap;
  const effectiveSeed = seed ?? 20260101;
  const rng = createMulberry32(effectiveSeed);

  const mainlandPoly = MAINLAND_LATLON.map(([lat, lon]) => latLonToXY(lat, lon));
  const sicilyPoly = SICILY_LATLON.map(([lat, lon]) => latLonToXY(lat, lon));
  const sardiniaPoly = SARDINIA_LATLON.map(([lat, lon]) => latLonToXY(lat, lon));

  const landmassPolys = {
    mainland: mainlandPoly,
    sicily: sicilyPoly,
    sardinia: sardiniaPoly,
  };

  // Collect all province seeds grouped by landmass with varied shapes & counts per campaign
  const seedsByMass: Record<
    'mainland' | 'sicily' | 'sardinia',
    {
      id: string;
      name: string;
      stateId: string;
      regionId: string;
      terrain: TerrainType;
      pt: Point;
      isCapital: boolean;
      city?: { name: string; x: number; y: number; isCapital: boolean; isBigCity?: boolean };
      isRiverBorder?: boolean;
    }[]
  > = {
    mainland: [],
    sicily: [],
    sardinia: [],
  };

  const states: Record<string, State> = {};
  const provinces: Record<string, Province> = {};
  let highestRegionGdp = 0;

  for (const region of REGION_SEEDS) {
    if (region.gdpBillions > highestRegionGdp) {
      highestRegionGdp = region.gdpBillions;
    }
  }

  const subSuffixes = ['', 'Nord', 'Est', 'Sud', 'Ovest'];

  for (const region of REGION_SEEDS) {
    const nationalIndustryIndex = region.gdpBillions / highestRegionGdp;
    const computedInfra = Math.max(
      1,
      Math.min(5, Math.round(1 + nationalIndustryIndex * 3.6 + (region.gdpBillions > 100 ? 0.4 : 0)))
    );

    // Balanced total regional factories: weakest ~12, strongest ~32 (<= 300% of weakest!)
    const targetRegionFactories = Math.round(12 + Math.pow(nationalIndustryIndex, 0.55) * 20);
    const capitalXY = latLonToXY(region.capitalLat, region.capitalLon);

    // Track which region cities have been matched to a unique province
    const matchedCityNames = new Set<string>();

    let assignedSoFar = 0;
    for (let sIdx = 0; sIdx < region.states.length; sIdx++) {
      const st = region.states[sIdx];
      const stateGdp = Math.round(region.gdpBillions * st.gdpShare * 10) / 10;
      const isLastState = sIdx === region.states.length - 1;
      const stateTotalFactories = isLastState
        ? Math.max(2, targetRegionFactories - assignedSoFar)
        : Math.max(2, Math.round(targetRegionFactories * st.gdpShare));
      assignedSoFar += stateTotalFactories;

      const isCoastalState =
        st.provinces.some((p) => p.terrain === 'Beach') ||
        [
          'st_genova',
          'st_trieste',
          'st_venezia',
          'st_napoli',
          'st_bari',
          'st_taranto',
          'st_palermo',
          'st_messina',
          'st_catania',
          'st_cagliari',
          'st_sassari',
          'st_ancona',
          'st_roma',
          'st_pisa_lucca',
          'st_reggio_calabria',
        ].includes(st.id);

      const docks = isCoastalState && stateTotalFactories >= 4 ? 1 : 0;
      const rem = Math.max(2, stateTotalFactories - docks);
      const civs = Math.max(1, Math.ceil(rem * 0.55));
      const mils = Math.max(1, rem - civs);

      const provIds: string[] = [];
      const massPoly = landmassPolys[st.landmass];

      for (let idx = 0; idx < st.provinces.length; idx++) {
        const p = st.provinces[idx];
        const basePt = latLonToXY(p.lat, p.lon);
        const isCapital =
          Math.hypot(basePt.x - capitalXY.x, basePt.y - capitalXY.y) < 12 &&
          region.capitalName.toLowerCase().includes(p.name.toLowerCase().slice(0, 3));

        let baseCity:
          | { name: string; x: number; y: number; isCapital: boolean; isBigCity?: boolean }
          | undefined;
        if (isCapital) {
          baseCity = { name: region.capitalName, x: basePt.x, y: basePt.y, isCapital: true, isBigCity: true };
          matchedCityNames.add(region.capitalName);
        } else {
          const matchCity = region.cities.find(
            (c) =>
              !matchedCityNames.has(c.name) &&
              Math.hypot(latLonToXY(c.lat, c.lon).x - basePt.x, latLonToXY(c.lat, c.lon).y - basePt.y) < 18
          );
          if (matchCity) {
            matchedCityNames.add(matchCity.name);
            const cxy = latLonToXY(matchCity.lat, matchCity.lon);
            baseCity = {
              name: matchCity.name,
              x: cxy.x,
              y: cxy.y,
              isCapital: false,
              isBigCity: p.terrain === 'City',
            };
          }
        }

        // Vary sub-province count (2..5, uniting some zones) and stabilize Bologna as baseline size
        const subCountChoices = [2, 3, 3, 4, 4, 5];
        const subCount =
          p.id === 'pr_bologna'
            ? 3
            : subCountChoices[Math.floor(rng() * subCountChoices.length)];
        const baseTheta = p.id === 'pr_bologna' ? 0.45 : rng() * Math.PI * 2;
        const stretchX = p.id === 'pr_bologna' ? 1.0 : 0.75 + rng() * 0.65;
        const stretchY = p.id === 'pr_bologna' ? 1.0 : 0.75 + rng() * 0.65;

        for (let sub = 0; sub < subCount; sub++) {
          const subId = sub === 0 ? p.id : `${p.id}_s${sub}`;
          const subName = sub === 0 ? p.name : `${p.name} ${subSuffixes[sub]}`;

          let pt: Point;
          if (sub === 0) {
            const jLat = p.id === 'pr_bologna' ? 0 : (rng() - 0.5) * 0.032;
            const jLon = p.id === 'pr_bologna' ? 0 : (rng() - 0.5) * 0.042;
            pt = latLonToXY(p.lat + jLat, p.lon + jLon);
            if (!pointInPolygonXY(pt, massPoly)) pt = { ...basePt };
          } else {
            const ang =
              p.id === 'pr_bologna'
                ? baseTheta + ((sub - 1) / 2) * Math.PI * 2
                : baseTheta +
                  ((sub - 1) / Math.max(1, subCount - 1)) * Math.PI * 2 +
                  (rng() - 0.5) * 0.75;
            const radLat = (p.id === 'pr_bologna' ? 0.095 : 0.042 + rng() * 0.072) * stretchY;
            const radLon = (p.id === 'pr_bologna' ? 0.125 : 0.052 + rng() * 0.095) * stretchX;
            pt = latLonToXY(p.lat + Math.sin(ang) * radLat, p.lon + Math.cos(ang) * radLon);
          }

          if (sub > 0 && !pointInPolygonXY(pt, massPoly)) {
            for (const factor of [0.55, 0.3, 0.14]) {
              const tryPt = {
                x: basePt.x + (pt.x - basePt.x) * factor,
                y: basePt.y + (pt.y - basePt.y) * factor,
              };
              if (pointInPolygonXY(tryPt, massPoly)) {
                pt = tryPt;
                break;
              }
            }
            if (!pointInPolygonXY(pt, massPoly)) {
              const ang = baseTheta + sub * 1.6;
              pt = {
                x: basePt.x + Math.cos(ang) * 4.5,
                y: basePt.y + Math.sin(ang) * 4.5,
              };
            }
          }

          pt = clampPointInsidePolygon(pt, massPoly);

          // Prevent duplicate/overlapping seeds within same landmass
          let attempts = 0;
          while (
            attempts < 5 &&
            seedsByMass[st.landmass].some((other) => Math.hypot(other.pt.x - pt.x, other.pt.y - pt.y) < 5.5)
          ) {
            const nudgeAng = rng() * Math.PI * 2;
            const tryPt = {
              x: pt.x + Math.cos(nudgeAng) * 6.5,
              y: pt.y + Math.sin(nudgeAng) * 6.5,
            };
            if (pointInPolygonXY(tryPt, massPoly)) pt = tryPt;
            attempts++;
          }

          let subTerrain: TerrainType = p.terrain;
          if (sub > 0 && p.terrain === 'City') {
            subTerrain = sub % 2 === 0 ? 'Plains' : 'Forest';
          }

          provIds.push(subId);
          seedsByMass[st.landmass].push({
            id: subId,
            name: subName,
            stateId: st.id,
            regionId: region.id,
            terrain: subTerrain,
            pt,
            isCapital: sub === 0 && isCapital,
            city: sub === 0 ? baseCity : undefined,
            isRiverBorder: p.isRiverBorder,
          });
        }
      }

      states[st.id] = {
        id: st.id,
        name: st.name,
        regionId: region.id,
        ownerId: region.id,
        coreOwnerIds: [region.id],
        compliance: 100,
        resistance: 0,
        population: st.population,
        gdpBillions: stateGdp,
        infrastructure: computedInfra,
        civs,
        mils,
        docks,
        provinceIds: provIds,
        capitalProvinceId: provIds[0],
        centroid: { x: 0, y: 0 },
      };
    }

    // Ensure every remaining city in region.cities is placed on its closest sub-province without city
    for (const c of region.cities) {
      if (matchedCityNames.has(c.name)) continue;
      const cxy = latLonToXY(c.lat, c.lon);
      let bestSeed: (typeof seedsByMass)['mainland'][number] | null = null;
      let bestDist = Infinity;
      for (const mass of ['mainland', 'sicily', 'sardinia'] as const) {
        for (const s of seedsByMass[mass]) {
          if (s.regionId !== region.id || s.city) continue;
          const d = Math.hypot(s.pt.x - cxy.x, s.pt.y - cxy.y);
          if (d < bestDist) {
            bestDist = d;
            bestSeed = s;
          }
        }
      }
      if (bestSeed) {
        matchedCityNames.add(c.name);
        bestSeed.city = {
          name: c.name,
          x: bestSeed.pt.x,
          y: bestSeed.pt.y,
          isCapital: false,
          isBigCity: false,
        };
      }
    }
  }

  // Generate spike-free convex Voronoi cells per landmass, then intersect cleanly with landmass triangles
  const boundingBox: Point[] = [
    { x: -20, y: -20 },
    { x: MAP_WIDTH + 20, y: -20 },
    { x: MAP_WIDTH + 20, y: MAP_HEIGHT + 20 },
    { x: -20, y: MAP_HEIGHT + 20 },
  ];

  const rawCellById: Record<
    string,
    {
      seed: (typeof seedsByMass)['mainland'][number];
      massPoly: Point[];
      rawPoly: Point[];
    }
  > = {};

  for (const mass of ['mainland', 'sicily', 'sardinia'] as const) {
    const seeds = seedsByMass[mass];
    const basePoly = landmassPolys[mass];
    const massTris = earClipTriangulate(basePoly);

    for (let i = 0; i < seeds.length; i++) {
      const s = seeds[i];
      const sortedOthers = seeds
        .map((o, idx) => ({
          idx,
          o,
          dist: Math.hypot(o.pt.x - s.pt.x, o.pt.y - s.pt.y),
        }))
        .filter((x) => x.idx !== i)
        .sort((a, b) => a.dist - b.dist);

      let convexCell = boundingBox.map((p) => ({ ...p }));
      let maxVertexDist = Infinity;

      for (const { o, dist } of sortedOthers) {
        if (dist > 2.08 * maxVertexDist) break;
        convexCell = clipPolygonHalfPlane(convexCell, s.pt, o.pt);
        if (convexCell.length < 3) break;
        maxVertexDist = 0;
        for (const v of convexCell) {
          const vd = Math.hypot(v.x - s.pt.x, v.y - s.pt.y);
          if (vd > maxVertexDist) maxVertexDist = vd;
        }
      }

      const clippedLand =
        convexCell.length >= 3
          ? intersectConvexWithTriangles(convexCell, massTris, s.pt)
          : [];
      const rawPoly =
        clippedLand.length >= 3
          ? ensureCWScreen(clippedLand)
          : [
              { x: s.pt.x - 4, y: s.pt.y - 4 },
              { x: s.pt.x + 4, y: s.pt.y - 4 },
              { x: s.pt.x + 4, y: s.pt.y + 4 },
              { x: s.pt.x - 4, y: s.pt.y + 4 },
            ];
      rawCellById[s.id] = { seed: s, massPoly: basePoly, rawPoly };
    }
  }

  // Fuse provinces smaller than Bologna's province into adjacent same-state neighbors
  const bolognaArea = rawCellById['pr_bologna']
    ? getProvincePolygonArea(rawCellById['pr_bologna'].rawPoly)
    : 220;

  for (let iter = 0; iter < 1500; iter++) {
    const candidates = Object.keys(rawCellById)
      .filter((pid) => {
        if (pid === 'pr_bologna') return false;
        const entry = rawCellById[pid];
        const st = states[entry.seed.stateId];
        if (!st || st.provinceIds.length <= 3) return false;
        return getProvincePolygonArea(entry.rawPoly) < bolognaArea - 0.5;
      })
      .sort(
        (a, b) =>
          getProvincePolygonArea(rawCellById[a].rawPoly) -
          getProvincePolygonArea(rawCellById[b].rawPoly)
      );

    if (candidates.length === 0) break;

    let fusedThisPass = false;
    for (const smallId of candidates) {
      const smallEntry = rawCellById[smallId];
      if (!smallEntry) continue;
      const st = states[smallEntry.seed.stateId];
      if (!st || st.provinceIds.length <= 3) continue;
      const smallArea = getProvincePolygonArea(smallEntry.rawPoly);

      const adjacentSameStateNeighbors = st.provinceIds
        .filter(
          (nid) =>
            nid !== smallId &&
            nid !== 'pr_bologna' &&
            !!rawCellById[nid] &&
            edgesShareSegment(smallEntry.rawPoly, rawCellById[nid].rawPoly)
        )
        .map((nid) => ({
          nid,
          area: getProvincePolygonArea(rawCellById[nid].rawPoly),
          sameState: true,
          bothCities: !!smallEntry.seed.city && !!rawCellById[nid].seed.city,
        }));

      const adjacentSameRegionNeighbors = Object.keys(rawCellById)
        .filter(
          (nid) =>
            nid !== smallId &&
            nid !== 'pr_bologna' &&
            rawCellById[nid].seed.regionId === smallEntry.seed.regionId &&
            rawCellById[nid].seed.stateId !== smallEntry.seed.stateId &&
            edgesShareSegment(smallEntry.rawPoly, rawCellById[nid].rawPoly)
        )
        .map((nid) => ({
          nid,
          area: getProvincePolygonArea(rawCellById[nid].rawPoly),
          sameState: false,
          bothCities: !!smallEntry.seed.city && !!rawCellById[nid].seed.city,
        }));

      const neighborCandidates = [...adjacentSameStateNeighbors, ...adjacentSameRegionNeighbors];

      neighborCandidates.sort((a, b) => {
        if (a.sameState !== b.sameState) return a.sameState ? -1 : 1;
        if (a.bothCities !== b.bothCities) return a.bothCities ? 1 : -1;
        return a.area - b.area;
      });

      for (const { nid, area: neighborArea } of neighborCandidates) {
        const neighborEntry = rawCellById[nid];
        const merged = unionAdjacentPolygons(smallEntry.rawPoly, neighborEntry.rawPoly);
        if (!merged || merged.length < 3) continue;
        const mergedArea = getProvincePolygonArea(merged);
        const expectedArea = smallArea + neighborArea;
        if (Math.abs(mergedArea - expectedArea) > Math.max(12, expectedArea * 0.12)) continue;

        const keepPriority = (id: string) => {
          const s = rawCellById[id].seed;
          return (
            (s.isCapital ? 1000 : 0) +
            (id === 'pr_bologna' ? 500 : 0) +
            (!id.includes('_s') ? 100 : 0) +
            (s.city ? 20 : 0)
          );
        };
        const smallCanBeAbsorbed = (states[smallEntry.seed.stateId]?.provinceIds.length ?? 0) > 3;
        const neighborCanBeAbsorbed = (states[neighborEntry.seed.stateId]?.provinceIds.length ?? 0) > 3;
        if (!smallCanBeAbsorbed && !neighborCanBeAbsorbed) continue;

        let survivorId = keepPriority(smallId) >= keepPriority(nid) ? smallId : nid;
        if (survivorId === smallId && !neighborCanBeAbsorbed) survivorId = nid;
        if (survivorId === nid && !smallCanBeAbsorbed) survivorId = smallId;

        const absorbedId = survivorId === smallId ? nid : smallId;
        const surv = rawCellById[survivorId];
        const abs = rawCellById[absorbedId];
        const absState = states[abs.seed.stateId];
        const survState = states[surv.seed.stateId];

        surv.rawPoly = merged;
        if (abs.seed.isCapital) surv.seed.isCapital = true;
        if (abs.seed.city && !surv.seed.city) surv.seed.city = { ...abs.seed.city };
        if (abs.seed.city?.isBigCity && surv.seed.city) surv.seed.city.isBigCity = true;
        if (abs.seed.terrain === 'City' && surv.seed.terrain !== 'City') surv.seed.terrain = 'City';
        if (abs.seed.isRiverBorder) surv.seed.isRiverBorder = true;

        if (absState) {
          absState.provinceIds = absState.provinceIds.filter((pid) => pid !== absorbedId);
          if (absState.capitalProvinceId === absorbedId) {
            absState.capitalProvinceId =
              absState.id === survState?.id ? survivorId : absState.provinceIds[0];
          }
        }
        delete rawCellById[absorbedId];
        fusedThisPass = true;
        break;
      }
      if (fusedThisPass) break;
    }

    if (!fusedThisPass) break;
  }

  // Apply interior edge perturbation, then run a second fusion pass against Bologna's perturbed area
  for (const entry of Object.values(rawCellById)) {
    entry.rawPoly = perturbInteriorEdges(entry.rawPoly, entry.massPoly, effectiveSeed);
  }
  const finalBolognaArea = rawCellById['pr_bologna']
    ? getProvincePolygonArea(rawCellById['pr_bologna'].rawPoly)
    : bolognaArea;

  for (let iter = 0; iter < 500; iter++) {
    const candidates = Object.keys(rawCellById)
      .filter((pid) => {
        if (pid === 'pr_bologna') return false;
        const entry = rawCellById[pid];
        const st = states[entry.seed.stateId];
        if (!st || st.provinceIds.length <= 3) return false;
        return getProvincePolygonArea(entry.rawPoly) < finalBolognaArea - 0.5;
      })
      .sort(
        (a, b) =>
          getProvincePolygonArea(rawCellById[a].rawPoly) -
          getProvincePolygonArea(rawCellById[b].rawPoly)
      );
    if (candidates.length === 0) break;

    let fusedThisPass = false;
    for (const smallId of candidates) {
      const smallEntry = rawCellById[smallId];
      if (!smallEntry) continue;
      const st = states[smallEntry.seed.stateId];
      if (!st || st.provinceIds.length <= 3) continue;
      const smallArea = getProvincePolygonArea(smallEntry.rawPoly);

      const adjSameState = st.provinceIds
        .filter(
          (nid) =>
            nid !== smallId &&
            nid !== 'pr_bologna' &&
            !!rawCellById[nid] &&
            edgesShareSegment(smallEntry.rawPoly, rawCellById[nid].rawPoly)
        )
        .map((nid) => ({
          nid,
          area: getProvincePolygonArea(rawCellById[nid].rawPoly),
          sameState: true,
          bothCities: !!smallEntry.seed.city && !!rawCellById[nid].seed.city,
        }));
      const adjSameRegion = Object.keys(rawCellById)
        .filter(
          (nid) =>
            nid !== smallId &&
            nid !== 'pr_bologna' &&
            rawCellById[nid].seed.regionId === smallEntry.seed.regionId &&
            rawCellById[nid].seed.stateId !== smallEntry.seed.stateId &&
            edgesShareSegment(smallEntry.rawPoly, rawCellById[nid].rawPoly)
        )
        .map((nid) => ({
          nid,
          area: getProvincePolygonArea(rawCellById[nid].rawPoly),
          sameState: false,
          bothCities: !!smallEntry.seed.city && !!rawCellById[nid].seed.city,
        }));

      const neighborCandidates = [...adjSameState, ...adjSameRegion].sort((a, b) => {
        if (a.sameState !== b.sameState) return a.sameState ? -1 : 1;
        if (a.bothCities !== b.bothCities) return a.bothCities ? 1 : -1;
        return a.area - b.area;
      });

      for (const { nid, area: neighborArea } of neighborCandidates) {
        const neighborEntry = rawCellById[nid];
        const merged = unionAdjacentPolygons(smallEntry.rawPoly, neighborEntry.rawPoly);
        if (!merged || merged.length < 3) continue;
        const mergedArea = getProvincePolygonArea(merged);
        const expectedArea = smallArea + neighborArea;
        if (Math.abs(mergedArea - expectedArea) > Math.max(12, expectedArea * 0.12)) continue;

        const keepPriority = (id: string) => {
          const s = rawCellById[id].seed;
          return (
            (s.isCapital ? 1000 : 0) +
            (id === 'pr_bologna' ? 500 : 0) +
            (!id.includes('_s') ? 100 : 0) +
            (s.city ? 20 : 0)
          );
        };
        const smallCanBeAbsorbed = (states[smallEntry.seed.stateId]?.provinceIds.length ?? 0) > 3;
        const neighborCanBeAbsorbed = (states[neighborEntry.seed.stateId]?.provinceIds.length ?? 0) > 3;
        if (!smallCanBeAbsorbed && !neighborCanBeAbsorbed) continue;

        let survivorId = keepPriority(smallId) >= keepPriority(nid) ? smallId : nid;
        if (survivorId === smallId && !neighborCanBeAbsorbed) survivorId = nid;
        if (survivorId === nid && !smallCanBeAbsorbed) survivorId = smallId;

        const absorbedId = survivorId === smallId ? nid : smallId;
        const surv = rawCellById[survivorId];
        const abs = rawCellById[absorbedId];
        const absState = states[abs.seed.stateId];
        const survState = states[surv.seed.stateId];

        surv.rawPoly = merged;
        if (abs.seed.isCapital) surv.seed.isCapital = true;
        if (abs.seed.city && !surv.seed.city) surv.seed.city = { ...abs.seed.city };
        if (abs.seed.city?.isBigCity && surv.seed.city) surv.seed.city.isBigCity = true;
        if (abs.seed.terrain === 'City' && surv.seed.terrain !== 'City') surv.seed.terrain = 'City';
        if (abs.seed.isRiverBorder) surv.seed.isRiverBorder = true;

        if (absState) {
          absState.provinceIds = absState.provinceIds.filter((pid) => pid !== absorbedId);
          if (absState.capitalProvinceId === absorbedId) {
            absState.capitalProvinceId =
              absState.id === survState?.id ? survivorId : absState.provinceIds[0];
          }
        }
        delete rawCellById[absorbedId];
        fusedThisPass = true;
        break;
      }
      if (fusedThisPass) break;
    }
    if (!fusedThisPass) break;
  }

  for (const entry of Object.values(rawCellById)) {
    const s = entry.seed;
    const finalPoly = entry.rawPoly;
    const centroid = polygonCentroid(finalPoly);
    const victoryPoints =
      s.isCapital || s.terrain === 'City' ? 5 : s.city ? 2 : 0.5;

    provinces[s.id] = {
      id: s.id,
      name: s.name,
      stateId: s.stateId,
      regionId: s.regionId,
      terrain: s.terrain,
      polygon: finalPoly,
      centroid,
      neighbors: [],
      riverNeighbors: [],
      isCoastal: false,
      isCapital: s.isCapital,
      victoryPoints,
      city: s.city ? { ...s.city, x: centroid.x, y: centroid.y } : undefined,
      ownerId: s.regionId,
      controllerId: s.regionId,
    };
  }

  // Ensure every region has a capital province assigned cleanly
  for (const region of REGION_SEEDS) {
    const regProvs = Object.values(provinces).filter((p) => p.regionId === region.id);
    if (!regProvs.some((p) => p.isCapital)) {
      const first = regProvs[0];
      if (first) {
        first.isCapital = true;
        first.victoryPoints = 5;
        first.city = {
          name: region.capitalName,
          x: first.centroid.x,
          y: first.centroid.y,
          isCapital: true,
          isBigCity: true,
        };
      }
    }
  }

  // Compute state centroids
  for (const st of Object.values(states)) {
    const pts = st.provinceIds.map((pid) => provinces[pid].centroid);
    st.centroid = {
      x: pts.reduce((a, b) => a + b.x, 0) / pts.length,
      y: pts.reduce((a, b) => a + b.y, 0) / pts.length,
    };
  }

  // Compute province adjacencies via bounding-box filter + exact segment sharing
  const provList = Object.values(provinces);
  const bboxes = provList.map((p) => {
    let minX = Infinity;
    let maxX = -Infinity;
    let minY = Infinity;
    let maxY = -Infinity;
    for (const v of p.polygon) {
      if (v.x < minX) minX = v.x;
      if (v.x > maxX) maxX = v.x;
      if (v.y < minY) minY = v.y;
      if (v.y > maxY) maxY = v.y;
    }
    return { minX: minX - 4, maxX: maxX + 4, minY: minY - 4, maxY: maxY + 4 };
  });

  for (let i = 0; i < provList.length; i++) {
    const ba = bboxes[i];
    const a = provList[i];
    for (let j = i + 1; j < provList.length; j++) {
      const bb = bboxes[j];
      if (ba.maxX < bb.minX || ba.minX > bb.maxX || ba.maxY < bb.minY || ba.minY > bb.maxY) continue;
      const b = provList[j];
      if (edgesShareSegment(a.polygon, b.polygon)) {
        a.neighbors.push(b.id);
        b.neighbors.push(a.id);
      }
    }
  }

  // Strait of Messina link (Messina <-> Reggio Calabria)
  if (provinces['pr_messina'] && provinces['pr_reggio_cal']) {
    provinces['pr_messina'].neighbors.push('pr_reggio_cal');
    provinces['pr_reggio_cal'].neighbors.push('pr_messina');
    provinces['pr_messina'].riverNeighbors.push('pr_reggio_cal');
    provinces['pr_reggio_cal'].riverNeighbors.push('pr_messina');
  }

  // Mark river crossings for Po river & southern border provinces
  for (const [pid, entry] of Object.entries(rawCellById)) {
    if (!entry.seed.isRiverBorder) continue;
    const subProv = provinces[pid];
    if (!subProv) continue;
    for (const nid of subProv.neighbors) {
      if (provinces[nid] && provinces[nid].regionId !== subProv.regionId) {
        if (!subProv.riverNeighbors.includes(nid)) subProv.riverNeighbors.push(nid);
        if (!provinces[nid].riverNeighbors.includes(pid)) provinces[nid].riverNeighbors.push(pid);
      }
    }
  }

  // Sea zones & coastal adjacency
  const seaZones = buildSeaZones();
  const seaList = Object.values(seaZones);

  const alpineCutoffY = latLonToXY(45.95, 7.0).y;
  for (const prov of provList) {
    const state = states[prov.stateId];
    const isIsland = state.centroid.y > 700 && (prov.regionId === 'sicily' || prov.regionId === 'sardinia');
    let coastalTouch = false;

    if (prov.regionId === 'sicily' || prov.regionId === 'sardinia') {
      const poly = prov.regionId === 'sicily' ? sicilyPoly : sardiniaPoly;
      coastalTouch = prov.polygon.some((v) => pointNearBoundary(v, poly, 3.5));
    } else {
      const coastalOutline = mainlandPoly.filter((pt) => pt.y > 205 || pt.x > 540 || pt.x < 110);
      coastalTouch = prov.polygon.some((v) => {
        if (v.y < alpineCutoffY && v.x < 530 && v.x > 110) return false;
        return coastalOutline.some((c) => Math.hypot(v.x - c.x, v.y - c.y) < 10);
      });
    }

    if (coastalTouch || prov.terrain === 'Beach' || isIsland) {
      let bestZone: SeaZone | null = null;
      let bestDist = Infinity;
      for (const sz of seaList) {
        const d = Math.hypot(prov.centroid.x - sz.centroid.x, prov.centroid.y - sz.centroid.y);
        if (d < bestDist) {
          bestDist = d;
          bestZone = sz;
        }
      }
      if (bestZone && bestDist < 230) {
        prov.isCoastal = true;
        prov.seaZoneId = bestZone.id;
        bestZone.coastalProvinceIds.push(prov.id);
      }
    }
  }

  const built: BuiltItalyMap = {
    states,
    provinces,
    seaZones,
    highestRegionGdp,
    allStateIds: Object.keys(states),
  };

  if (seed === undefined) {
    cachedMap = built;
  }

  return built;
}

export function getFormables(): FormableDefinition[] {
  const map = buildItalyMap();
  const stateIdsOf = (regionIds: string[]) =>
    Object.values(map.states)
      .filter((s) => regionIds.includes(s.regionId))
      .map((s) => s.id);

  return [
    {
      id: 'two_sicilies',
      name: 'Kingdom of the Two Sicilies',
      flagId: 'two_sicilies',
      color: '#b45309',
      eligibleRegions: ['sicily', 'campania', 'apulia', 'calabria', 'basilicata', 'abruzzo', 'molise'],
      requiredStateIds: stateIdsOf(['sicily', 'campania', 'apulia', 'calabria', 'basilicata']),
      description: 'Unite Naples and Sicily into the historic Crown of the Two Sicilies.',
    },
    {
      id: 'kingdom_of_naples',
      name: 'Kingdom of Naples',
      flagId: 'kingdom_of_naples',
      color: '#0369a1',
      eligibleRegions: ['campania', 'apulia', 'calabria', 'basilicata', 'abruzzo', 'molise'],
      requiredStateIds: stateIdsOf(['campania', 'apulia', 'calabria', 'basilicata']),
      description: 'Proclaim the Kingdom of Naples over the mainland Mezzogiorno.',
    },
    {
      id: 'kingdom_of_sicily',
      name: 'Kingdom of Sicily',
      flagId: 'kingdom_of_sicily',
      color: '#eab308',
      eligibleRegions: ['sicily'],
      requiredStateIds: stateIdsOf(['sicily', 'calabria']),
      description: 'Secure Sicily and the Strait of Calabria to restore the Sicilian Crown.',
    },
    {
      id: 'central_italian_republic',
      name: 'Central Italian Republic',
      flagId: 'central_italian_republic',
      color: '#7c3aed',
      eligibleRegions: ['tuscany', 'umbria', 'marche', 'lazio', 'abruzzo', 'emilia_romagna'],
      requiredStateIds: stateIdsOf(['tuscany', 'umbria', 'marche', 'lazio']),
      description: 'Forge a secular parliamentary federation across Central Italy.',
    },
    {
      id: 'padania',
      name: 'Padania',
      flagId: 'padania',
      color: '#15803d',
      eligibleRegions: [
        'lombardy',
        'piedmont',
        'veneto',
        'emilia_romagna',
        'liguria',
        'friuli',
        'trentino',
        'aosta_valley',
      ],
      requiredStateIds: stateIdsOf(['lombardy', 'piedmont', 'veneto', 'emilia_romagna', 'liguria']),
      description: 'Unify the industrial powerhouse of Northern Italy and the Po Valley.',
    },
    {
      id: 'venetia_lombardy',
      name: 'Venetia-Lombardy',
      flagId: 'venetia_lombardy',
      color: '#e11d48',
      eligibleRegions: ['lombardy', 'veneto', 'friuli', 'trentino'],
      requiredStateIds: stateIdsOf(['lombardy', 'veneto', 'friuli', 'trentino']),
      description: 'Restore the twin crowns of Lombardy and Venetia across the Alps and Adriatic.',
    },
    {
      id: 'kingdom_of_savoy',
      name: 'Kingdom of Savoy',
      flagId: 'kingdom_of_savoy',
      color: '#1d4ed8',
      eligibleRegions: ['piedmont', 'aosta_valley', 'liguria', 'sardinia'],
      requiredStateIds: stateIdsOf(['piedmont', 'aosta_valley', 'liguria', 'sardinia']),
      description: 'Reclaim the Savoyard domains from the Western Alps to Sardinia.',
    },
    {
      id: 'papal_state',
      name: 'Papal State',
      flagId: 'papal_state',
      color: '#facc15',
      eligibleRegions: ['lazio', 'umbria', 'marche', 'emilia_romagna'],
      requiredStateIds: stateIdsOf(['lazio', 'umbria', 'marche']),
      description: 'Re-establish the temporal sovereignty of the Papal State across central Italy.',
    },
    {
      id: 'greater_lombardy',
      name: 'Greater Lombardy',
      flagId: 'greater_lombardy',
      color: '#065f46',
      eligibleRegions: ['lombardy'],
      requiredStateIds: stateIdsOf(['lombardy', 'piedmont', 'emilia_romagna']),
      description: 'Expand Lombardy into a hegemonic industrial superpower across Piedmont and Emilia-Romagna.',
    },
    {
      id: 'ligurian_maritime_empire',
      name: 'Ligurian Maritime Empire',
      flagId: 'ligurian_maritime_empire',
      color: '#14b8a6',
      eligibleRegions: ['liguria', 'tuscany'],
      requiredStateIds: [
        ...stateIdsOf(['liguria']),
        'st_pisa_lucca',
        'st_grosseto',
      ],
      description: 'Control all of Liguria and every coastal territory of Tuscany to command the Tyrrhenian Sea.',
    },
    {
      id: 'roman_republic',
      name: 'Roman Republic',
      flagId: 'roman_republic',
      color: '#991b1b',
      eligibleRegions: ['lazio', 'umbria'],
      requiredStateIds: stateIdsOf(['lazio', 'umbria', 'abruzzo']),
      description: 'Revive the secular Roman Republic from the Tyrrhenian coast through the Apennines.',
    },
    {
      id: 'greater_naples',
      name: 'Greater Naples',
      flagId: 'greater_naples',
      color: '#312e81',
      eligibleRegions: ['campania'],
      requiredStateIds: stateIdsOf(['campania', 'molise', 'abruzzo', 'basilicata']),
      description: 'Unite Naples with Molise, Abruzzo, and Basilicata into a Greater Neapolitan state.',
    },
    {
      id: 'united_italian_isles',
      name: 'United Italian Isles',
      flagId: 'united_italian_isles',
      color: '#ea580c',
      eligibleRegions: ['sicily', 'sardinia'],
      requiredStateIds: stateIdsOf(['sicily', 'sardinia']),
      description: 'Join Sicily and Sardinia into a federated Mediterranean island republic.',
    },
    {
      id: 'italy',
      name: 'Italy',
      flagId: 'italy',
      color: '#059669',
      eligibleRegions: REGION_SEEDS.map((r) => r.id),
      requiredStateIds: map.allStateIds,
      requiresAllStates: true,
      description: 'Control every single state from the Alps to Sicily to proclaim unified Italy.',
    },
  ];
}

// NUSANTARA TRANSIT — engine/types.ts
// Tipe domain bersama (engine, worker, render tipe-only, ui).
// Tidak berisi logika. Semua koordinat WGS84 (lat, lon).

export type RegionId = string;
export type NodeId = string;
export type SegmentId = string;
export type StationId = string;
export type BlockId = string;
export type RouteId = string;
export type TrainId = string;
export type ServiceId = string;
export type DepotId = string;
export type GarduId = string;
export type FacilityId = string;
export type ProjectId = string;
export type EventId = string;

// ---- Koordinat & geometri ----

export interface LatLon {
  lat: number;
  lon: number;
}

export interface BoundingBox {
  minLat: number;
  minLon: number;
  maxLat: number;
  maxLon: number;
}

export interface GeoJSONFeature<T = any> {
  type: 'Feature';
  geometry: { type: string; coordinates: any };
  properties: T;
}

export interface GeoJSONFeatureCollection<T = any> {
  type: 'FeatureCollection';
  features: Array<GeoJSONFeature<T>>;
}

// ---- Game time (SYS-01) ----

export type GameSpeed = 0.5 | 1 | 2 | 4 | 8;

export interface GameTime {
  totalTick: number; // 1 tick = 6 detik permainan
  speed: GameSpeed;
  paused: boolean;
  accumulatorGameSec: number;
  date: {
    year: number;
    month: number; // 1..12
    day: number; // 1..30
    hour: number; // 0..23
    minute: number; // 0..59
  };
  isWeekend: boolean;
  season: 'hujan' | 'kemarau';
  isMonthClose: boolean;
}

// ---- RNG (seeded) ----

export interface RngState {
  s0: number;
  s1: number;
}

// ---- Segment (rel, SYS-03) ----

export type ConstructionType = 'atGrade' | 'embankment' | 'bridge' | 'elevated' | 'tunnel';
export type TerrainType = 'flat' | 'hilly' | 'mountain' | 'swamp' | 'dense';

export interface Segment {
  id: SegmentId;
  a: NodeId;
  b: NodeId;
  geom: number[]; // lat/lon berselang [lat0, lon0, lat1, lon1, ...]
  lengthM: number;
  tracks: 1 | 2;
  construction: ConstructionType;
  terrain: TerrainType;
  buildCost: number; // rupiah, nilai aset
  condition: number; // 0..100
  speedLimitKmh: number;
  electrified: boolean;
  electrificationCost: number;
  builtAtTick: number;
  status: 'active' | 'constructing' | 'upgrading';
}

// ---- Station (SYS-05) ----

export type StationMode = 'KRL' | 'KAJJ';

export interface Station {
  id: StationId;
  name: string;
  lat: number;
  lon: number;
  mode: StationMode;
  regionId: RegionId;
  platformTracks: number; // 2..6
  sidings: number; // 0..4
  facilities: Record<FacilityId, boolean>;
  buildCost: number;
  condition: number; // 0..100
  platformPolicy: 'auto' | 'prefer-1' | 'prefer-2' | 'prefer-3';
}

// ---- Depot (SYS-05) ----

export type DepotKind = 'small' | 'large';

export interface Depot {
  id: DepotId;
  lat: number;
  lon: number;
  kind: DepotKind;
  slots: number;
  condition: number;
  buildCost: number;
}

// ---- Electrification (SYS-04) ----

export interface Gardu {
  id: GarduId;
  lat: number;
  lon: number;
  active: boolean;
  radiusM: number;
  condition: number;
}

export interface SegLaa {
  segmentId: SegmentId;
  active: boolean;
  garduId: GarduId | null;
  condition: number;
  buildCost: number;
}

// ---- TrainSet (SYS-07) ----

export type TrainType = 'KRL_BJ' | 'KRL_LOKAL' | 'KAJJ';

export type TrainStatus =
  | 'delivered'
  | 'idle'
  | 'reserve'
  | 'active'
  | 'maintenance'
  | 'sold';

export interface TrainSet {
  id: TrainId;
  type: TrainType;
  cars: number;
  ageYears: number;
  techCondition: number; // 0..100
  status: TrainStatus;
  depotId?: DepotId;
  serviceId?: ServiceId;
  position?: {
    blockId: BlockId;
    offsetM: number;
    dir: 1 | -1;
  };
}

// ---- Service (SYS-08) ----

export interface StopTime {
  stationId: StationId;
  platformTrack: number;
  arrTick: number;
  depTick: number;
}

export interface Service {
  id: ServiceId;
  mode: StationMode;
  lineName: string;
  stations: StationId[];
  headwayMin: number;
  startHour: number;
  endHour: number;
  tariffMultiplier: number;
  trainsetIds: TrainId[];
}

// ---- Route (SYS-06) ----

export interface Route {
  id: RouteId;
  trainId: TrainId;
  blocks: BlockId[];
  switches: { id: string; pos: 'normal' | 'reverse' }[];
  reservedAtTick: number;
}

export interface RouteRequest {
  trainId: TrainId;
  targetStationIdx: number;
  priority: number;
  waitSinceTick: number;
}

// ---- Economy (SYS-10) ----

export interface Transaction {
  source: string;
  category: string;
  amount: number; // positif pendapatan, negatif pengeluaran
  tick: number;
}

export interface Ledger {
  revenue: Record<string, number>;
  expense: Record<string, number>;
}

// ---- Events (SYS-11) ----

export interface ActiveEvent {
  id: EventId;
  type:
    | 'flood'
    | 'landslide'
    | 'earthquake'
    | 'laa_outage'
    | 'track_damage'
    | 'train_failure'
    | 'station_disruption'
    | 'passenger_surge'
    | 'signal_degradation';
  targetId: string;
  startTick: number;
  endTick: number;
  regionId: RegionId;
  magnitude: number;
}

// ---- Regions (SYS-02 / SYS-12) ----

export interface RegionData {
  id: RegionId;
  name: string;
  bounds: BoundingBox;
  center: LatLon;
  zones: Zone[];
  terrainPoints: TerrainPoint[];
  inheritanceStations: InheritanceStation[];
  metadata: {
    populationSource: string;
    elevationSource: string;
    osmSource: string;
    dataVersion: string;
    processedAt: string;
  };
}

export interface Zone {
  id: string;
  lat: number;
  lon: number;
  population: number;
  jobs: number;
  schools: number;
  retail: number;
  densityClass: 'low' | 'medium' | 'high';
  regionId: RegionId;
}

export interface TerrainPoint {
  lat: number;
  lon: number;
  elevationM: number | null; // null = NoData/void
  source: 'copernicus' | 'srtm';
}

export interface InheritanceStation {
  id: string;
  name: string;
  lat: number;
  lon: number;
  mode: StationMode;
}

// ---- Construction project (SYS-03/04/05) ----

export type ProjectKind =
  | 'track'
  | 'laa'
  | 'station'
  | 'upgrade'
  | 'demolish'
  | 'upgradeStation'
  | 'upgradeDepot';

export interface ConstructionProject {
  id: ProjectId;
  kind: ProjectKind;
  targetId: string;
  startTick: number;
  endTick: number;
  cost: number;
  status: 'active' | 'paused' | 'done';
}

// ---- Game state root ----

export interface SandboxOptions {
  unlimitedMoney: boolean;
  customMoney: number;
  operationalRisk: boolean;
  disasters: boolean;
  disasterMultiplier: number;
  disruptionMultiplier: number;
  passengerMultiplier: number;
  subsidy: boolean;
  allRegionsUnlocked: boolean;
  freeExpansion: boolean;
  autoResume: boolean;
  instantConstruction: boolean;
  costCalculated: boolean;
  maxSpeed: number;
}

export interface GameMeta {
  mode: 'sandbox' | 'normal';
  difficulty: 'easy' | 'normal' | 'hard';
  company: string;
}

export interface GameState {
  schemaVersion: number;
  seed: number;
  rng: RngState;
  meta: GameMeta;
  sandbox: SandboxOptions;
  time: GameTime;
  network: {
    nodes: { id: NodeId; lat: number; lon: number; type: string }[];
    segments: Segment[];
    switches: { id: string; segmentIds: SegmentId[] }[];
    blocks: BlockId[];
  };
  electrification: {
    gardu: Gardu[];
    segmentsLaa: SegLaa[];
    sensors: { id: string; segmentId: SegmentId; installedAtTick: number }[];
  };
  stations: Station[];
  depots: Depot[];
  fleet: TrainSet[];
  services: Service[];
  signaling: {
    routes: Route[];
    routeQueue: RouteRequest[];
    degradedAreas: string[];
  };
  passengers: {
    queues: { stationId: string; entries: { destStationId: string; count: number; waitSumMin: number }[] }[];
    zoneStats: { zoneId: string; trips: number; satisfied: number }[];
    satisfaction: Record<RegionId, number>;
  };
  economy: {
    cash: number;
    debt: number;
    loans: { id: string; amount: number; startTick: number }[];
    ledgerMonth: Ledger;
    history: Ledger[];
    budgetEnvelope: Record<string, { used: number; envelope: number }>;
    contracts: { id: string; monthlyPayment: number; status: string }[];
    tariffPolicy: Record<string, number>;
  };
  events: {
    active: ActiveEvent[];
    history: ActiveEvent[];
  };
  regions: {
    unlocked: RegionId[];
    inheritance: { regionId: RegionId; stationId: string; acquiredAtTick: number }[];
  };
  construction: {
    projects: ConstructionProject[];
  };
}

// ---- Snapshot (engine -> UI) ----

export interface Snapshot {
  tick: number;
  date: GameTime['date'];
  speed: GameSpeed;
  paused: boolean;
  isWeekend: boolean;
  season: string;
  cash: number;
  debt: number;
  networkVersion: number;
  stationVersion: number;
  segments: Array<{
    id: SegmentId;
    a: NodeId;
    b: NodeId;
    geom: number[];
    tracks: 1 | 2;
    status: Segment['status'];
    electrified: boolean;
  }>;
  stations: Array<{
    id: StationId;
    name: string;
    lat: number;
    lon: number;
    mode: StationMode;
    platformTracks: number;
    condition: number;
  }>;
  trains: Array<{
    id: TrainId;
    type: TrainType;
    lat: number;
    lon: number;
    status: TrainStatus;
  }>;
  events: ActiveEvent[];
  regions: { id: RegionId; unlocked: boolean }[];
}

// ---- Commands (UI -> engine) ----

export type Command =
  | { type: 'setSpeed'; speed: GameSpeed }
  | { type: 'setPaused'; paused: boolean }
  | { type: 'buildTrack'; segmentIds: SegmentId[]; expectedCost: number }
  | { type: 'buildStation'; station: Omit<Station, 'id'> }
  | { type: 'buildLaa'; segmentIds: SegmentId[]; garduIds: GarduId[] }
  | { type: 'buyTrainSet'; trainType: TrainType; cars: number }
  | { type: 'createService'; service: Omit<Service, 'id'> }
  | { type: 'unlockRegion'; regionId: RegionId }
  | { type: 'requestSave'; slot: string }
  | { type: 'loadState'; stateJson: string };

export interface CommandResult {
  cmdId: string;
  ok: boolean;
  error?: string;
}

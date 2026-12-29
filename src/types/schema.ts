export const AUTONOMY = ["producer_exporter", "producer_partial", "import_dependent", "no_medically_important_snakes"] as const;
export type Autonomy = (typeof AUTONOMY)[number];
export const SECTORS = ["public", "private", "public_private"] as const;
export type Sector = (typeof SECTORS)[number];
export const STATUSES = ["active", "partial_gmp_upgrade", "inactive_historical"] as const;
export type OperationalStatus = (typeof STATUSES)[number];
export type EvidenceLevel = "manufacturer_claim" | "independent_evidence";
export type SupplyBasis = "domestic" | "registration" | "documented_supply";
export type PoolBasis = "package_insert" | "paho_lab_survey" | "who_database" | "multiple_sources" | "not_confirmed";

/** Texto com as duas línguas da interface. */
export interface LocalText { pt: string; en: string }

export interface Country {
  iso3: string;
  name: string;
  name_pt: string;
  subregion: "North America" | "Central America" | "Caribbean" | "South America";
  autonomy_status: Autonomy;
  medically_important_genera: string[];
  /** Espécies de importância médica (1ª e 2ª categorias) atribuídas ao país pela OMS. */
  medically_important_species: string[];
  supplied_by_institution_ids: string[];
  /** Soro que chega ao país segundo uma fonte que não nomeia o fabricante. */
  unattributed_supply: { species: string; source_url: string }[];
  epidemiological_note: LocalText;
  last_verified: string;
  source_urls: string[];
}

/** Cada seta do mapa carrega a sua própria evidência. */
export interface SupplyLink {
  iso3: string;
  basis: SupplyBasis;
  /** Ano da evidência (não do início do fornecimento). */
  year: number | null;
  /** Soros que as fontes nomeiam para esse destino; null quando nenhum é nomeado. */
  antivenom_ids: string[] | null;
  source_url: string;
}

export interface Institution {
  id: string;
  name: string;
  short_name: string;
  country_iso3: string;
  city: string;
  coordinates: [number, number];
  coordinates_precision: "site" | "city";
  outside_americas: boolean;
  sector: Sector;
  founded_year: number | null;
  operational_status: OperationalStatus;
  /** Ano da evidência usada para classificar o status. */
  status_evidence_year: number | null;
  relapa_member: boolean;
  exports_internationally: boolean;
  supplied_countries_iso3: string[];
  supply_links: SupplyLink[];
  website_url: string | null;
  notes: LocalText;
  regulatory_alert: (LocalText & { url: string }) | null;
  last_verified: string;
  source_urls: string[];
}

export interface Paraspecific { species: string; evidence_level: EvidenceLevel }

export interface Antivenom {
  id: string;
  institution_id: string;
  commercial_name: string;
  valency: "monovalent" | "polyvalent";
  antibody_format: "IgG" | "F(ab')2" | "Fab" | null;
  presentation: "liquid" | "lyophilized" | null;
  cold_chain_required: boolean | null;
  host_animal: "equine" | "ovine" | "donkey" | null;
  target_genera: string[];
  immunizing_pool: string[];
  pool_basis: PoolBasis;
  paraspecific_coverage: Paraspecific[];
  registered_countries_iso3: string[];
  package_insert_url: string | null;
  who_profile_url: string | null;
  notes: LocalText | null;
  last_verified: string;
  source_urls: string[];
}

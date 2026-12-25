export type Coordinates = {
  latitude: number;
  longitude: number;
};

export interface Star {
  hrNumber: number;
  alternativeName: string | null;
  rightAscension: number;
  declination: number;
  visualMagnitude: number;
  multiple: string | null;
  spectralClass: number;
  name: string | null;
}

export interface StarCatalogue {
  stars: Star[];
}

export interface City {
  name: string;
  latitude: number;
  longitude: number;
}

export type boxValuesType = {cityBox: string, latitudeBox: string, longitudeBox: string, starBox: string}

export type starStatusType = 'rises-and-sets' | 'always-risen' | 'always-set' | null;

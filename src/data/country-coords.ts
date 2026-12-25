/** Approximate centre [longitude, latitude] of each country in the supplier directory. */
export const COUNTRY_COORDS: Record<string, [number, number]> = {
  "Australia": [134.4, -25.6],
  "Austria": [14.1, 47.6],
  "Bahrain": [50.6, 26.0],
  "Belgium": [4.6, 50.7],
  "Brazil": [-53.1, -10.8],
  "Canada": [-101.6, 57.7],
  "China": [103.9, 36.6],
  "Denmark": [9.3, 56.2],
  "Egypt": [29.8, 26.5],
  "Finland": [26.2, 64.5],
  "France": [2.4, 46.6],
  "Germany": [10.3, 51.1],
  "Greece": [22.6, 39.3],
  "India": [79.6, 22.9],
  "Ireland": [-8, 53.2],
  "Israel": [35, 31.5],
  "Italy": [12.2, 43.5],
  "Japan": [136.9, 36],
  "Kuwait": [47.6, 29.3],
  "Lithuania": [23.9, 55.3],
  "Luxembourg": [6, 49.8],
  "Mexico": [-102.6, 23.9],
  "Morocco": [-8.4, 29.9],
  "Netherlands": [5.5, 52.3],
  "Nigeria": [8, 9.5],
  "Oman": [56.1, 20.6],
  "Poland": [19.3, 52.1],
  "Portugal": [-8.1, 39.6],
  "Qatar": [51.2, 25.3],
  "Romania": [24.9, 45.9],
  "Russia": [202.8, 55.7],
  "Saudi Arabia": [44.5, 24.1],
  "South Africa": [25.1, -29],
  "South Korea": [127.8, 36.4],
  "Spain": [-3.6, 40.3],
  "Sweden": [16.6, 62.8],
  "Switzerland": [8.1, 46.8],
  "Taiwan": [121, 23.7],
  "Thailand": [101, 15],
  "Turkey": [35.2, 39.0],
  "Ukraine": [31.2, 49.1],
  "United Arab Emirates": [54.2, 23.9],
  "United Kingdom": [-2.7, 53.9],
  "United States": [-98.5, 39.5],
};

/** Bounds of public/images/dashboard/world-map.svg (Natural Earth, public domain). */
const MAP = { west: -170, east: 180, north: 78, south: -56 };

/** Position on the map image, in percent. */
export function mapPosition(country: string): { left: number; top: number } | null {
  const at = COUNTRY_COORDS[country];
  if (!at) return null;
  return {
    left: ((at[0] - MAP.west) / (MAP.east - MAP.west)) * 100,
    top: ((MAP.north - at[1]) / (MAP.north - MAP.south)) * 100,
  };
}

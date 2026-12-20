// Standard OpenStreetMap tiles, lightened with a CSS filter (.partner-map in index.css).
// CARTO's light basemap now needs an API key; a keyed light style (e.g. Stadia, MapTiler) can
// replace this URL later. OSM tiles are fine for a low-traffic prototype under their usage policy.
export const TILE_URL = "https://tile.openstreetmap.org/{z}/{x}/{y}.png"
export const TILE_ATTRIBUTION =
  '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
export const TILE_MAX_ZOOM = 19

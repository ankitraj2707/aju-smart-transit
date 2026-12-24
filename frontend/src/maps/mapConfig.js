export const AJU_CAMPUS_CENTER = [22.7479, 86.103]; // Approx. Gamharia / Jamshedpur
export const DEFAULT_ZOOM = 13;

export const TILE_LAYERS = {
  light: {
    url: "https://{s}.basemaps.cartocdn.com/light_all/{z}/{x}/{y}{r}.png",
    attribution:
      '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors &copy; <a href="https://carto.com/attributions">CARTO</a>',
  },
  dark: {
    url: "https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png",
    attribution:
      '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors &copy; <a href="https://carto.com/attributions">CARTO</a>',
  },
};

export const OSRM_BASE_URL =
  import.meta.env.VITE_OSRM_BASE_URL || "https://router.project-osrm.org";

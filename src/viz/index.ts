export {
  COLOR_SCHEMES,
  type ColorScheme,
  type ColorSchemeId,
  RESOLUTION_PRESETS,
  type ResolutionMetrics,
  type ResolutionPreset,
  type ResolutionPresetId,
  resolveResolutionMetrics,
  SATURATION_DEFAULT,
  SATURATION_MAX,
  SATURATION_MIN,
  computeVividHsl,
  SPEED_DEFAULT,
  SPEED_MAX,
  SPEED_MIN,
  speedToMultiplier,
  VIZ_MODES,
  type VizMode,
  type VizModeId,
} from './presets'
export { type VizPrefs } from './controls'
export { mountBackgroundViz, type VizHandle } from './runtime'

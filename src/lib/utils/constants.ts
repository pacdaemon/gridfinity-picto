/** All dimensions in millimeters unless noted */

// --- Grid ---
export const GRID_UNIT = 42;
export const BASE_TOP = 41.5;
export const CORNER_RADIUS = 3.75;

// --- Base profile (bottom lip) ---
/** 45° chamfer at bottom of base */
export const BASE_CHAMFER_1 = 0.8;
/** Vertical section of base lip */
export const BASE_VERTICAL = 1.8;
/** 45° chamfer at top of base lip */
export const BASE_CHAMFER_2 = 2.15;
/** Total base lip height = 0.8 + 1.8 + 2.15 */
export const BASE_LIP_HEIGHT = 4.75;
/** Bridge / floor above base lip */
export const BASE_BRIDGE = 2.25;
/** Total base height = lip + bridge */
export const BASE_TOTAL_HEIGHT = 7.0;

// --- Stacking lip (top of block) ---
export const LIP_CHAMFER_BOTTOM = 0.7;
export const LIP_VERTICAL = 1.8;
export const LIP_CHAMFER_TOP = 1.9;
export const LIP_TOTAL_HEIGHT = 4.4;

// --- Magnet holes ---
export const MAGNET_DIAMETER = 6.5;
export const MAGNET_DEPTH = 2.4;
/** Distance from corner edge center to magnet center */
export const MAGNET_INSET = 4.8;

/** Height of one height unit above base */
export const HEIGHT_UNIT = 7.0;

// --- Emboss ---
export const DEFAULT_EMBOSS_HEIGHT = 0.6;
/** Engrave area = BASE_TOP - 2 * ENGRAVE_PADDING */
export const ENGRAVE_PADDING = 3.0;
export const ENGRAVE_SIZE = BASE_TOP - 2 * ENGRAVE_PADDING;

// --- Slot (printed card pocket) ---
/** Pocket depth for paper/card (mm) */
export const SLOT_DEPTH = 1.0;
/** Slit thickness for card insertion (mm) */
export const SLOT_OPENING = 0.6;

// --- Text label ---
/** Height reserved for the text zone (mm) */
export const TEXT_ZONE_HEIGHT = 5;
/** Gap between text and pictogram (mm) */
export const TEXT_GAP = 1;
/** Total vertical space consumed by text zone + gap */
export const TEXT_ZONE_TOTAL = TEXT_ZONE_HEIGHT + TEXT_GAP;

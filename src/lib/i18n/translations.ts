export interface TranslationSet {
  // App
  'app.backToSearch': string;
  'app.selectPictogram': string;
  'app.buildingModel': string;

  // Search
  'search.placeholder': string;

  // PictogramGrid
  'grid.hint': string;

  // BlockConfig
  'block.heading': string;
  'block.type': string;
  'block.tile': string;
  'block.bin': string;
  'block.heightUnits': (n: number) => string;
  'block.magnets': string;
  'block.emboss': (mm: string) => string;

  // ColorPalette
  'palette.colors': (n: number) => string;
  'palette.extracting': string;

  // ColorSwatch
  'swatch.filamentColor': string;
  'swatch.filamentName': string;
  'swatch.enable': string;
  'swatch.skip': string;
  'swatch.background': string;
  'swatch.colorN': (i: number) => string;

  // Label
  'label.heading': string;
  'label.enable': string;
  'label.text': string;
  'label.above': string;
  'label.below': string;
  'label.color': string;

  // ExportPanel
  'export.threeMf': string;
  'export.stlZip': string;

  // Attribution
  'attribution.text': string;
}

const en: TranslationSet = {
  'app.backToSearch': '\u2190 Back to search',
  'app.selectPictogram': 'Select a pictogram to begin',
  'app.buildingModel': 'Building model\u2026',

  'search.placeholder': 'Search pictograms\u2026',

  'grid.hint': 'Search for a pictogram above to get started.',

  'block.heading': 'Block Settings',
  'block.type': 'Type:',
  'block.tile': 'Tile',
  'block.bin': 'Bin',
  'block.heightUnits': (n) => `Height units: ${n}`,
  'block.magnets': 'Magnet holes',
  'block.emboss': (mm) => `Emboss: ${mm}mm`,

  'label.heading': 'Text Label',
  'label.enable': 'Show label',
  'label.text': 'Label text',
  'label.above': 'Above',
  'label.below': 'Below',
  'label.color': 'Label color',

  'palette.colors': (n) => `Colors: ${n}`,
  'palette.extracting': 'Extracting\u2026',

  'swatch.filamentColor': 'Filament color',
  'swatch.filamentName': 'Filament name',
  'swatch.enable': 'Enable',
  'swatch.skip': 'Skip',
  'swatch.background': 'Background',
  'swatch.colorN': (i) => `Color ${i}`,

  'export.threeMf': 'Download 3MF',
  'export.stlZip': 'Download STL (ZIP)',

  'attribution.text':
    'Pictograms by <a href="https://arasaac.org" target="_blank" rel="noopener">ARASAAC</a>, licensed under <a href="https://creativecommons.org/licenses/by-nc-sa/4.0/" target="_blank" rel="noopener">CC BY-NC-SA 4.0</a>.',
};

const es: TranslationSet = {
  'app.backToSearch': '\u2190 Volver a la b\u00fasqueda',
  'app.selectPictogram': 'Selecciona un pictograma para empezar',
  'app.buildingModel': 'Construyendo modelo\u2026',

  'search.placeholder': 'Buscar pictogramas\u2026',

  'grid.hint': 'Busca un pictograma arriba para empezar.',

  'block.heading': 'Ajustes del bloque',
  'block.type': 'Tipo:',
  'block.tile': 'Baldosa',
  'block.bin': 'Caj\u00f3n',
  'block.heightUnits': (n) => `Unidades de altura: ${n}`,
  'block.magnets': 'Agujeros para imanes',
  'block.emboss': (mm) => `Relieve: ${mm}mm`,

  'label.heading': 'Etiqueta de texto',
  'label.enable': 'Mostrar etiqueta',
  'label.text': 'Texto de etiqueta',
  'label.above': 'Arriba',
  'label.below': 'Abajo',
  'label.color': 'Color de etiqueta',

  'palette.colors': (n) => `Colores: ${n}`,
  'palette.extracting': 'Extrayendo\u2026',

  'swatch.filamentColor': 'Color del filamento',
  'swatch.filamentName': 'Nombre del filamento',
  'swatch.enable': 'Activar',
  'swatch.skip': 'Omitir',
  'swatch.background': 'Fondo',
  'swatch.colorN': (i) => `Color ${i}`,

  'export.threeMf': 'Descargar 3MF',
  'export.stlZip': 'Descargar STL (ZIP)',

  'attribution.text':
    'Pictogramas de <a href="https://arasaac.org" target="_blank" rel="noopener">ARASAAC</a>, bajo licencia <a href="https://creativecommons.org/licenses/by-nc-sa/4.0/" target="_blank" rel="noopener">CC BY-NC-SA 4.0</a>.',
};

const ca: TranslationSet = {
  'app.backToSearch': '\u2190 Tornar a la cerca',
  'app.selectPictogram': 'Selecciona un pictograma per comen\u00e7ar',
  'app.buildingModel': 'Construint model\u2026',

  'search.placeholder': 'Cercar pictogrames\u2026',

  'grid.hint': 'Cerca un pictograma a dalt per comen\u00e7ar.',

  'block.heading': 'Ajustos del bloc',
  'block.type': 'Tipus:',
  'block.tile': 'Rajola',
  'block.bin': 'Calaix',
  'block.heightUnits': (n) => `Unitats d\u2019al\u00e7ada: ${n}`,
  'block.magnets': 'Forats per a imants',
  'block.emboss': (mm) => `Relleu: ${mm}mm`,

  'label.heading': 'Etiqueta de text',
  'label.enable': 'Mostra etiqueta',
  'label.text': 'Text de l\u2019etiqueta',
  'label.above': 'A dalt',
  'label.below': 'A baix',
  'label.color': 'Color de l\u2019etiqueta',

  'palette.colors': (n) => `Colors: ${n}`,
  'palette.extracting': 'Extraient\u2026',

  'swatch.filamentColor': 'Color del filament',
  'swatch.filamentName': 'Nom del filament',
  'swatch.enable': 'Activa',
  'swatch.skip': 'Omet',
  'swatch.background': 'Fons',
  'swatch.colorN': (i) => `Color ${i}`,

  'export.threeMf': 'Descarregar 3MF',
  'export.stlZip': 'Descarregar STL (ZIP)',

  'attribution.text':
    'Pictogrames d\u2019<a href="https://arasaac.org" target="_blank" rel="noopener">ARASAAC</a>, sota llic\u00e8ncia <a href="https://creativecommons.org/licenses/by-nc-sa/4.0/" target="_blank" rel="noopener">CC BY-NC-SA 4.0</a>.',
};

export const supportedLocales = ['en', 'es', 'ca'] as const;
export type Locale = (typeof supportedLocales)[number];

export const translations: Record<Locale, TranslationSet> = { en, es, ca };

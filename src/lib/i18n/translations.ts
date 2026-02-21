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

  // BlockConfig — pictogram mode
  'block.pictogramMode': string;
  'block.embossMode': string;
  'block.slotMode': string;

  // ExportPanel
  'export.threeMf': string;
  'export.stlZip': string;
  'export.stl': string;
  'export.printableImage': string;

  // Attribution
  'attribution.text': string;

  // Help
  'help.title': string;
  'help.search': string;
  'help.blockHeight': string;
  'help.magnets': string;
  'help.emboss': string;
  'help.label': string;
  'help.colors': string;
  'help.filament': string;
  'help.slot': string;
  'help.printable': string;
  'help.export': string;
  'help.close': string;
}

const en: TranslationSet = {
  'app.backToSearch': '\u2190 Back to search',
  'app.selectPictogram': 'Select a pictogram to begin',
  'app.buildingModel': 'Building model\u2026',

  'search.placeholder': 'Search pictograms\u2026',

  'grid.hint': 'Search for a pictogram above to get started.',

  'block.heading': 'Block Settings',
  'block.heightUnits': (n) => `Height units: ${n}`,
  'block.magnets': 'Magnet holes',
  'block.emboss': (mm) => `Emboss: ${mm}mm`,

  'block.pictogramMode': 'Pictogram:',
  'block.embossMode': 'Emboss',
  'block.slotMode': 'Slot',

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
  'export.stl': 'Download STL',
  'export.printableImage': 'Download printable image',

  'attribution.text':
    'Pictograms by <a href="https://arasaac.org" target="_blank" rel="noopener">ARASAAC</a>, licensed under <a href="https://creativecommons.org/licenses/by-nc-sa/4.0/" target="_blank" rel="noopener">CC BY-NC-SA 4.0</a>.',

  'help.title': 'How to Use',
  'help.search': 'Type a keyword to find pictograms from the ARASAAC library.',
  'help.blockHeight': 'Height in Gridfinity units (1 u = 7 mm).',
  'help.magnets': 'Add holes on the underside for 6 × 2 mm magnets.',
  'help.emboss': 'Emboss raises the pictogram above the surface for multi-color 3D printing.',
  'help.slot': 'Slot carves a pocket into the top surface for a printed pictogram card.',
  'help.printable': 'Download a print-ready PNG image sized to fit the slot.',
  'help.label': 'Emboss mode only. Add a text label above or below the pictogram.',
  'help.colors': 'Emboss mode only. Colors are extracted from the pictogram automatically.',
  'help.filament': 'Emboss mode only. Map each color to a filament for multi-color printing.',
  'help.export': 'Emboss: 3MF (multi-color) or STL ZIP (one file per color). Slot: STL + printable image.',
  'help.close': 'Close',
};

const es: TranslationSet = {
  'app.backToSearch': '\u2190 Volver a la b\u00fasqueda',
  'app.selectPictogram': 'Selecciona un pictograma para empezar',
  'app.buildingModel': 'Construyendo modelo\u2026',

  'search.placeholder': 'Buscar pictogramas\u2026',

  'grid.hint': 'Busca un pictograma arriba para empezar.',

  'block.heading': 'Ajustes del bloque',
  'block.heightUnits': (n) => `Unidades de altura: ${n}`,
  'block.magnets': 'Agujeros para imanes',
  'block.emboss': (mm) => `Relieve: ${mm}mm`,

  'block.pictogramMode': 'Pictograma:',
  'block.embossMode': 'Relieve',
  'block.slotMode': 'Ranura',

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
  'export.stl': 'Descargar STL',
  'export.printableImage': 'Descargar imagen imprimible',

  'attribution.text':
    'Pictogramas de <a href="https://arasaac.org" target="_blank" rel="noopener">ARASAAC</a>, bajo licencia <a href="https://creativecommons.org/licenses/by-nc-sa/4.0/" target="_blank" rel="noopener">CC BY-NC-SA 4.0</a>.',

  'help.title': 'Cómo usar',
  'help.search': 'Escribe una palabra clave para buscar pictogramas en la biblioteca ARASAAC.',
  'help.blockHeight': 'Altura en unidades Gridfinity (1 u = 7 mm).',
  'help.magnets': 'Añade agujeros en la base para imanes de 6 × 2 mm.',
  'help.emboss': 'Relieve eleva el pictograma sobre la superficie para impresión 3D multicolor.',
  'help.slot': 'Ranura crea un hueco en la superficie para insertar una tarjeta impresa.',
  'help.printable': 'Descarga una imagen PNG lista para imprimir del tamaño de la ranura.',
  'help.label': 'Solo en modo relieve. Añade una etiqueta de texto encima o debajo del pictograma.',
  'help.colors': 'Solo en modo relieve. Los colores se extraen del pictograma automáticamente.',
  'help.filament': 'Solo en modo relieve. Asigna cada color a un filamento para impresión multicolor.',
  'help.export': 'Relieve: 3MF (multicolor) o STL ZIP (un archivo por color). Ranura: STL + imagen imprimible.',
  'help.close': 'Cerrar',
};

const ca: TranslationSet = {
  'app.backToSearch': '\u2190 Tornar a la cerca',
  'app.selectPictogram': 'Selecciona un pictograma per comen\u00e7ar',
  'app.buildingModel': 'Construint model\u2026',

  'search.placeholder': 'Cercar pictogrames\u2026',

  'grid.hint': 'Cerca un pictograma a dalt per comen\u00e7ar.',

  'block.heading': 'Ajustos del bloc',
  'block.heightUnits': (n) => `Unitats d\u2019al\u00e7ada: ${n}`,
  'block.magnets': 'Forats per a imants',
  'block.emboss': (mm) => `Relleu: ${mm}mm`,

  'block.pictogramMode': 'Pictograma:',
  'block.embossMode': 'Relleu',
  'block.slotMode': 'Ranura',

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
  'export.stl': 'Descarregar STL',
  'export.printableImage': 'Descarregar imatge imprimible',

  'attribution.text':
    'Pictogrames d\u2019<a href="https://arasaac.org" target="_blank" rel="noopener">ARASAAC</a>, sota llic\u00e8ncia <a href="https://creativecommons.org/licenses/by-nc-sa/4.0/" target="_blank" rel="noopener">CC BY-NC-SA 4.0</a>.',

  'help.title': 'Com fer servir',
  'help.search': 'Escriu una paraula clau per cercar pictogrames a la biblioteca ARASAAC.',
  'help.blockHeight': 'Alçada en unitats Gridfinity (1 u = 7 mm).',
  'help.magnets': 'Afegeix forats a la base per a imants de 6 × 2 mm.',
  'help.emboss': 'Relleu eleva el pictograma sobre la superfície per a impressió 3D multicolor.',
  'help.slot': 'Ranura crea un forat a la superfície per inserir una targeta impresa.',
  'help.printable': 'Descarrega una imatge PNG preparada per imprimir de la mida de la ranura.',
  'help.label': 'Només en mode relleu. Afegeix una etiqueta de text a sobre o a sota del pictograma.',
  'help.colors': 'Només en mode relleu. Els colors s\u2019extreuen del pictograma automàticament.',
  'help.filament': 'Només en mode relleu. Assigna cada color a un filament per a impressió multicolor.',
  'help.export': 'Relleu: 3MF (multicolor) o STL ZIP (un fitxer per color). Ranura: STL + imatge imprimible.',
  'help.close': 'Tanca',
};

export const supportedLocales = ['en', 'es', 'ca'] as const;
export type Locale = (typeof supportedLocales)[number];

export const translations: Record<Locale, TranslationSet> = { en, es, ca };

import type { Cancion } from '../types/cancion';

const SECTION_LABEL_REGEX = /^\[[^\]]+\]\s*$/;

/**
 * Divide la letra en estrofas limpias.
 * Si `includeSectionLabels` es false, omite líneas tipo [Verso 1], [Coro], [Puente].
 */
export function parseEstrofas(letra: string, includeSectionLabels = false): string[] {
  const normalized = letra.replace(/\r\n/g, '\n').trim();
  if (!normalized) return [];

  const rawBlocks = normalized.split(/\n\s*\n+/);
  const stanzas: string[] = [];

  for (const block of rawBlocks) {
    const lines = block
      .split('\n')
      .map((line) => line.trim())
      .filter((line) => {
        if (!line) return false;
        if (!includeSectionLabels && SECTION_LABEL_REGEX.test(line)) {
          return false;
        }
        return true;
      });

    if (lines.length > 0) {
      stanzas.push(lines.join('\n'));
    }
  }

  return stanzas;
}

/**
 * Formatea la alabanza para ProPresenter 7:
 * - Todo en MAYÚSCULAS.
 * - Cada estrofa separada exactamente por una línea en blanco (\n\n).
 */
export function formatForProPresenter(letra: string, includeSectionLabels = false): string {
  const stanzas = parseEstrofas(letra, includeSectionLabels);
  return stanzas.map((stanza) => stanza.toUpperCase()).join('\n\n');
}

/**
 * Genera el nombre de archivo seguro para exportar en Bloc de Notas (.txt).
 */
export function buildTxtFilename(titulo: string): string {
  const clean = titulo
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-zA-Z0-9\s-]/g, '')
    .trim()
    .replace(/\s+/g, '_')
    .toUpperCase();

  return `${clean || 'ALABANZA'}_PROPRESENTER.txt`;
}

/**
 * Descarga el archivo .txt listo para importar o pegar en ProPresenter 7.
 */
export function downloadProPresenterTxt(
  cancion: Cancion,
  includeSectionLabels = false
): void {
  const contenido = formatForProPresenter(cancion.letra, includeSectionLabels);
  const blob = new Blob([contenido], { type: 'text/plain;charset=utf-8' });
  const url = URL.createObjectURL(blob);

  const link = document.createElement('a');
  link.href = url;
  link.download = buildTxtFilename(cancion.titulo);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

/**
 * Construye una URL de búsqueda directa en YouTube con el título y autor de la alabanza.
 */
export function buildYouTubeSearchUrl(titulo: string, artista?: string): string {
  const query = [titulo.trim(), artista?.trim()].filter(Boolean).join(' ');
  return `https://www.youtube.com/results?search_query=${encodeURIComponent(query)}`;
}

/**
 * Normaliza texto para búsquedas sin distinguir mayúsculas ni acentos.
 */
export function normalizeSearchText(value: string): string {
  return value
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .trim();
}

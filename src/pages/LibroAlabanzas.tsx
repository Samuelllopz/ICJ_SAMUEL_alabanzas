import React, { useState, useEffect, useMemo } from 'react';
import {
  Search,
  Music,
  PlayCircle,
  ExternalLink,
  Download,
  Copy,
  Check,
  Plus,
  Pencil,
  Trash2,
  Eye,
  FileText,
  Sparkles,
  BookOpen,
  X,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { supabase, isSupabaseConfigured } from '../lib/supabaseClient';
import { repertorioBase } from '../data/repertorioBase';
import {
  parseEstrofas,
  formatForProPresenter,
  downloadProPresenterTxt,
  buildYouTubeSearchUrl,
  normalizeSearchText,
} from '../lib/propresenterExport';
import type { Cancion, CategoriaAlabanza } from '../types/cancion';
import CancionModal from '../components/CancionModal';
import './LibroAlabanzas.css';

const STORAGE_ALABANZAS_KEY = 'icj-alabanzas-repertorio';
const STORAGE_YT_MAP_KEY = 'icj-alabanzas-youtube-links';

const CATEGORIAS: Array<'Todas' | CategoriaAlabanza> = [
  'Todas',
  'Adoración',
  'Júbilo',
  'Especial',
];

function loadLocalYoutubeMap(): Record<string, string> {
  try {
    const raw = localStorage.getItem(STORAGE_YT_MAP_KEY);
    return raw ? JSON.parse(raw) : {};
  } catch {
    return {};
  }
}

function saveLocalYoutubeLink(id: string | number, url: string) {
  try {
    const map = loadLocalYoutubeMap();
    if (url) {
      map[String(id)] = url;
    } else {
      delete map[String(id)];
    }
    localStorage.setItem(STORAGE_YT_MAP_KEY, JSON.stringify(map));
  } catch {
    // ignore
  }
}

const LibroAlabanzas: React.FC = () => {
  const { isAdmin } = useAuth();
  const [canciones, setCanciones] = useState<Cancion[]>([]);
  const [cargando, setCargando] = useState(true);
  const [usandoSupabase, setUsandoSupabase] = useState(false);

  const [busqueda, setBusqueda] = useState('');
  const [busquedaFocus, setBusquedaFocus] = useState(false);
  const [filtroCategoria, setFiltroCategoria] = useState<'Todas' | CategoriaAlabanza>('Todas');
  const [cancionSeleccionada, setCancionSeleccionada] = useState<Cancion | null>(null);

  // Opciones de ProPresenter 7
  const [vistaProPresenter, setVistaProPresenter] = useState(false);
  const [incluirEtiquetas, setIncluirEtiquetas] = useState(false);
  const [copiado, setCopiado] = useState(false);
  const [avisoSql, setAvisoSql] = useState<string | null>(null);

  // Modales Admin
  const [modalMode, setModalMode] = useState<'create' | 'edit' | null>(null);

  const cargarCanciones = async () => {
    setCargando(true);
    const ytMap = loadLocalYoutubeMap();

    if (isSupabaseConfigured) {
      try {
        const { data, error } = await supabase
          .from('alabanzas')
          .select('*')
          .order('created_at', { ascending: false });

        if (!error && Array.isArray(data) && data.length > 0) {
          const mapeadas: Cancion[] = data.map((item: Record<string, unknown>) => ({
            id: item.id as string | number,
            titulo: String(item.titulo || ''),
            artista: String(item.artista || 'Autor Desconocido'),
            tono: String(item.tono || 'G (Sol Mayor)'),
            tiempo: String(item.tiempo || '4/4'),
            categoria: (item.categoria as CategoriaAlabanza) || 'Adoración',
            letra: String(item.letra || ''),
            youtube_url:
              typeof item.youtube_url === 'string' && item.youtube_url.trim()
                ? item.youtube_url.trim()
                : ytMap[String(item.id)] || '',
            esPersonalizada: true,
          }));
          setCanciones(mapeadas);
          setCancionSeleccionada((prev) =>
            prev ? mapeadas.find((c) => c.id === prev.id) ?? mapeadas[0] : mapeadas[0]
          );
          setUsandoSupabase(true);
          setCargando(false);
          return;
        }
      } catch (err) {
        console.warn('Error cargando de Supabase:', err);
      }
    }

    // Fallback a localStorage o repertorio base
    try {
      const saved = localStorage.getItem(STORAGE_ALABANZAS_KEY);
      if (saved) {
        const parsed: Cancion[] = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) {
          setCanciones(parsed);
          setCancionSeleccionada(parsed[0]);
          setCargando(false);
          return;
        }
      }
    } catch {
      // ignore
    }

    setCanciones(repertorioBase);
    setCancionSeleccionada(repertorioBase[0]);
    setCargando(false);
  };

  useEffect(() => {
    cargarCanciones();
  }, []);

  // Filtrado inteligente (título, autor, tono o fragmento de la letra)
  const cancionesFiltradas = useMemo(() => {
    const q = normalizeSearchText(busqueda);
    return canciones.filter((c) => {
      const matchCat = filtroCategoria === 'Todas' || c.categoria === filtroCategoria;
      if (!matchCat) return false;
      if (!q) return true;

      return (
        normalizeSearchText(c.titulo).includes(q) ||
        normalizeSearchText(c.artista).includes(q) ||
        normalizeSearchText(c.tono).includes(q) ||
        normalizeSearchText(c.letra).includes(q)
      );
    });
  }, [canciones, busqueda, filtroCategoria]);

  const estrofasActuales = useMemo(() => {
    if (!cancionSeleccionada) return [];
    return parseEstrofas(cancionSeleccionada.letra, incluirEtiquetas);
  }, [cancionSeleccionada, incluirEtiquetas]);

  const handleCopiarProPresenter = async () => {
    if (!cancionSeleccionada) return;
    const texto = formatForProPresenter(cancionSeleccionada.letra, incluirEtiquetas);
    try {
      await navigator.clipboard.writeText(texto);
      setCopiado(true);
      setTimeout(() => setCopiado(false), 2200);
    } catch {
      alert('No se pudo copiar automáticamente. Usa el botón de Exportar .TXT.');
    }
  };

  const handleExportarTxt = () => {
    if (!cancionSeleccionada) return;
    downloadProPresenterTxt(cancionSeleccionada, incluirEtiquetas);
  };

  const handleGuardarCancion = async (values: {
    titulo: string;
    artista: string;
    tono: string;
    tiempo: string;
    categoria: CategoriaAlabanza;
    youtube_url: string;
    letra: string;
  }) => {
    if (modalMode === 'create') {
      const nuevoId =
        typeof crypto !== 'undefined' && crypto.randomUUID
          ? crypto.randomUUID()
          : `alabanza-${Date.now()}`;

      const payloadBase = {
        id: nuevoId,
        titulo: values.titulo,
        artista: values.artista,
        tono: values.tono,
        tiempo: values.tiempo,
        categoria: values.categoria,
        letra: values.letra,
      };

      let guardadoEnNube = false;

      if (isSupabaseConfigured) {
        const { data, error } = await supabase
          .from('alabanzas')
          .insert([{ ...payloadBase, youtube_url: values.youtube_url || null }])
          .select();

        if (!error && data?.[0]) {
          guardadoEnNube = true;
        } else if (error && error.message.toLowerCase().includes('youtube_url')) {
          // Si la columna youtube_url aún no existe en Supabase, guardar sin ella y avisar
          const retry = await supabase.from('alabanzas').insert([payloadBase]).select();
          if (!retry.error && retry.data?.[0]) {
            guardadoEnNube = true;
            if (values.youtube_url) {
              saveLocalYoutubeLink(nuevoId, values.youtube_url);
              setAvisoSql(
                'La canción se guardó en Supabase, pero falta la columna youtube_url en la nube. Ejecuta en Supabase SQL Editor: ALTER TABLE alabanzas ADD COLUMN IF NOT EXISTS youtube_url text;'
              );
            }
          }
        }
      }

      const nueva: Cancion = {
        ...payloadBase,
        youtube_url: values.youtube_url,
        esPersonalizada: true,
      };
      const actualizadas = [nueva, ...canciones];
      setCanciones(actualizadas);
      setCancionSeleccionada(nueva);
      if (!guardadoEnNube) {
        localStorage.setItem(STORAGE_ALABANZAS_KEY, JSON.stringify(actualizadas));
      }
      setModalMode(null);
      return;
    }

    if (modalMode === 'edit' && cancionSeleccionada) {
      const updateBase = {
        titulo: values.titulo,
        artista: values.artista,
        tono: values.tono,
        tiempo: values.tiempo,
        categoria: values.categoria,
        letra: values.letra,
      };

      if (isSupabaseConfigured && cancionSeleccionada.esPersonalizada) {
        const { error } = await supabase
          .from('alabanzas')
          .update({ ...updateBase, youtube_url: values.youtube_url || null })
          .eq('id', cancionSeleccionada.id);

        if (error && error.message.toLowerCase().includes('youtube_url')) {
          await supabase.from('alabanzas').update(updateBase).eq('id', cancionSeleccionada.id);
          saveLocalYoutubeLink(cancionSeleccionada.id, values.youtube_url);
          if (values.youtube_url) {
            setAvisoSql(
              'Cambios guardados. Para sincronizar los links de YouTube en la nube ejecuta en Supabase: ALTER TABLE alabanzas ADD COLUMN IF NOT EXISTS youtube_url text;'
            );
          }
        }
      }

      const editada: Cancion = {
        ...cancionSeleccionada,
        ...updateBase,
        youtube_url: values.youtube_url,
      };
      const actualizadas = canciones.map((c) => (c.id === editada.id ? editada : c));
      setCanciones(actualizadas);
      setCancionSeleccionada(editada);
      localStorage.setItem(STORAGE_ALABANZAS_KEY, JSON.stringify(actualizadas));
      setModalMode(null);
    }
  };

  const handleEliminarCancion = async () => {
    if (!cancionSeleccionada || !isAdmin) return;
    const confirmar = window.confirm(
      `¿Seguro que deseas eliminar "${cancionSeleccionada.titulo}" del repertorio?`
    );
    if (!confirmar) return;

    if (isSupabaseConfigured && cancionSeleccionada.esPersonalizada) {
      await supabase.from('alabanzas').delete().eq('id', cancionSeleccionada.id);
    }

    const restantes = canciones.filter((c) => c.id !== cancionSeleccionada.id);
    setCanciones(restantes);
    setCancionSeleccionada(restantes[0] ?? null);
    localStorage.setItem(STORAGE_ALABANZAS_KEY, JSON.stringify(restantes));
  };

  return (
    <main className="libro-wrapper">
      {/* Cabecera de Búsqueda tipo Libro de Alabanzas */}
      <section className="libro-hero">
        <div className="libro-hero-inner">
          <div className="hero-badge">
            <BookOpen size={14} />
            <span>Repertorio Oficial • {usandoSupabase ? 'Conectado a Supabase' : 'Modo Local'}</span>
          </div>
          <h1>
            Encuentra y exporta cada <span>Alabanza</span>
          </h1>
          <p>
            Escribe el nombre, una frase de la letra o el autor. Exporta al instante en formato{' '}
            <strong>.TXT en MAYÚSCULAS</strong> separado por estrofas para{' '}
            <strong>ProPresenter 7</strong>.
          </p>

          {/* Barra de búsqueda inteligente con desplegable */}
          <div className="search-box-container">
            <div className="search-input-wrap">
              <Search size={20} className="search-icon" />
              <input
                type="text"
                value={busqueda}
                onFocus={() => setBusquedaFocus(true)}
                onBlur={() => setTimeout(() => setBusquedaFocus(false), 180)}
                onChange={(e) => setBusqueda(e.target.value)}
                placeholder="Buscar alabanza por título, autor, tono o parte de la letra..."
                aria-label="Buscar alabanza"
              />
              {busqueda && (
                <button
                  type="button"
                  className="clear-search-btn"
                  onClick={() => setBusqueda('')}
                  aria-label="Limpiar búsqueda"
                >
                  <X size={16} />
                </button>
              )}
              {busqueda.trim() && (
                <a
                  href={buildYouTubeSearchUrl(busqueda)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="yt-quick-search"
                  title="Buscar esta frase en YouTube"
                >
                  <PlayCircle size={16} />
                  <span>Buscar en YouTube</span>
                </a>
              )}
            </div>

            {/* Desplegable de coincidencias rápidas */}
            {busquedaFocus && busqueda.trim().length > 0 && (
              <div className="search-dropdown">
                {cancionesFiltradas.length > 0 ? (
                  cancionesFiltradas.slice(0, 6).map((c) => (
                    <button
                      key={c.id}
                      type="button"
                      className="search-dropdown-item"
                      onMouseDown={() => {
                        setCancionSeleccionada(c);
                        setBusquedaFocus(false);
                      }}
                    >
                      <Music size={16} className="dropdown-music-icon" />
                      <div className="dropdown-text">
                        <strong>{c.titulo}</strong>
                        <span>
                          {c.artista} • {c.tono}
                        </span>
                      </div>
                      <span className="dropdown-cat">{c.categoria}</span>
                    </button>
                  ))
                ) : (
                  <div className="search-dropdown-empty">
                    <span>No hay coincidencias en el libro para "{busqueda}".</span>
                    <a
                      href={buildYouTubeSearchUrl(busqueda)}
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      Buscar "{busqueda}" en YouTube <ExternalLink size={13} />
                    </a>
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Filtros y botón Admin */}
          <div className="hero-controls-row">
            <div className="category-pills">
              {CATEGORIAS.map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setFiltroCategoria(cat)}
                  className={`cat-pill ${filtroCategoria === cat ? 'active' : ''}`}
                >
                  {cat}
                </button>
              ))}
            </div>

            {isAdmin && (
              <button
                type="button"
                className="btn-add-song"
                onClick={() => setModalMode('create')}
              >
                <Plus size={16} />
                <span>Agregar Alabanza</span>
              </button>
            )}
          </div>
        </div>
      </section>

      {avisoSql && (
        <div className="sql-notice">
          <span>{avisoSql}</span>
          <button type="button" onClick={() => setAvisoSql(null)} aria-label="Cerrar aviso">
            <X size={15} />
          </button>
        </div>
      )}

      {/* Contenido Principal: Índice del Libro + Visor */}
      <section className="libro-workspace">
        {/* Columna Izquierda: Lista del Libro */}
        <aside className="libro-sidebar">
          <div className="sidebar-header">
            <h2>Índice ({cancionesFiltradas.length})</h2>
          </div>

          <div className="sidebar-list">
            {cargando ? (
              <div className="sidebar-empty">Cargando repertorio...</div>
            ) : cancionesFiltradas.length === 0 ? (
              <div className="sidebar-empty">
                No se encontraron alabanzas con ese filtro.
              </div>
            ) : (
              cancionesFiltradas.map((cancion) => {
                const activa = cancionSeleccionada?.id === cancion.id;
                return (
                  <button
                    key={cancion.id}
                    type="button"
                    onClick={() => setCancionSeleccionada(cancion)}
                    className={`song-list-item ${activa ? 'active' : ''}`}
                  >
                    <div className="song-item-top">
                      <span className="song-item-title">{cancion.titulo}</span>
                      <span className="song-item-tone">{cancion.tono.split(' ')[0]}</span>
                    </div>
                    <div className="song-item-meta">
                      <span>{cancion.artista}</span>
                      <span className="song-item-cat">{cancion.categoria}</span>
                    </div>
                  </button>
                );
              })
            )}
          </div>
        </aside>

        {/* Columna Derecha: Visor de Alabanza */}
        <div className="libro-viewer">
          {cancionSeleccionada ? (
            <>
              {/* Cabecera con Título, Autor y YouTube */}
              <div className="viewer-header-card">
                <div className="viewer-title-area">
                  <div className="viewer-badges">
                    <span className="badge-accent">{cancionSeleccionada.categoria}</span>
                    <span className="badge-neutral">Tono: {cancionSeleccionada.tono}</span>
                    <span className="badge-neutral">{cancionSeleccionada.tiempo}</span>
                  </div>

                  <h2 className="viewer-song-title">{cancionSeleccionada.titulo}</h2>
                  <p className="viewer-song-author">
                    Autor / Ministerio: <strong>{cancionSeleccionada.artista}</strong>
                  </p>
                </div>

                {/* Espacio de YouTube (Video oficial + Búsqueda directa) */}
                <div className="viewer-youtube-bar">
                  {cancionSeleccionada.youtube_url ? (
                    <a
                      href={cancionSeleccionada.youtube_url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="btn-yt-official"
                    >
                      <PlayCircle size={18} />
                      <span>Ver Video Oficial en YouTube</span>
                      <ExternalLink size={14} />
                    </a>
                  ) : (
                    <span className="yt-no-link">Sin enlace oficial guardado</span>
                  )}

                  <a
                    href={buildYouTubeSearchUrl(
                      cancionSeleccionada.titulo,
                      cancionSeleccionada.artista
                    )}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="btn-yt-search"
                  >
                    <Search size={15} />
                    <span>Buscar en YouTube</span>
                    <ExternalLink size={13} />
                  </a>

                  {isAdmin && (
                    <div className="admin-song-actions">
                      <button
                        type="button"
                        className="btn-icon-action"
                        onClick={() => setModalMode('edit')}
                        title="Editar alabanza"
                      >
                        <Pencil size={15} />
                      </button>
                      <button
                        type="button"
                        className="btn-icon-action danger"
                        onClick={handleEliminarCancion}
                        title="Eliminar alabanza"
                      >
                        <Trash2 size={15} />
                      </button>
                    </div>
                  )}
                </div>
              </div>

              {/* Barra de herramientas ProPresenter 7 */}
              <div className="propresenter-toolbar">
                <div className="toolbar-left">
                  <button
                    type="button"
                    className="btn-export-txt"
                    onClick={handleExportarTxt}
                  >
                    <Download size={17} />
                    <span>Exportar .TXT para ProPresenter</span>
                  </button>

                  <button
                    type="button"
                    className="btn-copy-pro"
                    onClick={handleCopiarProPresenter}
                  >
                    {copiado ? <Check size={16} /> : <Copy size={16} />}
                    <span>{copiado ? '¡Copiado en MAYÚSCULAS!' : 'Copiar para ProPresenter'}</span>
                  </button>
                </div>

                <div className="toolbar-right">
                  <button
                    type="button"
                    className={`toggle-chip ${vistaProPresenter ? 'active' : ''}`}
                    onClick={() => setVistaProPresenter((v) => !v)}
                    title="Previsualizar cómo quedará en ProPresenter (en MAYÚSCULAS)"
                  >
                    <Eye size={15} />
                    <span>Vista ProPresenter (MAYÚSCULAS)</span>
                  </button>

                  <label className="checkbox-chip">
                    <input
                      type="checkbox"
                      checked={incluirEtiquetas}
                      onChange={(e) => setIncluirEtiquetas(e.target.checked)}
                    />
                    <span>Incluir [Verso] / [Coro]</span>
                  </label>
                </div>
              </div>

              {/* Cuerpo de la Letra por Estrofas / Diapositivas */}
              <div className="lyrics-container">
                <div className="lyrics-info-strip">
                  <FileText size={15} />
                  <span>
                    {estrofasActuales.length}{' '}
                    {estrofasActuales.length === 1 ? 'estrofa / diapositiva' : 'estrofas / diapositivas'}{' '}
                    listas para importar (1 línea en blanco entre cada bloque)
                  </span>
                </div>

                {vistaProPresenter ? (
                  <pre className="propresenter-preview-box">
                    {formatForProPresenter(cancionSeleccionada.letra, incluirEtiquetas)}
                  </pre>
                ) : (
                  <div className="stanzas-grid">
                    {estrofasActuales.map((estrofa, idx) => (
                      <div key={idx} className="stanza-card">
                        <div className="stanza-label">
                          <Sparkles size={12} />
                          <span>Diapositiva {idx + 1}</span>
                        </div>
                        <p className="stanza-text">{estrofa}</p>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </>
          ) : (
            <div className="viewer-empty">
              <Music size={42} />
              <h3>Selecciona una alabanza del libro</h3>
              <p>Usa el buscador superior para encontrar cualquier canto por nombre, letra o autor.</p>
            </div>
          )}
        </div>
      </section>

      {modalMode && (
        <CancionModal
          mode={modalMode}
          initialData={modalMode === 'edit' ? cancionSeleccionada : null}
          onSave={handleGuardarCancion}
          onClose={() => setModalMode(null)}
        />
      )}
    </main>
  );
};

export default LibroAlabanzas;

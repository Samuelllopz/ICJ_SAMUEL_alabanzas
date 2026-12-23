import React, { useState } from 'react';
import { X, Music, PlayCircle } from 'lucide-react';
import type { Cancion, CategoriaAlabanza } from '../types/cancion';
import './LoginModal.css';

interface CancionFormValues {
  titulo: string;
  artista: string;
  tono: string;
  tiempo: string;
  categoria: CategoriaAlabanza;
  youtube_url: string;
  letra: string;
}

interface CancionModalProps {
  mode: 'create' | 'edit';
  initialData?: Cancion | null;
  onSave: (values: CancionFormValues) => Promise<void>;
  onClose: () => void;
}

const CancionModal: React.FC<CancionModalProps> = ({
  mode,
  initialData,
  onSave,
  onClose,
}) => {
  const [titulo, setTitulo] = useState(initialData?.titulo ?? '');
  const [artista, setArtista] = useState(initialData?.artista ?? '');
  const [tono, setTono] = useState(initialData?.tono ?? 'G (Sol Mayor)');
  const [tiempo, setTiempo] = useState(initialData?.tiempo ?? '70 BPM - 4/4');
  const [categoria, setCategoria] = useState<CategoriaAlabanza>(
    initialData?.categoria ?? 'Adoración'
  );
  const [youtubeUrl, setYoutubeUrl] = useState(initialData?.youtube_url ?? '');
  const [letra, setLetra] = useState(initialData?.letra ?? '');
  const [guardando, setGuardando] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!titulo.trim() || !letra.trim()) return;
    setGuardando(true);
    try {
      await onSave({
        titulo: titulo.trim(),
        artista: artista.trim() || 'Autor Desconocido',
        tono: tono.trim() || 'C (Do Mayor)',
        tiempo: tiempo.trim() || '4/4',
        categoria,
        youtube_url: youtubeUrl.trim(),
        letra: letra.trim(),
      });
    } finally {
      setGuardando(false);
    }
  };

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal-box modal-wide" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <div className="modal-title-group">
            <Music size={18} style={{ color: 'var(--accent)' }} />
            <h3>{mode === 'create' ? 'Nueva Alabanza' : 'Editar Alabanza'}</h3>
          </div>
          <button type="button" className="modal-close" onClick={onClose} aria-label="Cerrar">
            <X size={18} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="modal-form">
          <div className="form-grid-2">
            <label>
              Nombre de la Alabanza *
              <input
                type="text"
                value={titulo}
                onChange={(e) => setTitulo(e.target.value)}
                placeholder="Ej. La Bondad de Dios"
                required
                autoFocus
              />
            </label>

            <label>
              Autor / Banda *
              <input
                type="text"
                value={artista}
                onChange={(e) => setArtista(e.target.value)}
                placeholder="Ej. Bethel Music / Miel San Marcos"
                required
              />
            </label>
          </div>

          <label>
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
              <PlayCircle size={15} style={{ color: 'var(--youtube-red)' }} />
              Link al Video Oficial en YouTube (opcional)
            </span>
            <input
              type="url"
              value={youtubeUrl}
              onChange={(e) => setYoutubeUrl(e.target.value)}
              placeholder="https://www.youtube.com/watch?v=..."
            />
          </label>

          <div className="form-grid-2">
            <label>
              Categoría
              <select
                value={categoria}
                onChange={(e) => setCategoria(e.target.value as CategoriaAlabanza)}
              >
                <option value="Adoración">Adoración</option>
                <option value="Júbilo">Júbilo</option>
                <option value="Especial">Especial</option>
              </select>
            </label>

            <label>
              Tono Musical
              <input
                type="text"
                value={tono}
                onChange={(e) => setTono(e.target.value)}
                placeholder="Ej. G (Sol Mayor)"
              />
            </label>
          </div>

          <label>
            Tiempo / Compás
            <input
              type="text"
              value={tiempo}
              onChange={(e) => setTiempo(e.target.value)}
              placeholder="Ej. 68 BPM - 4/4"
            />
          </label>

          <label>
            Letra de la Alabanza *
            <span className="form-hint">
              Separa cada estrofa con una línea en blanco. Al exportar a ProPresenter (.txt), todo se convertirá a MAYÚSCULAS automáticamente.
            </span>
            <textarea
              rows={10}
              value={letra}
              onChange={(e) => setLetra(e.target.value)}
              placeholder={`[Verso 1]\nPrimera línea de la estrofa\nSegunda línea...\n\n[Coro]\nPrimera línea del coro...`}
              required
            />
          </label>

          <div className="modal-actions">
            <button type="button" className="btn-secondary" onClick={onClose}>
              Cancelar
            </button>
            <button type="submit" className="btn-primary" disabled={guardando}>
              {guardando ? 'Guardando...' : mode === 'create' ? 'Guardar Alabanza' : 'Actualizar'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default CancionModal;

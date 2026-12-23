export type CategoriaAlabanza = 'Adoración' | 'Júbilo' | 'Especial';

export interface Cancion {
  id: string | number;
  titulo: string;
  artista: string;
  tono: string;
  tiempo: string;
  categoria: CategoriaAlabanza;
  letra: string;
  youtube_url?: string;
  esPersonalizada?: boolean;
}

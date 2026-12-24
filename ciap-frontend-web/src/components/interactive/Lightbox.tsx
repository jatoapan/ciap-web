import { ChevronLeft, ChevronRight, X } from 'lucide-react';
import { useEffect, useRef, useState, type KeyboardEvent, type PointerEvent } from 'react';
import './lightbox.css';

export interface LightboxAlbum {
  slug: string;
  title: string;
  photos: { src: string; width: number; height: number; alt: string; credit: string }[];
  /** Página relacionada, p. ej. el evento del álbum. */
  link?: { href: string; label: string };
}

const buttonClass =
  'transition-control grid size-12 place-items-center rounded-full border border-border-control bg-surface-2 text-text-strong hover:bg-bg active:scale-[0.97]';

/** Distancia (px) o velocidad (px/ms) a partir de la cual un gesto cambia de foto. */
const SWIPE_DISTANCE = 60;
const SWIPE_VELOCITY = 0.3;

/**
 * Visor de fotos. Lo abren los enlaces `[data-album]` (con `data-index`, en esa foto)
 * y la dirección `#album`. `<dialog>` aporta foco atrapado, Escape y devolución del foco.
 */
export default function Lightbox({ albums }: { albums: LightboxAlbum[] }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [slug, setSlug] = useState<string>();
  const [index, setIndex] = useState(0);
  /** Con teclado la foto cambia al instante. */
  const [fade, setFade] = useState(false);
  const swipe = useRef<{ id: number; x: number; time: number } | null>(null);
  const album = albums.find((item) => item.slug === slug);
  const photo = album?.photos[index];
  const total = album?.photos.length ?? 0;

  useEffect(() => {
    const open = (next: string, at = 0) => {
      if (!albums.some((item) => item.slug === next)) return;
      setSlug(next);
      setIndex(at);
      setFade(false);
      if (!dialog.current?.open) dialog.current?.showModal();
    };
    const onHash = () => open(location.hash.slice(1));
    const onClick = (event: MouseEvent) => {
      if (event.metaKey || event.ctrlKey || event.shiftKey || !(event.target instanceof Element)) return;
      const link = event.target.closest<HTMLElement>('a[data-album]');
      if (!link) return;
      event.preventDefault();
      history.replaceState(history.state, '', `#${link.dataset['album']}`);
      open(link.dataset['album'] ?? '', Number(link.dataset['index'] ?? 0));
    };
    onHash();
    window.addEventListener('hashchange', onHash);
    document.addEventListener('click', onClick);
    return () => {
      window.removeEventListener('hashchange', onHash);
      document.removeEventListener('click', onClick);
    };
  }, [albums]);

  // Las fotos vecinas se piden antes para que el cambio no deje un hueco.
  useEffect(() => {
    if (!album) return;
    for (const step of [1, -1]) {
      const next = album.photos[(index + step + total) % total];
      if (next) new Image().src = next.src;
    }
  }, [album, index, total]);

  const move = (step: number, withPointer = true) => {
    setFade(withPointer);
    setIndex((value) => (value + step + total) % total);
  };

  // En táctil la foto sigue al dedo; con una sola foto, ofrece resistencia.
  const onPointerDown = (event: PointerEvent<HTMLImageElement>) => {
    if (event.pointerType === 'mouse' || !event.isPrimary) return;
    swipe.current = { id: event.pointerId, x: event.clientX, time: event.timeStamp };
    event.currentTarget.setPointerCapture(event.pointerId);
    event.currentTarget.style.transition = 'none';
  };
  const onPointerMove = (event: PointerEvent<HTMLImageElement>) => {
    if (swipe.current?.id !== event.pointerId) return;
    const distance = (event.clientX - swipe.current.x) * (total > 1 ? 1 : 0.2);
    event.currentTarget.style.transform = `translateX(${distance}px)`;
  };
  const onPointerEnd = (event: PointerEvent<HTMLImageElement>) => {
    const start = swipe.current;
    if (start?.id !== event.pointerId) return;
    swipe.current = null;
    event.currentTarget.style.transition = '';
    event.currentTarget.style.transform = '';
    const distance = event.clientX - start.x;
    const velocity = Math.abs(distance) / Math.max(event.timeStamp - start.time, 1);
    const enough =
      Math.abs(distance) > SWIPE_DISTANCE || (Math.abs(distance) > 10 && velocity > SWIPE_VELOCITY);
    if (event.type === 'pointerup' && total > 1 && enough) move(distance < 0 ? 1 : -1);
  };
  const onKeyDown = (event: KeyboardEvent) => {
    if (total < 2) return;
    if (event.key === 'ArrowRight') move(1, false);
    else if (event.key === 'ArrowLeft') move(-1, false);
    else return;
    event.preventDefault();
  };

  return (
    <dialog
      ref={dialog}
      aria-label={album ? `${total > 1 ? 'Álbum' : 'Foto'}: ${album.title}` : 'Fotos'}
      onKeyDown={onKeyDown}
      onClose={() => history.replaceState(history.state, '', location.pathname + location.search)}
      onClick={(event) => event.target === event.currentTarget && dialog.current?.close()}
      className="lightbox m-0 h-dvh max-h-none w-full max-w-none bg-bg/95 p-0 text-text"
    >
      {album && photo && (
        <div className="grid h-full grid-rows-[auto_minmax(0,1fr)_auto] gap-3 p-3 sm:gap-4 sm:p-6">
          <div className="flex items-center justify-between gap-4">
            <p className="font-semibold text-text-strong">{album.title}</p>
            <button type="button" aria-label="Cerrar" onClick={() => dialog.current?.close()} className={buttonClass}>
              <X size={24} strokeWidth={1.5} aria-hidden="true" />
            </button>
          </div>
          <img
            key={photo.src}
            src={photo.src}
            width={photo.width}
            height={photo.height}
            alt={photo.alt}
            draggable={false}
            onPointerDown={onPointerDown}
            onPointerMove={onPointerMove}
            onPointerUp={onPointerEnd}
            onPointerCancel={onPointerEnd}
            data-fade={fade || undefined}
            style={{ maxWidth: `min(100%, ${Math.round(photo.width * 1.8)}px)`, maxHeight: `min(100%, ${Math.round(photo.height * 1.8)}px)` }}
            className="lightbox-photo m-auto size-full object-contain"
          />
          <div className="flex items-center justify-between gap-4">
            <button type="button" aria-label="Foto anterior" onClick={() => move(-1)} hidden={total < 2} className={`${buttonClass} [&[hidden]]:hidden`}>
              <ChevronLeft size={24} strokeWidth={1.5} aria-hidden="true" />
            </button>
            <div className="mx-auto min-w-0 text-center text-sm">
              <p aria-live="polite">
                {total > 1 && (
                  <span className="tabular-nums text-text-strong">
                    Foto {index + 1} de {total}
                  </span>
                )}
                <span className="sr-only">: {photo.alt}</span>
              </p>
              <p className="text-text-muted">{photo.credit}</p>
              {album.link && (
                <a href={album.link.href} className="inline-flex min-h-9 items-center font-semibold text-link underline underline-offset-4">
                  {album.link.label}
                </a>
              )}
            </div>
            <button type="button" aria-label="Foto siguiente" onClick={() => move(1)} hidden={total < 2} className={`${buttonClass} [&[hidden]]:hidden`}>
              <ChevronRight size={24} strokeWidth={1.5} aria-hidden="true" />
            </button>
          </div>
        </div>
      )}
    </dialog>
  );
}

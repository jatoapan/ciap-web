/**
 * Tablero de puntos (DotBoard.astro). La figura se enciende en onda, cambia por otra
 * del mismo modo y se aparta al paso del cursor. Solo dibuja mientras algo se mueve.
 */
const REACH = 95;
const WAVE = 620;
const GROW = 420;
/** Lo más que se aparta un punto de su sitio. */
const DRIFT = 60;
/** Punto apagado, en fracción de la celda. */
const OFF = 0.1;
const UNLIT = 'rgb(148 163 200 / 0.3)';
/** Colores del emblema, de arriba abajo, para las figuras sin tinte propio. */
const BRAND = [
  [240, 60, 150],
  [168, 110, 235],
  [77, 163, 255],
] as const;

type Grid = Float32Array;

const parse = (hex: string) => [1, 3, 5].map((at) => parseInt(hex.slice(at, at + 2), 16));
const brand = (y: number, channel: number) => {
  const place = Math.min(0.999, Math.max(0, y)) * (BRAND.length - 1);
  const index = Math.floor(place);
  const from = BRAND[index]?.[channel] ?? 0;
  return from + ((BRAND[index + 1]?.[channel] ?? from) - from) * (place - index);
};

class CiapDots extends HTMLElement {
  #events = new AbortController();
  #frame = 0;
  /** Se completa al cargar las figuras. */
  show: (index: number) => void = () => {};

  async connectedCallback() {
    const canvas = this.querySelector('canvas');
    const context = canvas?.getContext('2d');
    if (!canvas || !context) return;
    const { signal } = this.#events;
    const reduced = matchMedia('(prefers-reduced-motion: reduce)');
    const cells = Number(this.dataset['cells']);
    const list = JSON.parse(this.dataset['figures'] ?? '[]') as {
      src: string;
      tint?: string;
    }[];

    /** Por figura: radio y color de cada punto del cuadro de `cells` × `cells`. */
    const load = async ({ src, tint }: (typeof list)[number]) => {
      const image = new Image();
      image.src = src;
      await image.decode();
      const source = new OffscreenCanvas(cells, cells).getContext('2d', {
        willReadFrequently: true,
      });
      source?.drawImage(image, 0, 0, cells, cells);
      const pixels = source?.getImageData(0, 0, cells, cells).data ?? new Uint8ClampedArray();
      const own = src.includes('tortuga');
      const color = tint ? parse(tint) : undefined;
      const points = new Float32Array(cells * cells * 4);
      for (let i = 0; i < cells * cells; i += 1) {
        const alpha = (pixels[i * 4 + 3] ?? 0) / 255;
        const y = Math.floor(i / cells) / cells;
        for (let c = 0; c < 3; c += 1)
          points[i * 4 + 1 + c] = own ? (pixels[i * 4 + c] ?? 0) : (color?.[c] ?? brand(y, c));
        // En la tortuga, los trazos blancos llevan el punto más grande.
        const white = own ? Math.min(pixels[i * 4] ?? 0, pixels[i * 4 + 1] ?? 0, pixels[i * 4 + 2] ?? 0) / 255 : 0.7;
        points[i * 4] = alpha > 0.3 ? (0.33 + white * 0.14) * Math.min(1, alpha + 0.25) : 0;
      }
      return points;
    };

    let sources: Float32Array[];
    try {
      sources = await Promise.all(list.map(load));
    } catch {
      return;
    }
    if (signal.aborted) return;

    let [width, height, cell, columns, rows, left, top] = [0, 0, 0, 0, 0, 0, 0];
    // Radio y color: de dónde vienen (`from`), cómo están (`now`) y a dónde van (`to`).
    let from: Grid = new Float32Array();
    let now: Grid = from;
    let to: Grid = from;
    let push: Grid = from;
    let origin = { x: 0, y: 0 };
    let start = Infinity;
    let last = 0;
    let current = 0;
    let seen = reduced.matches;
    /** Con la figura cambiando se redibuja todo; si no, solo la zona que se mueve. */
    let waving = true;
    let touched = {
      left: Infinity,
      top: Infinity,
      right: -Infinity,
      bottom: -Infinity,
    };
    const pointer = { x: -999, y: -999 };
    /** Todos los puntos apagados en su sitio: se pintan una vez y se copian en cada cuadro. */
    const rest = document.createElement('canvas');

    const target = (index: number) => {
      const next = new Float32Array(columns * rows * 4);
      const source = sources[index];
      if (!source) return next;
      const [column, row] = [Math.round(left / cell), Math.round(top / cell)];
      for (let y = 0; y < cells; y += 1)
        for (let x = 0; x < cells; x += 1) {
          const [toX, toY] = [x + column, y + row];
          if (toX < 0 || toY < 0 || toX >= columns || toY >= rows) continue;
          const at = (y * cells + x) * 4;
          next.set(source.subarray(at, at + 4), (toY * columns + toX) * 4);
        }
      return next;
    };
    const measure = () => {
      const ratio = Math.min(2, devicePixelRatio);
      width = canvas.clientWidth;
      height = canvas.clientHeight;
      canvas.width = width * ratio;
      canvas.height = height * ratio;
      context.setTransform(ratio, 0, 0, ratio, 0, 0);
      const outer = canvas.getBoundingClientRect();
      const inner = (document.getElementById(this.dataset['box'] ?? '') ?? canvas).getBoundingClientRect();
      const side = Math.min(inner.width, inner.height);
      cell = Math.max(2, side / cells);
      left = inner.left - outer.left + (inner.width - side) / 2;
      top = inner.top - outer.top + (inner.height - side) / 2;
      columns = Math.ceil(width / cell) + 1;
      rows = Math.ceil(height / cell) + 1;
      origin = { x: left + side / 2, y: top + side / 2 };
      rest.width = canvas.width;
      rest.height = canvas.height;
      const layer = rest.getContext('2d');
      if (layer) {
        layer.setTransform(ratio, 0, 0, ratio, 0, 0);
        layer.fillStyle = UNLIT;
        const size = Math.max(1, cell * OFF * 2);
        const [x, y] = [left, top].map((edge) => edge - Math.round(edge / cell) * cell + cell / 2) as [number, number];
        for (let row = 0; row < rows; row += 1)
          for (let column = 0; column < columns; column += 1)
            layer.fillRect(x + column * cell - size / 2, y + row * cell - size / 2, size, size);
      }
      push = new Float32Array(columns * rows * 4);
      to = target(current);
      now = seen ? to.slice() : new Float32Array(to.length);
      from = now.slice();
      waving = true;
    };

    const draw = (time: number) => {
      const step = Math.min(2, (time - last) / 16.7);
      last = time;
      let moving = false;
      const spread = Math.hypot(width, height) || 1;
      const shiftX = left - Math.round(left / cell) * cell + cell / 2;
      const shiftY = top - Math.round(top / cell) * cell + cell / 2;
      const all = waving;
      let settled = true;
      const zone = {
        left: Math.min(touched.left, pointer.x - REACH),
        top: Math.min(touched.top, pointer.y - REACH),
        right: Math.max(touched.right, pointer.x + REACH),
        bottom: Math.max(touched.bottom, pointer.y + REACH),
      };
      // Fuera del tablero el cursor no cuenta.
      if (pointer.x < -REACH) Object.assign(zone, touched);
      if (!all && zone.left > zone.right) {
        this.#frame = 0;
        return;
      }
      // Sin cursor ni puntos apartados solo cambian los encendidos.
      const calm = pointer.x < -REACH && touched.left === Infinity;
      touched = {
        left: Infinity,
        top: Infinity,
        right: -Infinity,
        bottom: -Infinity,
      };
      context.save();
      context.beginPath();
      if (all) context.rect(0, 0, width, height);
      else {
        // Alineado a píxeles enteros: un borde a medias dejaría marcas.
        const [x, y] = [zone.left - DRIFT, zone.top - DRIFT].map((value) => Math.floor(value / 4) * 4) as [
          number,
          number,
        ];
        context.rect(x, y, Math.ceil((zone.right + DRIFT - x) / 4) * 4, Math.ceil((zone.bottom + DRIFT - y) / 4) * 4);
      }
      context.clip();
      context.clearRect(0, 0, width, height);
      const edge = (value: number, shift: number, limit: number) =>
        Math.min(limit, Math.max(0, Math.round((value - shift) / cell)));
      const [firstX, lastX, firstY, lastY] = all
        ? [0, columns - 1, 0, rows - 1]
        : [
            edge(zone.left - DRIFT * 2, shiftX, columns - 1),
            edge(zone.right + DRIFT * 2, shiftX, columns - 1),
            edge(zone.top - DRIFT * 2, shiftY, rows - 1),
            edge(zone.bottom + DRIFT * 2, shiftY, rows - 1),
          ];
      if (calm && rest.width && rest.height) {
        context.save();
        context.setTransform(1, 0, 0, 1, 0, 0);
        context.drawImage(rest, 0, 0);
        context.restore();
      }
      context.fillStyle = UNLIT;
      const lit: number[] = [];
      for (let row = firstY; row <= lastY; row += 1)
        for (let column = firstX; column <= lastX; column += 1) {
          const at = (row * columns + column) * 4;
          const x = shiftX + column * cell;
          const y = shiftY + row * cell;
          const same = now[at] === to[at] && now[at + 1] === to[at + 1];
          if (!same) {
            const delay = (Math.hypot(x - origin.x, y - origin.y) / spread) * WAVE * 2;
            const t = Math.min(1, Math.max(0, (time - start - delay) / GROW));
            const eased = 1 - (1 - t) ** 3;
            if (t < 1) settled = false;
            for (let c = 0; c < 4; c += 1) {
              const [a = 0, b = 0] = [from[at + c], to[at + c]];
              // El color no pasa por el gris de un punto apagado.
              now[at + c] =
                t === 1 ? b : c > 0 && !(from[at] ?? 0) ? b : c > 0 && !(to[at] ?? 0) ? a : a + (b - a) * eased;
            }
          }
          if (calm) {
            const radius = now[at] ?? 0;
            if (radius > OFF) lit.push(at, x, y, radius * cell);
            continue;
          }
          let [dx = 0, dy = 0, vx = 0, vy = 0] = push.subarray(at, at + 4);
          const [gapX, gapY] = [x + dx - pointer.x, y + dy - pointer.y];
          const distance = Math.hypot(gapX, gapY) || 1;
          const near = distance < REACH ? 1 - distance / REACH : 0;
          if (near || dx || dy || vx || vy) {
            vx = (vx + ((gapX / distance) * near * 2.4 - dx * 0.06) * step) * 0.82;
            vy = (vy + ((gapY / distance) * near * 2.4 - dy * 0.06) * step) * 0.82;
            dx += vx * step;
            dy += vy * step;
            if (Math.abs(vx) + Math.abs(vy) > 0.02) moving = true;
            else if (!near) dx = dy = vx = vy = 0;
            push.set([dx, dy, vx, vy], at);
            touched.left = Math.min(touched.left, x, x + dx);
            touched.top = Math.min(touched.top, y, y + dy);
            touched.right = Math.max(touched.right, x, x + dx);
            touched.bottom = Math.max(touched.bottom, y, y + dy);
          }
          const radius = now[at] ?? 0;
          if (radius > OFF) lit.push(at, x + dx, y + dy, radius * cell);
          else {
            const size = Math.max(1, cell * OFF * 2) * (1 + near * 1.4);
            context.fillRect(x + dx - size / 2, y + dy - size / 2, size, size);
          }
        }
      for (let k = 0; k < lit.length; k += 4) {
        const at = lit[k] ?? 0;
        context.fillStyle = `rgb(${now[at + 1]} ${now[at + 2]} ${now[at + 3]})`;
        context.beginPath();
        context.arc(lit[k + 1] ?? 0, lit[k + 2] ?? 0, lit[k + 3] ?? 0, 0, 7);
        context.fill();
      }
      context.restore();
      if (all) waving = !settled;
      // A la espera de entrar en pantalla no hay nada que animar.
      if (!settled && start !== Infinity) moving = true;
      this.#frame = moving ? requestAnimationFrame(draw) : 0;
    };
    const wake = () => {
      if (this.#frame) return;
      last = performance.now();
      this.#frame = requestAnimationFrame(draw);
    };

    this.show = (index) => {
      if (index === current || !sources[index]) return;
      current = index;
      this.dataset['current'] = String(index);
      to = target(index);
      from = now.slice();
      waving = true;
      start = reduced.matches ? -1e6 : performance.now();
      wake();
    };
    this.dataset['current'] = '0';

    const resize = new ResizeObserver(() => {
      if (canvas.clientWidth === width && canvas.clientHeight === height) return;
      measure();
      wake();
    });
    resize.observe(canvas);
    const enter = new IntersectionObserver(
      (entries) => {
        if (!entries.some((entry) => entry.isIntersecting)) return;
        enter.disconnect();
        start = reduced.matches ? -1e6 : performance.now();
        seen = true;
        wake();
      },
      { threshold: 0.25 },
    );
    enter.observe(this);
    signal.addEventListener('abort', () => {
      resize.disconnect();
      enter.disconnect();
      cancelAnimationFrame(this.#frame);
    });

    // El tablero suele ir detrás del texto: escucha en su contenedor.
    const area = this.parentElement ?? this;
    area.addEventListener(
      'pointermove',
      (event) => {
        if (event.pointerType !== 'mouse' || reduced.matches) return;
        const box = canvas.getBoundingClientRect();
        Object.assign(pointer, {
          x: event.clientX - box.left,
          y: event.clientY - box.top,
        });
        wake();
      },
      { signal },
    );
    area.addEventListener(
      'pointerleave',
      () => {
        Object.assign(pointer, { x: -999, y: -999 });
        wake();
      },
      { signal },
    );
  }

  /** Pasa a la figura siguiente. */
  next() {
    const total = (JSON.parse(this.dataset['figures'] ?? '[]') as unknown[]).length;
    this.show((Number(this.dataset['current']) + 1) % total);
  }

  disconnectedCallback() {
    this.#events.abort();
  }
}
if (!customElements.get('ciap-dots')) customElements.define('ciap-dots', CiapDots);

export type { CiapDots };

import { describe, expect, it } from 'vitest';
import { currentState, isGroup, isGroupCurrent, mainNav } from '../../src/lib/navigation';

describe('currentState', () => {
  it.each([
    ['/', '/', 'page'],
    ['/', '/galeria', undefined],
    ['/galeria', '/galeria/', 'page'],
    ['/galeria', '/galeria/album', 'true'],
    ['/eventos', '/eventos/pasados', undefined],
    ['/eventos/pasados', '/eventos/pasados', 'page'],
    ['/eventos', '/eventos/taller-n8n', 'true'],
    ['/proyectos', '/proyectos-antiguos', undefined],
  ])('enlace %s en %s → %s', (href, path, expected) => {
    expect(currentState(href, path)).toBe(expected);
  });

  it('marca el grupo que contiene la página', () => {
    const active = (path: string) =>
      mainNav.filter(isGroup).filter((group) => isGroupCurrent(group, path)).map((g) => g.label);
    expect(active('/directiva')).toEqual(['Nosotros']);
    expect(active('/proyectos/apolo')).toEqual([]);
    expect(active('/galeria')).toEqual(['Eventos']);
  });
});

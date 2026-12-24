import { describe, expect, it } from 'vitest';
import { resolveDataSource } from '../../src/lib/data/source';

describe('resolveDataSource', () => {
  it('usa mocks sin credenciales', () => {
    expect(resolveDataSource({ DATA_SOURCE: 'mock' })).toBe('mock');
  });

  it('usa Sanity cuando hay proyecto', () => {
    expect(resolveDataSource({ DATA_SOURCE: 'sanity', SANITY_PROJECT_ID: 'abc123' })).toBe('sanity');
  });

  it('el modo mixto también necesita proyecto', () => {
    expect(resolveDataSource({ DATA_SOURCE: 'mixed', SANITY_PROJECT_ID: 'abc123' })).toBe('mixed');
    expect(() => resolveDataSource({ DATA_SOURCE: 'mixed' })).toThrow(/SANITY_PROJECT_ID/);
  });

  it.each([undefined, '', '  '])('falla si se pide Sanity sin proyecto (%j)', (id) => {
    expect(() => resolveDataSource({ DATA_SOURCE: 'sanity', SANITY_PROJECT_ID: id })).toThrow(
      /SANITY_PROJECT_ID/,
    );
  });
});

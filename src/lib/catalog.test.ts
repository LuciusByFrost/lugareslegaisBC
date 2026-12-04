import { describe, expect, it, afterEach, vi } from 'vitest';
import { categories, places } from '../data/places';
import { directionsUrl, distanceKm, filterPlaces, normalize, randomPlace, safeExternalUrl } from './catalog';
import { isStringArray, readStored, writeStored } from './storage';
describe('catálogo', () => {
  it('busca sem distinguir acentos, caixa e espaços', () => {
    expect(normalize('  CAFÉ  ')).toBe('cafe');
    expect(filterPlaces(places, { query: 'CAFE' }).map(p => p.id)).toContain('cafe-raiz');
    expect(filterPlaces(places, { query: 'praças' }).every(p => p.category === 'parques')).toBe(true);
  });
  it('combina categoria, preço, passeio e busca', () => {
    expect(filterPlaces(places, { category: 'cafeterias', price: '$', outing: 'dois', query: 'raiz' }).map(p => p.id)).toEqual(['cafe-raiz']);
    expect(filterPlaces(places, { category: 'cafeterias', price: 'gratis' })).toHaveLength(0);
  });
  it('trata filtros desconhecidos e busca vazia', () => {
    expect(filterPlaces(places, { category: 'inexistente' })).toHaveLength(0);
    expect(filterPlaces(places, { query: '  ' })).toHaveLength(places.length);
  });
  it('tem identificadores únicos, todas as categorias e dados demonstrativos seguros', () => {
    expect(new Set(places.map(p => p.id)).size).toBe(places.length);
    expect(categories.every(c => places.some(p => p.category === c.id))).toBe(true);
    expect(places.every(p => p.isDemo && p.coordinatePrecision === 'demo' && !p.address && !p.phone && !p.hours)).toBe(true);
  });
  it('não fornece rotas para posições fictícias', () => {
    expect(places.every(p => !directionsUrl(p))).toBe(true);
    expect(directionsUrl({ ...places[0], isDemo: false, coordinatePrecision: 'verified' })).toContain('destination=');
  });
  it('seleciona uma sugestão válida e trata lista vazia', () => {
    expect(randomPlace([], () => 0)).toBeUndefined();
    expect(randomPlace(places, () => 0)).toBe(places[0]);
    expect(randomPlace(places, () => .999)).toBe(places.at(-1));
  });
  it('calcula distâncias geográficas', () => {
    expect(distanceKm([-19.94, -43.48], [-19.94, -43.48])).toBe(0);
    expect(distanceKm([0, 0], [1, 0])).toBeCloseTo(111.195, 1);
    expect(distanceKm([0, 0], [1, 1])).toBeCloseTo(distanceKm([1, 1], [0, 0]));
  });
  it('rejeita protocolos executáveis e links inválidos', () => {
    expect(safeExternalUrl('javascript:alert(1)')).toBeUndefined();
    expect(safeExternalUrl('data:text/html,bad')).toBeUndefined();
    expect(safeExternalUrl('not a url')).toBeUndefined();
    expect(safeExternalUrl('https://example.com')).toBe('https://example.com/');
  });
});
describe('armazenamento resiliente', () => {
  afterEach(() => vi.unstubAllGlobals());
  it('recupera JSON válido e rejeita estruturas inesperadas', () => {
    vi.stubGlobal('localStorage', { getItem: () => '["cafe-raiz"]' });
    expect(readStored('key', [], isStringArray)).toEqual(['cafe-raiz']);
    vi.stubGlobal('localStorage', { getItem: () => '{"bad":true}' });
    expect(readStored('key', [], isStringArray)).toEqual([]);
  });
  it('trata JSON corrompido, acesso bloqueado e quota excedida', () => {
    vi.stubGlobal('localStorage', { getItem: () => '{invalid', setItem: () => { throw new Error('quota'); } });
    expect(readStored('key', [], isStringArray)).toEqual([]);
    expect(writeStored('key', ['a'])).toBe(false);
    vi.stubGlobal('localStorage', { getItem: () => { throw new Error('blocked'); } });
    expect(readStored('key', [], isStringArray)).toEqual([]);
  });
});

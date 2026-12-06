import type { City } from '../types';

const c = (id: string, name: string, pos: [number, number], country: string): City => ({ id, name, pos, country, domestic: country === 'tr' });

export const CITIES: Record<string, City> = Object.fromEntries(
  [
    c('istanbul', 'İstanbul', [29, 41], 'tr'),
    c('izmir', 'İzmir', [27.1, 38.4], 'tr'),
    c('mersin', 'Mersin', [34.6, 36.8], 'tr'),
    c('kocaeli', 'Kocaeli', [29.9, 40.8], 'tr'),
    c('gaziantep', 'Gaziantep', [37.4, 37.1], 'tr'),
    c('edirne', 'Edirne', [26.6, 41.7], 'tr'),
    c('trabzon', 'Trabzon', [39.7, 41], 'tr'),
    c('ankara', 'Ankara', [32.9, 39.9], 'tr'),
    c('kayseri', 'Kayseri', [35.5, 38.7], 'tr'),
    c('denizli', 'Denizli', [29.1, 37.8], 'tr'),
    c('van', 'Van', [43.4, 38.5], 'tr'),
    c('sirnak', 'Şırnak', [42.45, 37.2], 'tr'),
    c('stuttgart', 'Stuttgart', [9.2, 48.8], 'de'),
    c('hamburg', 'Hamburg', [10, 53.55], 'de'),
    c('rotterdam', 'Rotterdam', [4.5, 51.9], 'nl'),
    c('trieste', 'Trieste', [13.8, 45.6], 'it'),
    c('shenzhen', 'Shenzhen', [114, 22.5], 'cn'),
    c('sanghay', 'Şanghay', [121.5, 31.2], 'cn'),
    c('xian', "Xi'an", [108.9, 34.3], 'cn'),
    c('seul', 'Seul', [127, 37.5], 'kr'),
    c('dubai', 'Dubai', [55.3, 25.2], 'ae'),
    c('baku', 'Bakü', [49.9, 40.4], 'az'),
    c('erbil', 'Erbil', [44, 36.2], 'iq'),
    c('bagdat', 'Bağdat', [44.4, 33.3], 'iq'),
    c('tahran', 'Tahran', [51.4, 35.7], 'ir'),
    c('newyork', 'New York', [-74, 40.7], 'us'),
    c('novorossiysk', 'Novorossiysk', [37.8, 44.7], 'ru'),
  ].map((x) => [x.id, x]),
);

'use strict';

const HOUSE_SOURCES={
  'farmana-report':FARMANA_SOURCE,
  'harappa-1997':HARAPPA_MODERN_SOURCE,
  'marshall-report':MOHENJO_SOURCE,
  'marshall-plates':MOHENJO_PLATES,
  'vats-text':VATS_TEXT,
  'vats-plates':VATS_PLATES,
  'mackay-chanhu':MACKAY_HOUSES_SOURCE
};

const HOUSE_INTERIORS=[
  ...FARMANA_HOUSES,
  ...HARAPPA_MODERN_HOUSES,
  ...EARLY_EXCAVATION_HOUSES.filter(record=>record.site==='Harappa'),
  ...MOHENJO_HOUSES,
  ...EARLY_EXCAVATION_HOUSES.filter(record=>record.site==='Chanhu-daro')
];

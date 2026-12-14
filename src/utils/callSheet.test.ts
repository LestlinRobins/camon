import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import {
  buildTimeline,
  createEmptyCallSheet,
  createSampleCallSheet,
  decodeSheetFromHash,
  encodeSheetToShareUrl,
  formatDateLong,
  formatTime12h,
  parseTimeToMinutes,
} from './callSheet.ts';

describe('time helpers', () => {
  it('parses HH:MM into minutes from midnight', () => {
    assert.equal(parseTimeToMinutes('00:00'), 0);
    assert.equal(parseTimeToMinutes('06:30'), 390);
    assert.equal(parseTimeToMinutes('14:15'), 855);
    assert.equal(parseTimeToMinutes(''), Number.MAX_SAFE_INTEGER);
  });

  it('formats 24-hour times to 12-hour AM/PM', () => {
    assert.equal(formatTime12h('00:05'), '12:05 AM');
    assert.equal(formatTime12h('06:30'), '6:30 AM');
    assert.equal(formatTime12h('12:00'), '12:00 PM');
    assert.equal(formatTime12h('14:15'), '2:15 PM');
    assert.equal(formatTime12h(''), 'TBD');
  });

  it('formats ISO dates into readable labels', () => {
    assert.equal(formatDateLong(''), 'Date TBD');
    assert.match(formatDateLong('2026-12-14'), /Dec 14, 2026/);
  });
});

describe('buildTimeline', () => {
  it('merges general call, cast, and scenes in strict chronological order', () => {
    const sheet = createSampleCallSheet();
    sheet.scenes.push({
      id: 'sc-early',
      sceneNumber: '10',
      description: 'EXT. JETTY - Dawn establishing shot',
      time: '06:45',
    });

    const timeline = buildTimeline(sheet);
    const times = timeline.map((item) => item.time);
    assert.deepEqual(times, [
      '06:30',
      '06:45',
      '07:00',
      '07:30',
      '08:00',
      '09:30',
      '11:45',
      '12:30',
      '14:15',
    ]);
  });

  it('orders ties as general -> cast -> scene', () => {
    const sheet = createEmptyCallSheet();
    sheet.generalCallTime = '07:00';
    sheet.scenes = [{ id: 's1', sceneNumber: '1', description: 'First', time: '07:00' }];
    sheet.cast = [{ id: 'c1', name: 'Nivin Pauly', character: 'Hari', callTime: '07:00' }];

    const timeline = buildTimeline(sheet);
    assert.deepEqual(
      timeline.map((item) => item.kind),
      ['general', 'cast', 'scene'],
    );
  });
});

describe('URL hash sharing', () => {
  it('round-trips a call sheet through encodeSheetToShareUrl and decodeSheetFromHash', () => {
    (globalThis as unknown as { window: { location: { origin: string; pathname: string } } }).window = {
      location: { origin: 'https://camon.app', pathname: '/' },
    };

    const sample = createSampleCallSheet();
    const url = encodeSheetToShareUrl(sample);
    assert.ok(url.startsWith('https://camon.app/#s='));

    const hash = url.slice(url.indexOf('#'));
    const decoded = decodeSheetFromHash(hash);
    assert.ok(decoded);
    assert.equal(decoded.title, sample.title);
    assert.equal(decoded.location, sample.location);
    assert.equal(decoded.generalCallTime, sample.generalCallTime);
    assert.equal(decoded.scenes.length, sample.scenes.length);
    assert.equal(decoded.cast.length, sample.cast.length);
    assert.equal(decoded.cast[0].name, 'Nivin Pauly');
  });

  it('returns null for invalid or empty hashes', () => {
    assert.equal(decodeSheetFromHash(''), null);
    assert.equal(decodeSheetFromHash('#s=not-valid-base64!!!'), null);
  });
});

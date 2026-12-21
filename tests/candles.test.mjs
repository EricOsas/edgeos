import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import zlib from 'node:zlib';
import { fileURLToPath } from 'node:url';

const root = new URL('../data/', import.meta.url);

function decode(rel) {
  const buffer = zlib.gunzipSync(fs.readFileSync(new URL(rel, root)));
  assert.equal(buffer.subarray(0, 4).toString('ascii'), 'EOC1');
  const decimals = buffer.readUInt8(4);
  const barMinutes = buffer.readUInt16LE(6);
  const count = buffer.readUInt32LE(8);
  assert.equal(buffer.length, 16 + count * 24, 'record length');
  const bars = new Array(count);
  for (let i = 0, off = 16; i < count; i++, off += 24) {
    bars[i] = {
      t: buffer.readUInt32LE(off) * 60000,
      o: buffer.readInt32LE(off + 4) / 1000, h: buffer.readInt32LE(off + 8) / 1000,
      l: buffer.readInt32LE(off + 12) / 1000, c: buffer.readInt32LE(off + 16) / 1000,
      v: buffer.readUInt32LE(off + 20)
    };
  }
  return { decimals, barMinutes, bars };
}

test('Served candle manifest covers every strategy trade instrument year', () => {
  const manifest = JSON.parse(fs.readFileSync(new URL('candles/manifest.json', root), 'utf8'));
  assert.equal(manifest.format, 'EOC1');
  const trades = JSON.parse(fs.readFileSync(new URL('strategy-trades.json', root), 'utf8'));
  const symbols = Object.keys(manifest.symbols);
  const used = new Set();
  for (const entry of Object.values(trades)) {
    for (const row of entry.rows || []) {
      const text = String(row.instrument || '').toUpperCase();
      const sym = symbols.find(s => text === s || text.startsWith(s + ' '));
      assert.ok(sym, 'instrument ' + row.instrument + ' has candle data');
      const year = String(row.exit_timestamp).slice(0, 4);
      assert.ok(manifest.symbols[sym].years[year] > 0, sym + ' has ' + year + ' bars');
      used.add(sym);
    }
  }
  assert.ok(used.size >= 5, 'covers both CFD and CME strategies');
  for (const sym of symbols) {
    const meta = manifest.symbols[sym];
    assert.ok(meta.decimals >= 0 && meta.decimals <= 5);
    assert.ok(meta.attribution && meta.attribution.length > 10, sym + ' attribution present');
  }
});

test('Compressed year files decode to sorted, valid 5-minute OHLC bars', () => {
  const manifest = JSON.parse(fs.readFileSync(new URL('candles/manifest.json', root), 'utf8'));
  for (const [sym, year] of [['NQ', '2024'], ['XAUUSD', '2024']]) {
    const file = 'candles/' + sym + '/' + year + '.bin';
    assert.ok(fs.existsSync(fileURLToPath(new URL(file, root))), file + ' exists');
    const decoded = decode(file);
    assert.equal(decoded.barMinutes, 5);
    assert.equal(decoded.decimals, manifest.symbols[sym].decimals);
    assert.equal(decoded.bars.length, manifest.symbols[sym].years[year]);
    for (let i = 0; i < decoded.bars.length; i++) {
      const b = decoded.bars[i];
      if (i) assert.ok(b.t > decoded.bars[i - 1].t, 'strictly increasing timestamps');
      assert.ok(b.l <= b.o && b.l <= b.c && b.h >= b.o && b.h >= b.c, 'OHLC bounds at bar ' + i);
      assert.ok(b.o > 0 && b.v >= 0);
      assert.equal(b.t % (5 * 60000), 0, 'aligned to 5 minutes');
    }
  }
});

import assert from 'node:assert/strict';
import test from 'node:test';
import { buildSync } from 'esbuild';
import { mkdtempSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

const saida = join(mkdtempSync(join(tmpdir(), 'telacheia-')), 'tc.mjs');
buildSync({ entryPoints: ['src/utils/telaCheia.ts'], bundle: true, format: 'esm', platform: 'node', outfile: saida, logLevel: 'error' });
const { lugarDasCamadas } = await import(saida);

const player = { tagName: 'DIV' };
const video = { tagName: 'VIDEO' };
const comDocumento = (d) => { globalThis.document = d; return lugarDasCamadas(); };

test('fora da tela cheia as camadas ficam na página', () => {
  assert.equal(comDocumento({ fullscreenElement: null }), null);
});

test('em tela cheia as camadas vão para dentro do player', () => {
  assert.equal(comDocumento({ fullscreenElement: player }), player);
});

test('vale também a tela cheia com prefixo do Safari', () => {
  assert.equal(comDocumento({ webkitFullscreenElement: player }), player);
});

test('o <video> sozinho não recebe camadas: ele não desenha filhos', () => {
  assert.equal(comDocumento({ fullscreenElement: video }), null);
});

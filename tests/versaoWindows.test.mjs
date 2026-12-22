import assert from 'node:assert/strict';
import test from 'node:test';
import { lerRelease } from '../src/services/versao.ts';

const anexo = (name) => ({ name, size: 1, browser_download_url: `https://github.com/d/r/releases/download/v1/${name}` });
const ler = (...nomes) => lerRelease({ tag_name: 'v1.0.0', assets: nomes.map(anexo) }).arquivos.windows?.nome;

test('Windows: o instalador ganha do zip em qualquer ordem', () => {
  assert.equal(ler('SaimoTV-Windows-Instalador.exe', 'SaimoTV-Windows.zip'), 'SaimoTV-Windows-Instalador.exe');
  assert.equal(ler('SaimoTV-Windows.zip', 'SaimoTV-Windows-Instalador.exe'), 'SaimoTV-Windows-Instalador.exe');
});

test('Windows: release sem instalador fica com o zip', () => {
  assert.equal(ler('SaimoTV-Windows.zip', 'SaimoTV.apk'), 'SaimoTV-Windows.zip');
});

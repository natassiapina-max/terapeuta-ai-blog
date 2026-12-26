import { test } from 'node:test';
import assert from 'node:assert/strict';
import { indicadoresAgenda as calc } from '../src/utils/observatorio.mjs';
test('exemplo publicado: 90 atendimentos, 10 faltas e 4 recuperações', () => {
  assert.deepEqual(calc(90,10,4), {total:100,ociosos:6,taxaFaltas:10,taxaRecuperacao:40,aproveitamento:94});
});
test('sem faltas: recuperação não aplicável', () => assert.deepEqual(calc(10,0,0), {total:10,ociosos:0,taxaFaltas:0,taxaRecuperacao:null,aproveitamento:100}));
test('sem agendamentos elegíveis: taxas não aplicáveis', () => assert.deepEqual(calc(0,0,0), {total:0,ociosos:0,taxaFaltas:null,taxaRecuperacao:null,aproveitamento:null}));
test('todas as faltas recuperadas', () => assert.deepEqual(calc(0,10,10), {total:10,ociosos:0,taxaFaltas:100,taxaRecuperacao:100,aproveitamento:100}));
test('nenhuma recuperação', () => assert.deepEqual(calc(0,10,0), {total:10,ociosos:10,taxaFaltas:100,taxaRecuperacao:0,aproveitamento:0}));
test('dados inconsistentes, negativos, fracionários, ausentes, infinitos e excessivos', () => {
  for (const args of [[2,1,2],[-1,0,0],[1,1.2,0],[1,1,0.5],[undefined,1,0],[NaN,1,0],[Infinity,1,0],[10000001,0,0],['1',0,0]]) assert.throws(() => calc(...args));
});
test('propriedades em diferentes combinações', () => {
  for(let r=0;r<11;r++) for(let f=0;f<11;f++) for(let c=0;c<=f;c++){
    const x=calc(r,f,c);
    assert.equal(x.ociosos+c,f);
    for(const n of [x.taxaFaltas,x.taxaRecuperacao,x.aproveitamento]) assert.ok(n===null || (n>=0 && n<=100));
    if(x.total) assert.ok(Math.abs(x.aproveitamento + x.ociosos/x.total*100 - 100)<1e-10);
  }
});

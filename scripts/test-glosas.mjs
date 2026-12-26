import {test} from 'node:test';
import assert from 'node:assert/strict';
import {calcularGlosas as c} from '../src/utils/glosas.mjs';
test('exemplo',()=>assert.deepEqual(c(10000,800,300),{taxaInicial:8,taxaResidual:5,residual:500,liquido:9500}));
test('zero',()=>assert.deepEqual(c(0,0,0),{taxaInicial:null,taxaResidual:null,residual:0,liquido:0}));
test('centavos',()=>assert.equal(c(0.3,0.2,0.1).liquido,0.2));
test('reversão integral',()=>assert.equal(c(100,20,20).liquido,100));
test('inválidos',()=>{for(const a of [[1,2,0],[1,1,2],[-1,0,0],[NaN,0,0],[1,0.001,0]])assert.throws(()=>c(...a));});

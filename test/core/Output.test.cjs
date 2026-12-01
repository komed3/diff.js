const assert = require( 'node:assert/strict' );
const { test } = require( 'node:test' );


const { Output } = require( '../../dist/cjs/core/Output.js' );

const data = { granularity: 'line', lines: [ {
  number: 1, tokens: [ { type: 'delete', value: 'old' }, { type: 'insert', value: 'new' } ],
  ending: { original: '', modified: '' }
} ] };


test( 'Output', async t => {} );

const assert = require( 'node:assert/strict' );
const { test } = require( 'node:test' );


const { Myers } = require( '../../dist/cjs/algorithms/Myers.js' );
const { COMPARATORS } = require( '../../dist/cjs/core/Comparator.js' );
const { Engine } = require( '../../dist/cjs/core/Engine.js' );
const { Compare } = require( '../../dist/cjs/processors/Compare.js' );
const { Normalize } = require( '../../dist/cjs/processors/Normalize.js' );
const { Character } = require( '../../dist/cjs/tokenizers/Character.js' );


const algorithm = new Myers();
const replace = { diff ( { original, modified } ) { return [
  { type: 'delete', original: { start: 0, length: original.length }, modified: { start: 0, length: 0 } },
  { type: 'insert', original: { start: 0, length: 0 }, modified: { start: 0, length: modified.length } }
] } };

const create = ( original, modified, tokenComparator ) => new Engine( {
  algorithm, tokenizer: new Character(), tokenAlgorithm: replace, tokenComparator,
  processors: [ new Compare(), new Normalize() ]
} ).process( { original, modified } );


test( 'Normalize', async t => {
  await t.test( 'normalizes common prefixes and suffixes', () => {
    const { script } = create( 'hello!end', 'hello?end' );

    assert.deepEqual( script[ 0 ].edit.operations.map( ( { type } ) => type ), [ 'equal', 'delete', 'insert', 'equal' ] );
    assert.deepEqual( script[ 0 ].edit.operations.map( ( { original, modified } ) => [
      original.start, original.length, modified.start, modified.length
    ] ), [ [ 0, 5, 0, 5 ], [ 5, 1, 5, 0 ], [ 5, 0, 5, 1 ], [ 6, 3, 6, 3 ] ] );
  } );

  await t.test( 'uses the configured token comparator', () => {
    const { script } = create( 'Hello!', 'hello?', COMPARATORS.caseInsensitive() );

    assert.deepEqual( script[ 0 ].edit.operations.map( ( { type } ) => type ), [ 'equal', 'delete', 'insert' ] );
    assert.deepEqual( script[ 0 ].edit.operations.map( ( { original, modified } ) => [
      original.start, original.length, modified.start, modified.length
    ] ), [ [ 0, 5, 0, 5 ], [ 5, 1, 5, 0 ], [ 5, 0, 5, 1 ] ] );
  } );

  await t.test( 'keeps fully different tokens as separate changes', () => {
    assert.deepEqual( create( 'abc', 'xyz' ).script[ 0 ].edit.operations.map( ( { type } ) => type ), [ 'delete', 'insert' ] );
  } );
} );

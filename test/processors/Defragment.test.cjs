const assert = require( 'node:assert/strict' );
const { test } = require( 'node:test' );


const { Myers } = require( '../../dist/cjs/algorithms/Myers.js' );
const { Engine } = require( '../../dist/cjs/core/Engine.js' );
const { Compare } = require( '../../dist/cjs/processors/Compare.js' );
const { Defragment } = require( '../../dist/cjs/processors/Defragment.js' );
const { Character } = require( '../../dist/cjs/tokenizers/Character.js' );


const algorithm = new Myers();
const create = ( original, modified, maxGap = 1 ) => new Engine( {
  algorithm, tokenizer: new Character(), processors: [ new Compare(), new Defragment( { maxGap } ) ]
} ).process( { original, modified } );


test( 'Defragment', async t => {
  await t.test( 'merges changes across short equal gaps', () => {
    const result = create( 'axby', 'azbw' );

    assert.deepEqual( result.script[ 0 ].edit.operations.map( ( { type } ) => type ), [ 'equal', 'delete', 'insert' ] );
    assert.deepEqual( result.script[ 0 ].edit.operations.slice( 1 ).map( ( { original, modified } ) => [
      original.start, original.length, modified.start, modified.length
    ] ), [ [ 1, 3, 1, 0 ], [ 4, 0, 1, 3 ] ] );
  } );

  await t.test( 'respects the configured maximum gap', () => {
    assert.deepEqual( create( 'axby', 'azbw', 0 ).script[ 0 ].edit.operations.map( ( { type } ) => type ), [
      'equal', 'delete', 'insert', 'equal', 'delete', 'insert'
    ] );
  } );

  await t.test( 'preserves equal tokens at the end', () => {
    const result = create( 'axbc', 'azbc' );

    assert.deepEqual( result.script[ 0 ].edit.operations.map( ( { type } ) => type ), [ 'equal', 'delete', 'insert', 'equal' ] );
    assert.deepEqual( result.script[ 0 ].edit.operations.at( -1 ).original, { start: 2, length: 2 } );
  } );
} );

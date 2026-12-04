const assert = require( 'node:assert/strict' );
const { test } = require( 'node:test' );


const { Myers } = require( '../../dist/cjs/algorithms/Myers.js' );
const { COMPARATORS } = require( '../../dist/cjs/core/Comparator.js' );
const { Engine } = require( '../../dist/cjs/core/Engine.js' );
const { Compare } = require( '../../dist/cjs/processors/Compare.js' );
const { Defragment } = require( '../../dist/cjs/processors/Defragment.js' );
const { Normalize } = require( '../../dist/cjs/processors/Normalize.js' );
const { Character } = require( '../../dist/cjs/tokenizers/Character.js' );
const { Word } = require( '../../dist/cjs/tokenizers/Word.js' );


const algorithm = new Myers();
const engine = ( options ) => new Engine( { algorithm, ...options } );


test( 'Engine', async t => {
  await t.test( 'preserves unchanged input', () => {
    const result = engine().process( { original: 'one\ntwo', modified: 'one\ntwo' } );

    assert.equal( result.script.length, 2 );
    assert.ok( result.script.every( ( { operation: { type } } ) => type === 'equal' ) );
  } );

  await t.test( 'detects inserted lines', () => {
    const result = engine().process( { original: 'one\n', modified: 'one\ntwo' } );
    assert.deepEqual( result.script.map( ( { operation: { type } } ) => type ), [ 'equal', 'insert' ] );
  } );

  await t.test( 'detects deleted lines', () => {
    const result = engine().process( { original: 'one\ntwo', modified: 'one\n' } );
    assert.deepEqual( result.script.map( ( { operation: { type } } ) => type ), [ 'equal', 'delete' ] );
  } );

  await t.test( 'pairs changed lines', () => {
    const result = engine().process( { original: 'old', modified: 'new' } );

    assert.equal( result.script.length, 1 );
    assert.equal( result.script[ 0 ].operation.type, 'change' );
    assert.equal( result.script[ 0 ].original.value, 'old' );
    assert.equal( result.script[ 0 ].modified.value, 'new' );
  } );

  await t.test( 'creates token diffs for changed lines', () => {
    const result = engine( { tokenizer: new Word() } ).process( { original: 'hello world', modified: 'hello there' } );

    assert.ok( result.script[ 0 ].edit );
    assert.deepEqual( result.script[ 0 ].edit.operations.map( ( { type } ) => type ), [ 'equal', 'delete', 'insert' ] );
  } );

  await t.test( 'uses the configured token algorithm', () => {
    let calls = 0;
    const tokenAlgorithm = { diff ( sequence ) { calls++; return algorithm.diff( sequence ) } };
    engine( { tokenizer: new Word(), tokenAlgorithm } ).process( { original: 'hello world', modified: 'hello there' } );

    assert.equal( calls, 1 );
  } );

  await t.test( 'defragments token changes across short equal gaps', () => {
    const result = engine( { tokenizer: new Character(), processors: [ new Compare(), new Defragment( { maxGap: 1 } ) ] } )
      .process( { original: 'axby', modified: 'azbw' } );

    assert.deepEqual( result.script[ 0 ].edit.operations.map( ( { type } ) => type ), [ 'equal', 'delete', 'insert' ] );
    assert.deepEqual( result.script[ 0 ].edit.operations.slice( 1 ).map( ( { original, modified } ) => [
      original.start, original.length, modified.start, modified.length
    ] ), [ [ 1, 3, 1, 0 ], [ 4, 0, 1, 3 ] ] );
  } );

  await t.test( 'keeps token changes separate when the equal gap is too large', () => {
    const result = engine( { tokenizer: new Character(), processors: [ new Compare(), new Defragment( { maxGap: 0 } ) ] } )
      .process( { original: 'axby', modified: 'azbw' } );

    assert.deepEqual( result.script[ 0 ].edit.operations.map( ( { type } ) => type ), [
      'equal', 'delete', 'insert', 'equal', 'delete', 'insert'
    ] );
  } );

  await t.test( 'normalizes common token prefixes and suffixes', () => {
    const tokenAlgorithm = { diff ( { original, modified } ) { return [
      { type: 'delete', original: { start: 0, length: original.length }, modified: { start: 0, length: 0 } },
      { type: 'insert', original: { start: 0, length: 0 }, modified: { start: 0, length: modified.length } }
    ] } };

    const result = engine( { tokenizer: new Character(), tokenAlgorithm, processors: [ new Compare(), new Normalize() ] } )
      .process( { original: 'hello!end', modified: 'hello?end' } );

    assert.deepEqual( result.script[ 0 ].edit.operations.map( ( { type } ) => type ), [ 'equal', 'delete', 'insert', 'equal' ] );
    assert.deepEqual( result.script[ 0 ].edit.operations.map( ( { original, modified } ) => [
      original.start, original.length, modified.start, modified.length
    ] ), [ [ 0, 5, 0, 5 ], [ 5, 1, 5, 0 ], [ 5, 0, 5, 1 ], [ 6, 3, 6, 3 ] ] );
  } );

  await t.test( 'uses custom comparators', () => {
    const result = engine( { comparator: COMPARATORS.caseInsensitive() } ).process( { original: 'Hello', modified: 'hello' } );
    assert.equal( result.script[ 0 ].operation.type, 'equal' );
  } );

  await t.test( 'compares line endings by default', () => {
    const result = engine().process( { original: 'text\n', modified: 'text\r\n' } );
    assert.equal( result.script[ 0 ].operation.type, 'change' );
  } );

  await t.test( 'can ignore line endings', () => {
    const result = engine( { comparator: COMPARATORS.exact( { lineEndings: false } ) } ).process( {
      original: 'text\n', modified: 'text\r\n'
    } );

    assert.equal( result.script[ 0 ].operation.type, 'equal' );
  } );

  await t.test( 'does not tokenize without a tokenizer', () => {
    const result = engine().process( { original: 'old', modified: 'new' } );
    assert.equal( result.script[ 0 ].edit, undefined );
  } );

  await t.test( 'handles a complex combination of changes', () => {
    const original = [ 'header', 'keep', 'old title', 'old detail', 'obsolete', 'middle', 'gap', 'tail old', 'footer' ].join( '\n' );
    const modified = [ 'header', 'keep', 'new title', 'new detail', 'middle', 'added', 'gap', 'tail new', 'footer' ].join( '\n' );
    const result = engine().process( { original, modified } );

    assert.deepEqual(
      result.script.map( ( { original, modified, operation } ) => [
        operation.type, original?.value ?? null, modified?.value ?? null,
        operation.original.start, operation.modified.start
      ] ),
      [
        [ 'equal', 'header', 'header', 0, 0 ],
        [ 'equal', 'keep', 'keep', 1, 1 ],
        [ 'change', 'old title', 'new title', 2, 2 ],
        [ 'change', 'old detail', 'new detail', 3, 3 ],
        [ 'delete', 'obsolete', null, 4, 2 ],
        [ 'equal', 'middle', 'middle', 5, 4 ],
        [ 'insert', null, 'added', 6, 5 ],
        [ 'equal', 'gap', 'gap', 6, 6 ],
        [ 'change', 'tail old', 'tail new', 7, 7 ],
        [ 'equal', 'footer', 'footer', 8, 8 ]
      ]
    );

    assert.equal( result.script.filter( ( { operation: { type } } ) => type === 'change' ).length, 3 );
  } );

  await t.test( 'runs processors in order and passes results along', () => {
    const calls = [], result = engine( { processors: [
      { process ( result ) { calls.push( 'first' ); return { ...result, original: 'first' } } },
      { process ( result ) { calls.push( result.original ); return { ...result, modified: result.original } } }
    ] } ).process( { original: 'old', modified: 'new' } );

    assert.deepEqual( calls, [ 'first', 'first' ] );
    assert.equal( result.original, 'first' );
    assert.equal( result.modified, 'first' );
  } );

  await t.test( 'allows an empty processor pipeline', () => {
    const result = engine( { processors: [] } ).process( { original: 'old', modified: 'new' } );
    assert.deepEqual( result, { original: 'old', modified: 'new', script: [] } );
  } );
} );

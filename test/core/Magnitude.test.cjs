const assert = require( 'node:assert/strict' );
const { test } = require( 'node:test' );


const { Myers } = require( '../../dist/cjs/algorithms/Myers.js' );
const { Engine } = require( '../../dist/cjs/core/Engine.js' );
const { Hunk } = require( '../../dist/cjs/core/Hunk.js' );
const { Magnitude } = require( '../../dist/cjs/core/Magnitude.js' );


const engine = new Engine( { algorithm: new Myers() } );
const analyze = ( original, modified, context = 1 ) => {
  const result = engine.process( { original, modified } );
  return new Hunk( { context } ).create( result ).map( hunk => new Magnitude( hunk ) );
};


test( 'Magnitude', async t => {
  await t.test( 'calculates absolute magnitude per hunk', () => {
    const [ magnitude ] = analyze( 'a\nold\nremoved\nb\n', 'a\nnew\nb\nadded\n' );

    assert.deepEqual( magnitude.absolute(), { value: 3, baseValue: 12, magnitude: 3 } );
    assert.deepEqual( magnitude.absolute( { metric: 'delta' } ), { value: -2, baseValue: 12, magnitude: 2 } );
  } );

  await t.test( 'calculates relative magnitude with different bases', () => {
    const [ magnitude ] = analyze( 'a\nold\nremoved\nb\n', 'a\nnew\nb\nadded\n' );

    assert.deepEqual( magnitude.relative( { metric: 'inserted', base: 'modified' } ), { value: 5, baseValue: 10, ratio: 0.5 } );
    assert.deepEqual( magnitude.relative( { metric: 'deleted', base: 'combined' } ), { value: 7, baseValue: 22, ratio: 7 / 22 } );
  } );

  await t.test( 'calculates percentages with configurable precision', () => {
    const [ magnitude ] = analyze( 'a\nold\nremoved\nb\n', 'a\nnew\nb\nadded\n' );

    assert.deepEqual( magnitude.percentage(), { value: 3, baseValue: 12, percentage: 25 } );
    assert.deepEqual( magnitude.percentage( { metric: 'inserted', precision: 0 } ), { value: 5, baseValue: 12, percentage: 42 } );
  } );

  await t.test( 'calculates box magnitude and operation counts', () => {
    const [ magnitude ] = analyze( 'a\nold\nremoved\nb\n', 'a\nnew\nb\nadded\n' );

    assert.deepEqual( magnitude.boxes( { total: 8 } ), {
      value: 3, baseValue: 12, insert: 8, delete: 10, segments: [ 3, 4, 0, 1 ], total: 8
    } );
  } );

  await t.test( 'preserves unequal box proportions with minimum segments', () => {
    const original = [ 'x'.repeat( 100 ), 'a', 'o'.repeat( 100 ), 'footer' ].join( '\n' );
    const modified = [ 'x'.repeat( 100 ), 'aaaaa', 'z', 'footer' ].join( '\n' );
    const [ magnitude ] = analyze( original, modified );

    assert.deepEqual( magnitude.boxes(), {
      value: 2, baseValue: 207, insert: 6, delete: 101, segments: [ 1, 2, 0, 2 ], total: 5
    } );

    assert.deepEqual( magnitude.boxes( { total: 2 } ), {
      value: 2, baseValue: 207, insert: 6, delete: 101, segments: [ 1, 1, 0, 0 ], total: 2
    } );
  } );

  await t.test( 'shows changes separately when requested', () => {
    const [ magnitude ] = analyze( 'old', 'new' );

    assert.deepEqual( magnitude.boxes( { change: true } ), {
      value: 3, baseValue: 3, insert: 3, delete: 3, segments: [ 0, 0, 3, 2 ], total: 5
    } );
  } );

  await t.test( 'ignores context lines when counting operations', () => {
    const [ magnitude ] = analyze( 'a\nold\nb', 'a\nnew\nb' );

    assert.deepEqual( magnitude.boxes(), {
      value: 3, baseValue: 5, insert: 3, delete: 3, segments: [ 2, 1, 0, 2 ], total: 5
    } );
  } );

  await t.test( 'calculates separate magnitudes for separate hunks', () => {
    const magnitudes = analyze( 'a\nold\nb\nc\nremoved\nd', 'a\nnew\nb\nc\nadded\nd', 0 );

    assert.equal( magnitudes.length, 2 );
    assert.deepEqual( magnitudes[ 0 ].boxes(), {
      value: 3, baseValue: 3, insert: 3, delete: 3, segments: [ 3, 2, 0, 0 ], total: 5
    } );

    assert.deepEqual( magnitudes[ 1 ].boxes(), {
      value: 5, baseValue: 7, insert: 5, delete: 7, segments: [ 2, 3, 0, 0 ], total: 5
    } );
  } );

  await t.test( 'handles empty input and zero bases', () => {
    const magnitude = new Magnitude( null );

    assert.deepEqual( magnitude.relative( { base: 0 } ), { value: 0, baseValue: 0, ratio: null } );
    assert.deepEqual( magnitude.percentage( { base: 0 } ), { value: 0, baseValue: 0, percentage: null } );

    assert.deepEqual( magnitude.boxes( { base: 0 } ), {
      value: 0, baseValue: 0, insert: 0, delete: 0, segments: [ 0, 0, 0, 5 ], total: 5
    } );
  } );

  await t.test( 'rejects invalid options', () => {
    const [ magnitude ] = analyze( 'old', 'new' );

    for ( const precision of [ -1, 1.5, 101, NaN, Infinity ] ) assert.throws( () => magnitude.percentage( { precision } ), Error );
    for ( const total of [ 0, -1, 1.5, NaN, Infinity ] ) assert.throws( () => magnitude.boxes( { total } ), Error );
    for ( const base of [ -1, NaN, Infinity, 'invalid' ] ) assert.throws( () => magnitude.relative( { base } ), Error );

    assert.throws( () => magnitude.absolute( { metric: 'invalid' } ), Error );
  } );
} );

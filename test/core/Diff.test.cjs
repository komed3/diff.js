const assert = require( 'node:assert/strict' );
const { test } = require( 'node:test' );


const { Myers } = require( '../../dist/cjs/algorithms/Myers.js' );
const { COMPARATORS } = require( '../../dist/cjs/core/Comparator.js' );
const { Diff, diff, factory } = require( '../../dist/cjs/core/Diff.js' );
const { Character } = require( '../../dist/cjs/tokenizers/Character.js' );
const { Word } = require( '../../dist/cjs/tokenizers/Word.js' );


test( 'Diff', async t => {
  await t.test( 'retains inputs and supports formatter chaining', () => {
    const comparison = diff( 'old', 'new', { format: { context: 0 } } );

    assert.ok( comparison instanceof Diff );
    assert.equal( comparison.original, 'old' );
    assert.equal( comparison.modified, 'new' );
    assert.equal( comparison.inline().data.lines.length, 1 );
    assert.equal( comparison.format( 'sideBySide' ).data.rows.length, 1 );
    assert.ok( comparison.unified().html()().includes( 'diff-unified' ) );
    assert.throws( () => comparison.format( 'invalid' ), TypeError );
  } );

  await t.test( 'merges global and call-specific format and hunk options', () => {
    const comparison = diff( 'first\nold\nlast', 'first\nnew\nlast', { format: { context: 0 }, hunk: { context: 0 } } );

    assert.equal( comparison.inline().data.lines.length, 1 );
    assert.equal( comparison.inline( { context: 'all' } ).data.lines.length, 3 );
    assert.equal( comparison.hunks()[ 0 ].lines.length, 1 );
    assert.equal( comparison.hunks( { context: 1 } )[ 0 ].lines.length, 3 );
  } );

  await t.test( 'merges global and call-specific heatmap dimensions', () => {
    const comparison = diff( 'old', 'new', { heatmap: { x: 1, y: 1 } } );

    assert.equal( comparison.heatmap().width, 1 );
    assert.equal( comparison.heatmap( { x: 3 } ).width, 3 );
  } );
} );

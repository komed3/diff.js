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
} );

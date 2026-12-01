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
    assert.ok( comparison.unified().html().out().includes( 'diff-unified' ) );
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

  await t.test( 'resolves algorithms and comparators', () => {
    let calls = 0;
    const algorithm = { diff ( sequence ) { calls++; return new Myers().diff( sequence ) } };
    const named = diff( 'Hello', 'hello', { engine: { algorithm: 'lcs', comparator: 'caseInsensitive' } } );
    const instance = diff( 'Hello', 'hello', { engine: { algorithm, comparator: COMPARATORS.caseInsensitive() } } );
    const d = diff( 'Hello', 'hello', { engine: { algorithm: Myers, comparator: { type: 'caseInsensitive' } } } );

    for ( const { result } of [ named, instance, d ] ) assert.equal( result.script[ 0 ].operation.type, 'equal' );
    assert.equal( calls, 1 );
  } );

  await t.test( 'resolves tokenizer names, instances, constructors and descriptors', () => {
    const options = { format: { granularity: 'token', context: 0 } };
    const comparisons = [
      diff( 'hello world', 'hello there', { ...options, engine: { tokenizer: 'word' } } ),
      diff( 'hello world', 'hello there', { ...options, engine: { tokenizer: new Word() } } ),
      diff( 'hello world', 'hello there', { ...options, engine: { tokenizer: Character } } ),
      diff( 'hello world', 'hello there', { ...options, engine: { tokenizer: { type: 'word', options: { locale: 'en' } } } } )
    ];

    for ( const { result } of comparisons ) assert.ok( result.script[ 0 ].edit );
  } );

  await t.test( 'uses custom tokenizers and similarity options', () => {
    const tokenize = text => Array.from( text, ( value, start ) => ( {
      type: 'custom', value, start, end: start + value.length
    } ) );

    const custom = diff( 'a', 'abcd', {
      engine: { tokenizer: { type: 'custom', options: { callback: tokenize } } },
      similarity: { mode: 'retention' }
    } );

    const instance = diff( 'a', 'abcd', {
      engine: { tokenizer: { tokenize } },
      similarity: { mode: 'similarity' }
    } );

    assert.equal( custom.similarity().get(), 1 );
    assert.equal( instance.similarity().get(), 0.25 );
  } );

  await t.test( 'reuses options through the factory', () => {
    const d = factory( { engine: { comparator: 'caseInsensitive' }, format: { context: 0 } } );

    assert.equal( d( 'same', 'SAME' ).result.script[ 0 ].operation.type, 'equal' );
    assert.equal( d( 'old', 'new' ).inline().data.lines.length, 1 );
  } );
} );

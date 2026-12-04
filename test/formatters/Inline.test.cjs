const assert = require( 'node:assert/strict' );
const { test } = require( 'node:test' );


const { Myers } = require( '../../dist/cjs/algorithms/Myers.js' );
const { Engine } = require( '../../dist/cjs/core/Engine.js' );
const { Inline } = require( '../../dist/cjs/formatters/Inline.js' );
const { Word } = require( '../../dist/cjs/tokenizers/Word.js' );


const algorithm = new Myers();
const engine = ( options ) => new Engine( { algorithm, ...options } );
const format = ( original, modified, options, engineOptions ) =>
  new Inline( options ).format( engine( engineOptions ).process( { original, modified } ) );


test( 'Inline', async t => {
  await t.test( 'formats changed lines', () => {
    const result = format( 'old', 'new', { context: 0 } );

    assert.deepEqual( result, { granularity: 'line', lines: [ {
      number: 1, tokens: [ { type: 'delete', value: 'old' }, { type: 'insert', value: 'new' } ],
      ending: { original: '', modified: '' }, type: 'change'
    } ] } );
  } );

  await t.test( 'preserves unchanged lines', () => {
    const { lines } = format( 'first\nold\nlast', 'first\nnew\nlast', { context: 1 } );

    assert.deepEqual( lines, [ {
      number: 1, tokens: [ { type: 'equal', value: 'first' } ],
      ending: { original: '\n', modified: '\n' }, type: 'equal'
    }, {
      number: 2, tokens: [ { type: 'delete', value: 'old' }, { type: 'insert', value: 'new' } ],
      ending: { original: '\n', modified: '\n' }, type: 'change'
    }, {
      number: 3, tokens: [ { type: 'equal', value: 'last' } ],
      ending: { original: '', modified: '' }, type: 'equal'
    } ] );
  } );

  await t.test( 'preserves unchanged input with all context', () => {
    const { lines } = format( 'first\nlast', 'first\nlast', { context: 'all' } );

    assert.deepEqual( lines, [ {
      number: 1, tokens: [ { type: 'equal', value: 'first' } ],
      ending: { original: '\n', modified: '\n' }, type: 'equal'
    }, {
      number: 2, tokens: [ { type: 'equal', value: 'last' } ],
      ending: { original: '', modified: '' }, type: 'equal'
    } ] );
  } );

  await t.test( 'indicates omitted lines through line numbers', () => {
    const { lines } = format( 'old\none\ntwo\nthree\nlast', 'new\none\ntwo\nthree\nend', { context: 0 } );

    assert.deepEqual( lines, [ {
      number: 1, type: 'change', tokens: [ { type: 'delete', value: 'old' }, { type: 'insert', value: 'new' } ],
      ending: { original: '\n', modified: '\n' }
    }, {
      original: { start: 1, length: 3 }, modified: { start: 1, length: 3 }
    }, {
      number: 5, type: 'change', tokens: [ { type: 'delete', value: 'last' }, { type: 'insert', value: 'end' } ],
      ending: { original: '', modified: '' }
    } ] );
  } );

  await t.test( 'numbers inserted lines on the modified side', () => {
    const { lines } = format( 'first\nlast', 'first\nadded\nlast', { context: 0 } );

    assert.deepEqual( lines, [ {
      number: 2, tokens: [ { type: 'insert', value: 'added' } ],
      ending: { original: null, modified: '\n' }, type: 'insert'
    } ] );
  } );

  await t.test( 'numbers deleted lines on the original side', () => {
    const { lines } = format( 'first\nremoved\nlast', 'first\nlast', { context: 0 } );

    assert.deepEqual( lines, [ {
      number: 2, tokens: [ { type: 'delete', value: 'removed' } ],
      ending: { original: '\n', modified: null }, type: 'delete'
    } ] );
  } );

  await t.test( 'uses token granularity for changed lines', () => {
    const { lines } = format( 'hello world', 'hello there', { context: 0, granularity: 'token' }, {
      tokenizer: new Word()
    } );

    assert.deepEqual( lines, [ { number: 1, tokens: [
      { type: 'equal', value: 'hello ' }, { type: 'delete', value: 'world' }, { type: 'insert', value: 'there' }
    ], ending: { original: '', modified: '' }, type: 'change' } ] );
  } );

  await t.test( 'falls back to line granularity without token edits', () => {
    const { lines } = format( 'old', 'new', { context: 0, granularity: 'token' } );

    assert.deepEqual( lines[ 0 ].tokens, [ { type: 'delete', value: 'old' }, { type: 'insert', value: 'new' } ] );
    assert.deepEqual( lines[ 0 ].ending, { original: '', modified: '' } );
  } );

  await t.test( 'preserves different line endings separately from tokens', () => {
    const { lines } = format( 'text\n', 'text\r\n', { context: 0 } );

    assert.deepEqual( lines, [ {
      number: 1, tokens: [ { type: 'delete', value: 'text' }, { type: 'insert', value: 'text' } ],
      ending: { original: '\n', modified: '\r\n' }, type: 'change'
    } ] );
  } );

  await t.test( 'preserves empty input', () => {
    assert.deepEqual( format( '', '', { context: 'all' } ), { granularity: 'line', lines: [] } );
  } );

  await t.test( 'rejects invalid granularity', () => {
    assert.throws( () => new Inline( { granularity: 'character' } ), Error );
  } );
} );

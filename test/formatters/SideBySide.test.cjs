const assert = require( 'node:assert/strict' );
const { test } = require( 'node:test' );


const { Myers } = require( '../../dist/cjs/algorithms/Myers.js' );
const { Engine } = require( '../../dist/cjs/core/Engine.js' );
const { SideBySide } = require( '../../dist/cjs/formatters/SideBySide.js' );
const { Word } = require( '../../dist/cjs/tokenizers/Word.js' );


const algorithm = new Myers();
const engine = ( options ) => new Engine( { algorithm, ...options } );
const format = ( original, modified, options, engineOptions ) =>
  new SideBySide( options ).format( engine( engineOptions ).process( { original, modified } ) );


test( 'SideBySide', async t => {
  await t.test( 'aligns changed and unchanged lines', () => {
    const { rows } = format( 'first\nold\nlast', 'first\nnew\nlast', { context: 'all' } );

    assert.deepEqual( rows, [ {
      original: { number: 1, tokens: [ { type: 'equal', value: 'first' } ], ending: { original: '\n', modified: '\n' }, type: 'equal' },
      modified: { number: 1, tokens: [ { type: 'equal', value: 'first' } ], ending: { original: '\n', modified: '\n' }, type: 'equal' }
    }, {
      original: { number: 2, tokens: [ { type: 'delete', value: 'old' } ], ending: { original: '\n', modified: '\n' }, type: 'delete' },
      modified: { number: 2, tokens: [ { type: 'insert', value: 'new' } ], ending: { original: '\n', modified: '\n' }, type: 'insert' }
    }, {
      original: { number: 3, tokens: [ { type: 'equal', value: 'last' } ], ending: { original: '', modified: '' }, type: 'equal' },
      modified: { number: 3, tokens: [ { type: 'equal', value: 'last' } ], ending: { original: '', modified: '' }, type: 'equal' }
    } ] );
  } );

  await t.test( 'keeps inserted and deleted lines on their own sides', () => {
    const { rows } = format( 'first\nremoved\nlast', 'first\nadded\nlast', { context: 0 } );

    assert.deepEqual( rows, [ {
      original: { number: 2, tokens: [ { type: 'delete', value: 'removed' } ], ending: { original: '\n', modified: '\n' }, type: 'delete' },
      modified: { number: 2, tokens: [ { type: 'insert', value: 'added' } ], ending: { original: '\n', modified: '\n' }, type: 'insert' }
    } ] );
  } );

  await t.test( 'preserves independent line numbers', () => {
    const { rows } = format( 'first\nlast', 'first\nadded\nlast', { context: 'all' } );

    assert.deepEqual(
      rows.map( ( { original, modified } ) => [ original?.number ?? null, modified?.number ?? null ] ),
      [ [ 1, 1 ], [ null, 2 ], [ 2, 3 ] ]
    );
  } );

  await t.test( 'splits token operations across both sides', () => {
    const { rows } = format( 'hello world', 'hello there', { context: 0, granularity: 'token' }, {
      tokenizer: new Word()
    } );

    assert.deepEqual( rows, [ { original: {
      number: 1, tokens: [ { type: 'equal', value: 'hello ' }, { type: 'delete', value: 'world' } ],
      ending: { original: '', modified: '' }, type: 'delete'
    }, modified: {
      number: 1, tokens: [ { type: 'equal', value: 'hello ' }, { type: 'insert', value: 'there' } ],
      ending: { original: '', modified: '' }, type: 'insert'
    } } ] );
  } );

  await t.test( 'carries both endings when they differ', () => {
    const { rows } = format( 'text\n', 'text\r\n', { context: 0 } );

    assert.deepEqual( rows, [ {
      original: { number: 1, tokens: [ { type: 'delete', value: 'text' } ], ending: { original: '\n', modified: '\r\n' }, type: 'delete' },
      modified: { number: 1, tokens: [ { type: 'insert', value: 'text' } ], ending: { original: '\n', modified: '\r\n' }, type: 'insert' }
    } ] );
  } );
} );

const assert = require( 'node:assert/strict' );
const { test } = require( 'node:test' );
const { formatInline, formatSideBySide, formatUnified } = require( './utils.cjs' );


const { Word } = require( '../../dist/cjs/tokenizers/Word.js' );
const { ANSI } = require( '../../dist/cjs/renderers/ANSI.js' );
const render = ( data, options = {} ) => new ANSI( options ).render( data )();


test( 'ANSI', async t => {
  await t.test( 'renders token changes at token granularity', () => {
    assert.equal(
      render( formatInline( 'old', 'new', { granularity: 'token' } ) ),
      '\x1b[2m1\x1b[0m \x1b[2m1\x1b[0m   \x1b[1;41;97mold\x1b[0m\x1b[1;42;97mnew\x1b[0m'
    );
  } );

  await t.test( 'passes token values without rendering them at line granularity', () => {
    const output = render( formatInline( 'old', 'new' ), { token: () => {
      throw new Error( 'Token renderer should not run' );
    } } );

    assert.equal( output, '\x1b[2m1\x1b[0m \x1b[2m1\x1b[0m   oldnew' );
  } );

  await t.test( 'renders token edits from the configured tokenizer', () => {
    assert.equal(
      render( formatInline( 'hello world', 'hello there', { context: 0, granularity: 'token' }, { tokenizer: new Word() } ) ),
      '\x1b[2m1\x1b[0m \x1b[2m1\x1b[0m   hello \x1b[1;41;97mworld\x1b[0m\x1b[1;42;97mthere\x1b[0m'
    );
  } );

  await t.test( 'does not render unchanged line endings', () => {
    const data = formatInline( 'same\r\n', 'same\r\n', { context: 'all' } );
    assert.equal( render( data ), '\x1b[2m1\x1b[0m \x1b[2m1\x1b[0m   same' );
  } );
} );

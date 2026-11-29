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

  await t.test( 'renders changed line endings', () => {
    const data = formatInline( 'same\n', 'same\r\n', { context: 0 } );
    assert.equal( render( data ), '\x1b[2m1\x1b[0m \x1b[2m1\x1b[0m   samesame \x1b[33m[LF → CRLF]\x1b[0m' );
  } );

  await t.test( 'renders missing line endings as EOF', () => {
    const data = formatInline( 'same\n', 'same', { context: 0 } );
    assert.equal( render( data ), '\x1b[2m1\x1b[0m \x1b[2m1\x1b[0m   samesame \x1b[33m[LF → EOF]\x1b[0m' );
  } );

  await t.test( 'renders side-by-side rows with side markers', () => {
    const data = formatSideBySide( 'old', 'new' );
    assert.equal( render( data ), '\x1b[2m1\x1b[0m   \x1b[1;31m-\x1b[0m old\n  \x1b[2m1\x1b[0m \x1b[1;32m+\x1b[0m new' );
  } );

  await t.test( 'renders changed line endings in side-by-side output', () => {
    assert.equal(
      render( formatSideBySide( 'same\n', 'same\r\n', { context: 0 } ) ),
      '\x1b[2m1\x1b[0m   \x1b[1;31m-\x1b[0m same \x1b[33m[LF → CRLF]\x1b[0m\n  ' +
      '\x1b[2m1\x1b[0m \x1b[1;32m+\x1b[0m same \x1b[33m[LF → CRLF]\x1b[0m'
    );
  } );

  await t.test( 'renders unified headers, lines and hunk separators', () => {
    assert.equal(
      render( formatUnified( 'first\nold\nmiddle\nremoved\nlast', 'first\nnew\nmiddle\nadded\nlast', { context: 0 } ) ),
      '\x1b[1;36m@@ -2,1 +2,1 @@\x1b[0m\n\x1b[2m2\x1b[0m \x1b[2m2\x1b[0m   old\n\n\x1b[2m2\x1b[0m ' +
      '\x1b[2m2\x1b[0m   new\n\n\n\x1b[1;36m@@ -4,1 +4,1 @@\x1b[0m\n\x1b[2m4\x1b[0m \x1b[2m4\x1b[0m   ' +
      'removed\n\n\x1b[2m4\x1b[0m \x1b[2m4\x1b[0m   added\n'
    );
  } );
} );

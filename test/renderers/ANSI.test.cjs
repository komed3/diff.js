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
} );

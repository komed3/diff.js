const assert = require( 'node:assert/strict' );
const { test } = require( 'node:test' );
const { formatInline, formatSideBySide, formatUnified } = require( './utils.cjs' );


const { Word } = require( '../../dist/cjs/tokenizers/Word.js' );
const { HTML } = require( '../../dist/cjs/renderers/HTML.js' );
const render = ( data, options = {} ) => new HTML( options ).render( data )();


test( 'HTML', async t => {
  await t.test( 'renders token changes at token granularity', () => {
    const output = render( formatInline( 'old', 'new', { granularity: 'token' } ) );

    assert.match( output, /<del class="diff-delete">old<\/del>/ );
    assert.match( output, /<ins class="diff-insert">new<\/ins>/ );
    assert.ok( output.includes( '<div class="diff-content">' ) );
  } );
} );

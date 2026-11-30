const assert = require( 'node:assert/strict' );
const { test } = require( 'node:test' );
const { formatInline, formatSideBySide, formatUnified } = require( './utils.cjs' );


const { Word } = require( '../../dist/cjs/tokenizers/Word.js' );
const { HTML } = require( '../../dist/cjs/renderers/HTML.js' );
const render = ( data, options = {} ) => new HTML( options ).render( data )();


test( 'HTML', async t => {} );

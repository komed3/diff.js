const assert = require( 'node:assert/strict' );
const { test } = require( 'node:test' );
const { formatInline, formatSideBySide, formatUnified } = require( './utils.cjs' );


const { Word } = require( '../../dist/cjs/tokenizers/Word.js' );
const { ANSI } = require( '../../dist/cjs/renderers/ANSI.js' );
const render = ( data, options = {} ) => new ANSI( options ).render( data )();


test( 'ANSI', async t => {} );

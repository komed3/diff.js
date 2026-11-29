const assert = require( 'node:assert/strict' );
const { test } = require( 'node:test' );
const { formatInline, formatSideBySide, formatUnified } = require( './utils.cjs' );


const { Word } = require( '../../dist/cjs/tokenizers/Word.js' );
const { ASCII } = require('../../dist/cjs/renderers/ASCII.js');
const render = ( data, options = {} ) => new ASCII( options ).render( data )();

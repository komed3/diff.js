const assert = require( 'node:assert/strict' );
const { test } = require( 'node:test' );
const { formatInline, formatSideBySide, formatUnified } = require( './utils.cjs' );


const { Word } = require( '../../dist/cjs/tokenizers/Word.js' );
const { ASCII } = require('../../dist/cjs/renderers/ASCII.js');
const render = ( data, options = {} ) => new ASCII( options ).render( data )();


test( 'ASCII', async t => {
  await t.test( 'passes token values without rendering them at line granularity', () => {
    const output = render( formatInline( 'old', 'new' ), { token: () => {
      throw new Error( 'Token renderer should not run' );
    } } );

    assert.equal( output, '1 1   oldnew' );
  } );
} );

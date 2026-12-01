const assert = require( 'node:assert/strict' );
const { test } = require( 'node:test' );


const { Output } = require( '../../dist/cjs/core/Output.js' );

const data = { granularity: 'line', lines: [ {
  number: 1, tokens: [ { type: 'delete', value: 'old' }, { type: 'insert', value: 'new' } ],
  ending: { original: '', modified: '' }
} ] };


test( 'Output', async t => {
  await t.test( 'serializes formatter data as JSON', () => {
    assert.equal( new Output( data ).json(), JSON.stringify( data ) );
  } );

  await t.test( 'dispatches to built-in renderers', () => {
    const output = new Output( data );

    assert.equal( output.render( 'ansi' )(), output.ansi()() );
    assert.equal( output.render( 'ascii' )(), output.ascii()() );
    assert.equal( output.render( 'html' )(), output.html()() );
    assert.throws( () => output.render( 'invalid' ), TypeError );
  } );

  await t.test( 'overrides inherited render options per call', () => {
    const output = new Output( data, { line: ( _, tokens ) => `global:${ tokens.join( '' ) }` } );

    assert.equal( output.ascii()(), 'global:oldnew' );
    assert.equal( output.ascii( { line: () => 'local' } )(), 'local' );
  } );

  await t.test( 'supports custom renderers and options', () => {
    class CustomRenderer {
      constructor ( options ) { this.options = options }
      render ( { granularity } ) { return () => `${ this.options.prefix }${ granularity }` }
    }

    assert.equal( new Output( data ).custom( CustomRenderer, { prefix: 'custom:' } )(), 'custom:line' );
  } );
} );

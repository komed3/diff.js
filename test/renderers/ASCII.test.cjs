const assert = require( 'node:assert/strict' );
const { test } = require( 'node:test' );
const { formatInline, formatSideBySide, formatUnified } = require( './utils.cjs' );


const { Word } = require( '../../dist/cjs/tokenizers/Word.js' );
const { ASCII } = require( '../../dist/cjs/renderers/ASCII.js' );
const render = ( data, options ) => new ASCII( options ).render( data ).out();


test( 'ASCII', async t => {
  await t.test( 'renders token changes at token granularity', () => {
    assert.equal( render( formatInline( 'old', 'new', { granularity: 'token' } ) ), '1 1     -[old]+[new]' );
  } );

  await t.test( 'passes token values without rendering them at line granularity', () => {
    const output = render( formatInline( 'old', 'new' ), { token: () => {
      throw new Error( 'Token renderer should not run' );
    } } );

    assert.equal( output, '1 1     oldnew' );
  } );

  await t.test( 'renders token edits from the configured tokenizer', () => {
    const data = formatInline( 'hello world', 'hello there', { context: 0, granularity: 'token' }, { tokenizer: new Word() } );
    assert.equal( render( data ), '1 1     hello -[world]+[there]' );
  } );

  await t.test( 'does not render unchanged line endings', () => {
    assert.equal( render( formatInline( 'same\r\n', 'same\r\n', { context: 'all' } ) ), '1 1     same' );
  } );

  await t.test( 'renders changed line endings', () => {
    assert.equal( render( formatInline( 'same\n', 'same\r\n', { context: 0 } ) ), '1 1     samesame [LF -> CRLF]' );
  } );

  await t.test( 'renders missing line endings as EOF', () => {
    assert.equal( render( formatInline( 'same\n', 'same', { context: 0 } ) ), '1 1     samesame [LF -> EOF]' );
  } );

  await t.test( 'renders side-by-side rows with side markers', () => {
    assert.equal( render( formatSideBySide( 'old', 'new' ) ), '1    -  old\n  1  +  new' );
  } );

  await t.test( 'renders changed line endings in side-by-side output', () => {
    assert.equal(
      render( formatSideBySide( 'same\n', 'same\r\n', { context: 0 } ) ),
      '1    -  same [LF -> CRLF]\n  1  +  same [LF -> CRLF]'
    );
  } );

  await t.test( 'renders unified headers, lines and hunk separators', () => {
    const data = formatUnified( 'first\nold\nmiddle\nremoved\nlast', 'first\nnew\nmiddle\nadded\nlast', { context: 0 } );
    assert.equal( render( data ), '@@ -2,1 +2,1 @@\n2 2     old\n2 2     new\n\n\n@@ -4,1 +4,1 @@\n4 4     removed\n4 4     added\n' );
  } );

  await t.test( 'renders changed line endings in unified output', () => {
    const data = formatUnified( 'same\n', 'same\r\n', { context: 0 } );
    assert.equal( render( data ), '@@ -1,1 +1,1 @@\n1 1     same [LF -> CRLF]\n1 1     same [LF -> CRLF]\n' );
  } );

  await t.test( 'renders requested magnitudes', () => {
    const data = formatUnified( 'first\nold\nlast', 'first\nnew\nlast', { context: 1, magnitude: { percentage: {}, boxes: {} } } );
    const { magnitude } = data.hunks[ 0 ], output = render( data );

    assert.deepEqual( magnitude.percentage, { value: 1, baseValue: 3, percentage: 33.3 } );
    assert.deepEqual( magnitude.boxes, { value: 1, baseValue: 3, insert: 1, delete: 1, segments: [ 1, 1, 0, 3 ], total: 5 } );
    assert.ok( output.startsWith( '@@ -1,3 +1,3 @@  33.3% +1 -1 [+-   ]\n' ) );
  } );

  await t.test( 'renders no output for identical input', () => {
    assert.equal( render( formatInline( 'same', 'same' ) ), '' );
  } );

  await t.test( 'renders insertions with a positive marker', () => {
    assert.equal( render( formatSideBySide( 'first\nlast', 'first\nadded\nlast', { context: 0 } ) ), '  2  +  added\n' );
  } );

  await t.test( 'renders deletions with a negative marker', () => {
    assert.equal( render( formatSideBySide( 'first\nremoved\nlast', 'first\nlast', { context: 0 } ) ), '2    -  removed\n' );
  } );

  await t.test( 'preserves empty lines in changes', () => {
    assert.equal( render( formatSideBySide( 'first\nlast', 'first\n\nlast', { context: 0 } ) ), '  2  +  \n' );
  } );
} );

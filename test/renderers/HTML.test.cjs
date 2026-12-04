const assert = require( 'node:assert/strict' );
const { test } = require( 'node:test' );
const { formatInline, formatSideBySide, formatUnified } = require( './utils.cjs' );


const { Word } = require( '../../dist/cjs/tokenizers/Word.js' );
const { HTML } = require( '../../dist/cjs/renderers/HTML.js' );
const render = ( data, options ) => new HTML( options ).render( data ).out();


test( 'HTML', async t => {
  await t.test( 'renders token changes at token granularity', () => {
    const output = render( formatInline( 'old', 'new', { granularity: 'token' } ) );

    assert.match( output, /<del class="diff-delete">old<\/del>/ );
    assert.match( output, /<ins class="diff-insert">new<\/ins>/ );
    assert.ok( output.includes( '<div class="diff-inline">' ) );
  } );

  await t.test( 'passes token values without rendering them at line granularity', () => {
    const output = render( formatInline( '<old & "text">', "new > 'value'" ), {
      token: () => { throw new Error( 'Token renderer should not run' ); }
    } );

    assert.ok( output.includes( '&lt;old &amp; &quot;text&quot;&gt;' ) );
    assert.ok( output.includes( 'new &gt; &#39;value&#39;' ) );
    assert.ok( ! output.includes( '<old' ) );
  } );

  await t.test( 'renders token edits from the configured tokenizer', () => {
    const output = render( formatInline( 'hello world', 'hello there', { context: 0, granularity: 'token' }, {
      tokenizer: new Word()
    } ) );

    assert.ok( output.includes( '<span class="diff-equal">hello </span>' ) );
    assert.ok( output.includes( '<del class="diff-delete">world</del>' ) );
    assert.ok( output.includes( '<ins class="diff-insert">there</ins>' ) );
  } );

  await t.test( 'does not render unchanged line endings', () => {
    const output = render( formatInline( 'same\r\n', 'same\r\n', { context: 'all' } ) );

    assert.ok( ! output.includes( 'diff-ending' ) );
    assert.ok( output.includes( 'same' ) );
  } );

  await t.test( 'renders changed line endings', () => {
    const output = render( formatInline( 'same\n', 'same\r\n', { context: 0 } ) );

    assert.ok( output.includes( 'LF &rarr; CRLF' ) );
    assert.ok( output.includes( 'diff-ending' ) );
  } );

  await t.test( 'renders missing line endings as EOF', () => {
    const output = render( formatInline( 'same\n', 'same', { context: 0 } ) );
    assert.ok( output.includes( 'LF &rarr; EOF' ) );
  } );

  await t.test( 'renders side-by-side rows in separate containers', () => {
    const output = render( formatSideBySide( 'old', 'new', { granularity: 'token' } ) );

    assert.ok( output.includes( '<table class="diff-side-by-side">' ) );
    assert.ok( output.includes( '<tr class="diff-row">' ) );
    assert.ok( output.includes( '<td class="diff-original">' ) );
    assert.ok( output.includes( '<td class="diff-modified">' ) );
    assert.ok( output.includes( '<del class="diff-delete">old</del>' ) );
    assert.ok( output.includes( '<ins class="diff-insert">new</ins>' ) );
  } );

  await t.test( 'renders changed line endings in side-by-side output', () => {
    const output = render( formatSideBySide( 'same\n', 'same\r\n', { context: 0 } ) );

    assert.equal( ( output.match( /diff-ending/g ) || [] ).length, 2 );
    assert.ok( output.includes( 'LF &rarr; CRLF' ) );
  } );

  await t.test( 'renders empty cells for missing sides', () => {
    const output = render( formatSideBySide( 'first\nlast', 'first\nadded\nlast', { context: 0, granularity: 'token' } ) );

    assert.ok( output.includes( '<td class="diff-original"></td>' ) );
    assert.ok( output.includes( '<td class="diff-modified">' ) );
    assert.ok( output.includes( '<ins class="diff-insert">added</ins>' ) );
  } );

  await t.test( 'renders unified headers, lines and hunks', () => {
    const output = render( formatUnified( 'first\nold\nmiddle\nremoved\nlast', 'first\nnew\nmiddle\nadded\nlast', {
      context: 0, granularity: 'token'
    } ) );

    assert.ok( output.startsWith( '<div class="diff-unified">' ) );
    assert.ok( output.includes( '<section class="diff-hunk">' ) );
    assert.ok( output.includes( '<div class="diff-hunk-header">@@ -2,1 +2,1 @@</div>' ) );
    assert.ok( output.includes( '<div class="diff-hunk-lines">' ) );
    assert.ok( output.includes( '<del class="diff-delete">old</del>' ) );
    assert.ok( output.includes( '<ins class="diff-insert">new</ins>' ) );
    assert.ok( output.includes( '<div class="diff-hunk-header">@@ -4,1 +4,1 @@</div>' ) );
  } );

  await t.test( 'renders changed line endings in unified output', () => {
    const output = render( formatUnified( 'same\n', 'same\r\n', { context: 0 } ) );

    assert.ok( output.includes( 'LF &rarr; CRLF' ) );
    assert.equal( ( output.match( /diff-ending/g ) || [] ).length, 2 );
  } );

  await t.test( 'renders requested magnitudes', () => {
    const output = render( formatUnified( 'first\nold\nlast', 'first\nnew\nlast', {
      context: 1, magnitude: { percentage: {}, boxes: {} }
    } ) );

    assert.ok( output.includes( 'diff-magnitude-percentage' ) );
    assert.ok( output.includes( '25%' ) );
    assert.ok( output.includes( 'diff-magnitude-insert' ) );
    assert.ok( output.includes( 'diff-magnitude-delete' ) );
    assert.ok( output.includes( 'diff-magnitude-boxes' ) );
    assert.ok( output.includes( 'diff-magnitude-box-insert' ) );
    assert.ok( output.includes( 'diff-magnitude-box-delete' ) );
    assert.ok( output.includes( 'diff-magnitude-box-equal' ) );
  } );

  await t.test( 'renders changes with a separate box class when requested', () => {
    const output = render( formatUnified( 'first\nold\nlast', 'first\nnew\nlast', {
      context: 1, magnitude: { boxes: { change: true } }
    } ) );

    assert.ok( output.includes( 'diff-magnitude-box-change' ) );
  } );

  await t.test( 'renders no output for identical input', () => {
    assert.equal( render( formatInline( 'same', 'same' ) ), '' );
  } );

  await t.test( 'renders insertions', () => {
    const output = render( formatSideBySide( 'first\nlast', 'first\nadded\nlast', { context: 0, granularity: 'token' } ) );
    assert.ok( output.includes( '<ins class="diff-insert">added</ins>' ) );
  } );

  await t.test( 'renders deletions', () => {
    const output = render( formatSideBySide( 'first\nremoved\nlast', 'first\nlast', { context: 0, granularity: 'token' } ) );
    assert.ok( output.includes( '<del class="diff-delete">removed</del>' ) );
  } );

  await t.test( 'preserves empty lines in changes', () => {
    const output = render( formatSideBySide( 'first\nlast', 'first\n\nlast', { context: 0 } ) );
    assert.ok( output.includes( '<td class="diff-modified"><div class="diff-line diff-line-modified diff-line-insert">' ) );
  } );

  await t.test( 'does not include newline characters in the output', () => {
    const outputs = [
      render( formatInline( 'old', 'new', { granularity: 'token' } ) ),
      render( formatSideBySide( 'old', 'new', { granularity: 'token' } ) ),
      render( formatUnified( 'old', 'new', { granularity: 'token' } ) )
    ];

    for ( const output of outputs ) assert.doesNotMatch( output, /[\r\n]/ );
  } );
} );

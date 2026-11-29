const { Myers } = require( '../../dist/cjs/algorithms/Myers.js' );
const { Engine } = require( '../../dist/cjs/core/Engine.js' );
const { Inline } = require( '../../dist/cjs/formatters/Inline.js' );
const { SideBySide } = require( '../../dist/cjs/formatters/SideBySide.js' );
const { Unified } = require( '../../dist/cjs/formatters/Unified.js' );


const algorithm = new Myers();
const engine = ( options ) => new Engine( { algorithm, ...options } );


module.exports = {
  formatInline: ( original, modified, options = {}, engineOptions = {} ) =>
    new Inline( options ).format( engine( engineOptions ).process( { original, modified } ) ),
  formatSideBySide: ( original, modified, options = {}, engineOptions = {} ) =>
    new SideBySide( options ).format( engine( engineOptions ).process( { original, modified } ) ),
  formatUnified: ( original, modified, options = {}, engineOptions = {} ) =>
    new Unified( options ).format( engine( engineOptions ).process( { original, modified } ) )
};

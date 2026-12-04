const assert = require( 'node:assert/strict' );
const { test } = require( 'node:test' );


const { Myers } = require( '../../dist/cjs/algorithms/Myers.js' );
const { Engine } = require( '../../dist/cjs/core/Engine.js' );
const { Compare } = require( '../../dist/cjs/processors/Compare.js' );
const { Defragment } = require( '../../dist/cjs/processors/Defragment.js' );
const { Character } = require( '../../dist/cjs/tokenizers/Character.js' );


const algorithm = new Myers();
const create = ( original, modified, maxGap = 1 ) => new Engine( {
  algorithm, tokenizer: new Character(), processors: [ new Compare(), new Defragment( { maxGap } ) ]
} ).process( { original, modified } );

const assert = require( 'node:assert/strict' );
const { test } = require( 'node:test' );


const { Myers } = require( '../../dist/cjs/algorithms/Myers.js' );
const { COMPARATORS } = require( '../../dist/cjs/core/Comparator.js' );
const { Engine } = require( '../../dist/cjs/core/Engine.js' );
const { Compare } = require( '../../dist/cjs/processors/Compare.js' );
const { Normalize } = require( '../../dist/cjs/processors/Normalize.js' );
const { Character } = require( '../../dist/cjs/tokenizers/Character.js' );

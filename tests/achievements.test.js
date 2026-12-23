'use strict';

const assert = require( 'node:assert/strict' );
const fs = require( 'node:fs' );
const path = require( 'node:path' );
const test = require( 'node:test' );
const vm = require( 'node:vm' );

const context = { Intl, GetLanguage: () => 'en' };

vm.createContext( context );
vm.runInContext(
	fs.readFileSync( path.join( __dirname, '..', 'scripts', 'community', 'achievements.js' ), 'utf8' ) + '\nthis.exports = { GetAchievementProgress };',
	context,
);

const { GetAchievementProgress } = context.exports;

test( 'GetAchievementProgress formats the progress of a locked achievement', () =>
{
	const result = GetAchievementProgress(
		{ api_name: 'A', internal_key: 1, min_progress: 0, max_progress: 25000 },
		{ progress: 5000 },
	);

	assert.deepEqual( { ...result }, { progressText: '5,000 / 25,000', progressWidth: '20%' } );
} );

test( 'GetAchievementProgress uses the minimum when Steam sends no progress', () =>
{
	const result = GetAchievementProgress( { api_name: 'A', internal_key: 1, min_progress: 0, max_progress: 10 }, {} );

	assert.deepEqual( { ...result }, { progressText: '0 / 10', progressWidth: '0%' } );
} );

test( 'GetAchievementProgress has nothing to show without a range, player data or when unlocked', () =>
{
	const range = { api_name: 'A', internal_key: 1, min_progress: 0, max_progress: 10 };

	for( const [ schema, user ] of [
		[ undefined, { progress: 5 } ],
		[ { api_name: 'A', internal_key: 1 }, { progress: 5 } ],
		[ { ...range, max_progress: 0 }, { progress: 0 } ],
		[ range, undefined ],
		[ range, { unlocked: true, unlock_time: 1, progress: 10 } ],
	] )
	{
		assert.deepEqual( { ...GetAchievementProgress( schema, user ) }, { progressText: null, progressWidth: null } );
	}
} );

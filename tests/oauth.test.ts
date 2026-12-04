import {test} from 'node:test';
import assert from 'node:assert/strict';
import {oauthFailure,oauthMessages} from '../src/services/oauth-errors';
test('OAuth failures use safe categories without exposing provider content',()=>{
 assert.equal(oauthFailure('access_denied'),'cancelled');
 assert.equal(oauthFailure('user_banned'),'unauthorized');
 assert.equal(oauthFailure('flow_state_expired'),'expired');
 assert.equal(oauthFailure('bad_code_verifier'),'expired');
 assert.equal(oauthFailure('server_error'),'provider');
 assert.equal(oauthFailure(null),'provider');
 assert.equal(oauthFailure('<script>secret</script>'),'provider');
 assert.ok(!oauthMessages.provider.includes('secret'));
});

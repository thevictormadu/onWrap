import { test } from 'node:test';
import assert from 'node:assert/strict';
import { publicAvatarUrl } from '../lib/recap-avatar.ts';

test('only accepts public numbered avatars on GitHub’s canonical host', () => {
  assert.equal(publicAvatarUrl('https://avatars.githubusercontent.com/u/583231?v=4&s=900'), 'https://avatars.githubusercontent.com/u/583231?s=96&v=4');
  for (const value of ['http://avatars.githubusercontent.com/u/1', 'https://avatars.githubusercontent.com.example.com/u/1', 'https://user@avatars.githubusercontent.com/u/1', 'https://avatars.githubusercontent.com:8443/u/1', 'https://avatars.githubusercontent.com/private', null]) {
    assert.equal(publicAvatarUrl(value), null);
  }
});

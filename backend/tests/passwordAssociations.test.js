import { describe, it, expect } from '@jest/globals';
import express from 'express';
import request from 'supertest';
import { createPasswordAssociationRouter } from '../src/routes/passwordAssociations.routes.js';
import { passwordAssociations } from '../src/config/passwordAssociations.js';

// Deliberately synthetic fixtures: never production identifiers.
const fixture = { PASSWORD_ASSOCIATION_ORIGIN: 'https://credentials.example.test', ANDROID_APPLICATION_ID: 'test.fixture.app', ANDROID_SHA256_CERT_FINGERPRINTS: Array(32).fill('AB').join(':'), APPLE_APPLICATION_IDENTIFIER: 'TESTTEAM01.test.fixture.app' };
describe('public password associations', () => {
  it('does not advertise an unconfigured app', async () => {
    const app = express().use('/.well-known', createPasswordAssociationRouter({}));
    await request(app).get('/.well-known/assetlinks.json').expect(404).expect('Cache-Control', 'no-store');
  });
  it('serves JSON publicly without redirects and includes both DAL targets', async () => {
    const app = express().use('/.well-known', createPasswordAssociationRouter(fixture));
    const android = await request(app).get('/.well-known/assetlinks.json').expect(200).expect('Content-Type', /application\/json/);
    expect(android.body.map(value => value.target.namespace)).toEqual(['web', 'android_app']);
    const apple = await request(app).get('/.well-known/apple-app-site-association').expect(200);
    expect(apple.body.webcredentials.apps).toEqual([fixture.APPLE_APPLICATION_IDENTIFIER]);
  });
  it('rejects invalid or partial configuration', () => {
    for (const override of [{ PASSWORD_ASSOCIATION_ORIGIN: 'http://localhost:3000' }, { PASSWORD_ASSOCIATION_ORIGIN: 'https://example.test/api' }, { ANDROID_SHA256_CERT_FINGERPRINTS: '' }, { APPLE_APPLICATION_IDENTIFIER: 'invalid' }]) {
      expect(() => passwordAssociations({ ...fixture, ...override })).toThrow();
    }
  });
});

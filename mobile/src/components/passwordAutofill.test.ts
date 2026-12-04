import { describe, expect, it } from 'vitest';
import { passwordAutofill } from './passwordAutofill';

describe('password autofill hints', () => {
  it('uses iOS generation rules and removes conflicting autocomplete', () => {
    expect(passwordAutofill('ios', { autoComplete: 'new-password' }, true)).toMatchObject({ textContentType: 'newPassword', autoComplete: undefined, passwordRules: expect.stringContaining('minlength: 12') });
  });
  it('marks Android credentials and leaves verification codes unchanged', () => {
    expect(passwordAutofill('android', {}, true)).toMatchObject({ autoComplete: 'current-password', importantForAutofill: 'yes' });
    expect(passwordAutofill('android', { autoComplete: 'username' }, false).autoComplete).toBe('username');
    expect(passwordAutofill('ios', { autoComplete: 'one-time-code', textContentType: 'oneTimeCode' }, false)).toEqual({});
  });
});

import type { TextInputProps } from 'react-native';

export function passwordAutofill(platform: string, props: TextInputProps, password: boolean): TextInputProps {
  const kind = props.autoComplete;
  const isNew = kind === 'new-password' || props.textContentType === 'newPassword';
  const isPassword = password || isNew || kind === 'current-password';
  const isUsername = kind === 'username' || props.textContentType === 'username';
  if (!isPassword && !isUsername) return {};
  if (platform === 'ios') return {
    autoComplete: undefined,
    textContentType: isUsername ? 'username' : isNew ? 'newPassword' : 'password',
    passwordRules: isNew ? 'minlength: 12; maxlength: 72; required: lower; required: upper; required: digit; required: special;' : undefined,
    autoCapitalize: 'none', autoCorrect: false,
  };
  return {
    textContentType: undefined,
    autoComplete: isUsername ? 'username' : isNew ? 'new-password' : 'current-password',
    ...(platform === 'android' ? { importantForAutofill: 'yes' as const } : {}),
    autoCapitalize: 'none', autoCorrect: false,
  };
}

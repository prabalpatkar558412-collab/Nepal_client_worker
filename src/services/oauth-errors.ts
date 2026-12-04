export function oauthFailure(code: string | null): 'cancelled' | 'unauthorized' | 'expired' | 'provider' {
 if (['access_denied','user_cancelled','user_canceled'].includes(code || '')) return 'cancelled';
 if (['signup_disabled','user_banned','email_not_confirmed','unauthorized_client','access_denied_account'].includes(code || '')) return 'unauthorized';
 if (['flow_state_expired','flow_state_not_found','bad_code_verifier','otp_expired','session_not_found','refresh_token_not_found','refresh_token_already_used'].includes(code || '')) return 'expired';
 return 'provider';
}
export const oauthMessages = {
 cancelled: 'Google sign-in was cancelled or access was declined. You can try again or continue with your email and password.',
 unauthorized: 'This account could not be authorized for sign-in. Contact your administrator for assistance, or use your registered email and password.',
 expired: 'Your sign-in session has expired or is no longer valid. Start Google sign-in again to continue securely.',
 provider: 'Google sign-in could not be completed. Please try again, or continue with your email and password.',
} as const;

/** Every way a pull can fail, in plain words. These are the only texts shown: nothing from Google's responses is echoed. */
export const PULL_ERRORS = {
  not_configured: "Google pulls are not set up: the service account settings are missing.",
  bad_key: "The service account email or private key is not in the expected form.",
  not_production: "Google is only contacted from the production deployment. This environment is not production.",
  auth_failed: "Google did not accept the service account. Check that the key is current and the account is enabled.",
  permission_denied: "Google refused access to the property. Check that the Search Console API is enabled and the service account is a user of this exact property.",
  quota: "Google's usage limit was reached. Try again later.",
  timeout: "Google did not answer in time.",
  network: "Google could not be reached.",
  google_error: "Google returned an error.",
  bad_response: "Google's answer was not in the expected form, so none of it was used.",
  ai_exceeds_web: "Google reported more AI than ordinary Web figures on at least one day, which cannot be right for a subset. None of this pull was saved.",
  storage_missing: "The database tables for Google pulls are not installed yet.",
  storage_failed: "The database could not be read or written.",
  busy: "Another pull is running.",
  cooldown: "A pull was tried less than a minute ago. Wait a moment.",
  lost_lease: "This pull took too long and was not saved.",
} as const;
export type PullErrorCode = keyof typeof PULL_ERRORS;
export const pullErrorText = (code: string) => (code in PULL_ERRORS ? PULL_ERRORS[code as PullErrorCode] : "The pull did not finish.");

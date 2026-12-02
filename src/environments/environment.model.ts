export interface AppEnvironment {
  production: boolean;
  staging: boolean;
  apiUrl: string;
  googleMapsApiKey: string;
  facebookAppId: string;
  recaptchaSiteKey: string;
  defaultLanguage: string;
  supportedLanguages: string[];
}

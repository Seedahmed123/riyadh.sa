import { AppEnvironment } from './environment.model';

export const environment: AppEnvironment = {
  production: true,
  staging: false,
  apiUrl: 'https://orchard-stg.rcrc.gov.sa/Riyadhapi-oc/RiyadhSA',
  googleMapsApiKey: 'AIzaSyDwXxWtOJpemD9V-nZsqp52yIDiqVVc3EY',
  facebookAppId: '638000619721885',
  recaptchaSiteKey: '6LeHiywUAAAAAH531JuwrSkRYC5lb2hCgTmVgql5',
  defaultLanguage: 'ar',
  supportedLanguages: ['ar', 'en'],
};

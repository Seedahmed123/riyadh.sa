export interface WeatherData {
  temp: number;
  description: string;
  icon: string;
  city: string;
  humidity?: number;
  wind?: number;
}

export interface PrayerTimes {
  fajr: string;
  dhuhr: string;
  asr: string;
  maghrib: string;
  isha: string;
  date: string;
}

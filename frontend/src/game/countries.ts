export const COUNTRIES = [
  "KZ",
  "RU",
  "US",
  "DE",
  "FR",
  "GB",
  "JP",
  "CN",
  "KR",
  "TR",
];

export const getCountryColor = (
  countryCode: string
) => {
  let hash = 0;

  for (let i = 0; i < countryCode.length; i++) {
    hash =
      countryCode.charCodeAt(i) +
      ((hash << 5) - hash);
  }

  const hue = Math.abs(hash) % 360;

  return `hsl(${hue}, 70%, 50%)`;
};
/* CLUFF weather provider configuration.
 * Local development uses the public Open-Meteo non-commercial endpoint.
 * For public commercial deployment, configure your own authorized server proxy
 * that accepts the same query parameters and returns the Open-Meteo JSON shape.
 * Never expose a paid API key in this browser file.
 */
window.CluffAmbientConfig = {
  weatherEndpoint: '',
  // Enable only for a non-commercial site that meets Open-Meteo's free terms:
  allowPublicNonCommercial: false,
  attributionName: 'Open-Meteo',
  attributionUrl: 'https://open-meteo.com/'
};

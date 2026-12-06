/*
 * Public GitHub Pages and Firebase client settings.
 * Firebase web config is intended to be shipped in browser code. It is NOT a server secret.
 * Never add service-account JSON, Admin SDK credentials, OAuth client secrets or passwords here.
 */
window.KITABLOX_SITE_CONFIG = {
  siteUrl: "https://littendekitten.github.io",
  websiteRepository: "Littendekitten/littendekitten.github.io",

  // Set this to the separate repository that publishes KitaBlox game releases.
  // The GitHub Pages repository is NOT automatically the game-release repository.
  githubRepository: "",
  windowsAssetName: "",
  fallbackVersion: "0.4.1 Alpha",

  firebaseConfig: {
    apiKey: "AIzaSyD00fU6Eszz-hGmlr3P618jL5EoDxxWiYA",
    authDomain: "kitablox.firebaseapp.com",
    projectId: "kitablox",
    storageBucket: "kitablox.firebasestorage.app",
    messagingSenderId: "701333528621",
    appId: "1:701333528621:web:fe0da62d5c815750ead8a4",
    measurementId: "G-VZ59WQ6HJH"
  }
};

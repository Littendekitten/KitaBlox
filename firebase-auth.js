/* KitaCat ID — Firebase Authentication (Google provider)
 * Firebase JS SDK is loaded from the official CDN as browser ES modules.
 * No Firestore writes or Analytics are enabled in this first authentication milestone.
 */
const config = window.KITABLOX_SITE_CONFIG || {};
const firebaseConfig = config.firebaseConfig;

const signInPanel = document.getElementById("account-signin-panel");
const profilePanel = document.getElementById("account-profile-panel");
const signInButton = document.getElementById("google-sign-in");
const signOutButton = document.getElementById("google-sign-out");
const stateTitle = document.getElementById("account-state-title");
const stateDescription = document.getElementById("account-state-description");
const authMessage = document.getElementById("auth-message");
const profileMessage = document.getElementById("profile-message");
const displayName = document.getElementById("account-display-name");
const email = document.getElementById("account-email");
const avatar = document.getElementById("account-avatar");

function setMessage(element, message, kind = "info") {
  if (!element) return;
  element.textContent = message;
  element.dataset.kind = kind;
}

function setBusy(button, busy, label) {
  if (!button) return;
  button.disabled = busy;
  button.setAttribute("aria-busy", String(busy));
  if (label) button.dataset.idleLabel = label;
  const text = button.querySelector("span:last-child");
  if (text) text.textContent = busy ? "Please wait…" : (button.dataset.idleLabel || text.textContent);
}

function friendlyAuthError(error) {
  const code = error?.code || "";
  if (code === "auth/unauthorized-domain") {
    return "This website domain is not authorized yet. Add littendekitten.github.io under Firebase Authentication → Settings → Authorized domains.";
  }
  if (code === "auth/operation-not-allowed") {
    return "Google sign-in is not enabled yet. Enable the Google provider in Firebase Authentication → Sign-in method.";
  }
  if (code === "auth/popup-blocked") {
    return "Your browser blocked the Google sign-in popup. Allow popups for this site and try again.";
  }
  if (code === "auth/popup-closed-by-user" || code === "auth/cancelled-popup-request") {
    return "Sign-in was cancelled. You can try again whenever you're ready.";
  }
  if (code === "auth/network-request-failed") {
    return "A network error interrupted sign-in. Check your connection and try again.";
  }
  if (code === "auth/account-exists-with-different-credential") {
    return "An account already exists with this email using another sign-in method. Use the existing provider or contact KitaCat support.";
  }
  return "KitaCat ID could not sign in. Please try again. If it keeps happening, share the error code with KitaCat support.";
}

function showSignedOut() {
  if (signInPanel) signInPanel.hidden = false;
  if (profilePanel) profilePanel.hidden = true;
  if (stateTitle) stateTitle.textContent = "KitaCat ID preview";
  if (stateDescription) stateDescription.textContent = "Sign in with Google to continue.";
}

function showSignedIn(user) {
  if (signInPanel) signInPanel.hidden = true;
  if (profilePanel) profilePanel.hidden = false;
  if (displayName) displayName.textContent = user.displayName || "KitaCat player";
  if (email) email.textContent = user.email || "Google account connected";
  if (avatar) {
    avatar.src = user.photoURL || "assets/kitablox-cat.png";
    avatar.alt = user.displayName ? `${user.displayName}'s profile picture` : "KitaBlox cat";
    avatar.referrerPolicy = "no-referrer";
  }
  setMessage(profileMessage, "You're signed in. Custom KitaCat usernames and player profiles are not available yet.", "success");
}

async function initializeKitaCatAuth() {
  if (!firebaseConfig?.apiKey || !firebaseConfig?.projectId || !firebaseConfig?.authDomain) {
    if (signInButton) signInButton.disabled = true;
    setMessage(authMessage, "Firebase is not configured. Check site-config.js.", "error");
    return;
  }

  try {
    const sdkVersion = "13.4.0";
    const [appSdk, authSdk] = await Promise.all([
      import(`https://www.gstatic.com/firebasejs/${sdkVersion}/firebase-app.js`),
      import(`https://www.gstatic.com/firebasejs/${sdkVersion}/firebase-auth.js`)
    ]);

    const app = appSdk.initializeApp(firebaseConfig);
    const auth = authSdk.getAuth(app);
    const provider = new authSdk.GoogleAuthProvider();
    provider.setCustomParameters({ prompt: "select_account" });
    auth.languageCode = "en";

    if (signInButton) signInButton.disabled = false;
    setMessage(authMessage, "Ready. Google sign-in is available for the KitaCat ID preview.", "success");

    authSdk.onAuthStateChanged(auth, user => {
      if (user) showSignedIn(user);
      else showSignedOut();
    }, error => {
      showSignedOut();
      setMessage(authMessage, friendlyAuthError(error), "error");
    });

    signInButton?.addEventListener("click", async () => {
      setBusy(signInButton, true, "Continue with Google");
      setMessage(authMessage, "Opening Google sign-in…");
      try {
        await authSdk.signInWithPopup(auth, provider);
      } catch (error) {
        console.error("KitaCat ID sign-in failed:", error);
        setMessage(authMessage, friendlyAuthError(error), "error");
      } finally {
        setBusy(signInButton, false);
      }
    });

    signOutButton?.addEventListener("click", async () => {
      setBusy(signOutButton, true, "Sign out");
      try {
        await authSdk.signOut(auth);
        setMessage(authMessage, "You've been signed out.", "success");
      } catch (error) {
        console.error("KitaCat ID sign-out failed:", error);
        setMessage(profileMessage, "Sign-out failed. Please try again.", "error");
      } finally {
        setBusy(signOutButton, false);
      }
    });
  } catch (error) {
    console.error("KitaCat ID Firebase initialization failed:", error);
    if (signInButton) signInButton.disabled = true;
    setMessage(authMessage, "Firebase could not load. Check your internet connection and browser console.", "error");
  }
}

initializeKitaCatAuth();

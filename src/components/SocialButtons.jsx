import {
  GoogleAuthProvider,
  FacebookAuthProvider,
  OAuthProvider,
  signInWithPopup,
  linkWithPopup,
  getAdditionalUserInfo,
} from "firebase/auth";
import { auth } from "../firebase";

const providers = [
  { id: "google", label: "Google", text: "G", make: () => new GoogleAuthProvider() },
  { id: "facebook", label: "Facebook", text: "f", make: () => new FacebookAuthProvider() },
  { id: "apple", label: "Apple", text: "A", make: () => new OAuthProvider("apple.com") },
];

const messages = {
  "auth/operation-not-allowed": "This sign in method is not turned on yet.",
  "auth/credential-already-in-use": "That account is already linked to another mobile number.",
  "auth/account-exists-with-different-credential":
    "This email uses a different sign in method. Try that one, or use your mobile number.",
  "auth/popup-blocked": "Please allow popups and try again.",
};

// link = true: attach the social account to the phone account that is logged in
// link = false: log in with a social account that was linked earlier
function SocialButtons({ link, onDone, onError }) {
  const handle = async (provider) => {
    onError("");
    try {
      if (link) {
        const { user } = await linkWithPopup(auth.currentUser, provider.make());
        const info = user.providerData.find((p) => p.providerId.startsWith(provider.id));
        onDone(user, info);
        return;
      }
      const result = await signInWithPopup(auth, provider.make());
      // Every customer needs a mobile number, so do not keep a social-only account
      if (getAdditionalUserInfo(result).isNewUser) {
        await result.user.delete();
        onError(`Sign up with your mobile number first, then tap ${provider.label} on the sign up page.`);
        return;
      }
      onDone(result.user);
    } catch (err) {
      if (err.code === "auth/popup-closed-by-user" || err.code === "auth/cancelled-popup-request") return;
      if (err.code === "auth/provider-already-linked") {
        onError(`${provider.label} is already linked.`);
        return;
      }
      console.error(err);
      onError(messages[err.code] || "Error: " + err.message);
    }
  };

  return (
    <>
      <div className="or-line"><span>OR</span></div>
      <div className="social-row">
        {providers.map((p) => (
          <button key={p.id} className={`social-btn ${p.id}`} onClick={() => handle(p)} aria-label={p.label}>
            {p.text}
          </button>
        ))}
      </div>
    </>
  );
}

export default SocialButtons;

import { useState, useEffect } from "react";
import { useNavigate, Link } from "react-router-dom";
import { onAuthStateChanged } from "firebase/auth";
import { doc, setDoc, serverTimestamp } from "firebase/firestore";
import { auth, db } from "../firebase";
import LocationPicker from "../components/LocationPicker";
import { emptyLocation, isLocationComplete, locationToFields } from "../utils/locations";

function Registration() {
  const navigate = useNavigate();
  const [user, setUser] = useState(null);
  const [checking, setChecking] = useState(true);
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [age, setAge] = useState("");
  const [gender, setGender] = useState("");
  const [loc, setLoc] = useState(emptyLocation);
  const [agree, setAgree] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  // Only a logged-in (OTP verified) customer can register
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
      setUser(currentUser);
      setChecking(false);
      if (!currentUser) navigate("/login", { replace: true });
    });
    return unsubscribe;
  }, [navigate]);

  const handleRegister = async () => {
    setError("");

    if (!navigator.onLine) {
      setError("Mobile not connected to internet");
      return;
    }
    if (!firstName.trim() || !lastName.trim() || !age || !gender) {
      setError("Please fill name, age, gender");
      return;
    }
    if (!/^[A-Za-z]{3,20}$/.test(firstName.trim())) {
      setError("First name should contain only letters (3 to 20 characters)");
      return;
    }
    if (!/^[A-Za-z ]{1,20}$/.test(lastName.trim())) {
      setError("Last name should contain only letters (up to 20 characters)");
      return;
    }
    const ageNumber = Number(age);
    if (!Number.isInteger(ageNumber) || ageNumber < 1 || ageNumber > 146) {
      setError("Age you entered is invalid");
      return;
    }
    if (!isLocationComplete(loc)) {
      setError("Please select your state, city and area");
      return;
    }
    if (!agree) {
      setError("Please agree to the Terms of Use and Privacy Policy");
      return;
    }

    try {
      setLoading(true);
      await setDoc(
        doc(db, "customer", user.uid),
        {
          first_name: firstName.trim(),
          last_name: lastName.trim(),
          name: `${firstName.trim()} ${lastName.trim()}`,
          age: ageNumber,
          gender,
          ...locationToFields(loc),
          status: "AA",
          modified_by: user.uid,
          modified_at: serverTimestamp(),
        },
        { merge: true }
      );

      alert("You have successfully registered in to the app");
      navigate("/");
    } catch (err) {
      console.error(err);
      setError("Error: " + err.message);
    } finally {
      setLoading(false);
    }
  };

  const socialSoon = () =>
    setError("Social sign up is not available in this version. Please use your mobile number.");

  if (checking) return null;

  return (
    <main className="home-container">
      <h1>Sign up</h1>
      <p>Tell us a little about yourself.</p>

      <section className="selection-card">
        <div className="name-row">
          <div>
            <label>First name</label>
            <input
              type="text"
              className="field-input"
              placeholder="Input first name"
              value={firstName}
              maxLength={20}
              onChange={(e) => setFirstName(e.target.value.replace(/[^A-Za-z]/g, ""))}
            />
          </div>
          <div>
            <label>Last name</label>
            <input
              type="text"
              className="field-input"
              placeholder="Input last name"
              value={lastName}
              maxLength={20}
              onChange={(e) => setLastName(e.target.value.replace(/[^A-Za-z ]/g, ""))}
            />
          </div>
        </div>

        <label>Age</label>
        <input
          type="tel"
          className="field-input"
          placeholder="Age"
          value={age}
          maxLength={3}
          onChange={(e) => setAge(e.target.value.replace(/\D/g, ""))}
        />

        <label>Gender</label>
        <select value={gender} onChange={(e) => setGender(e.target.value)}>
          <option value="">Gender</option>
          <option value="Male">Male</option>
          <option value="Female">Female</option>
          <option value="Other">Other</option>
        </select>

        <LocationPicker value={loc} onChange={setLoc} />

        <label className="agree-row">
          <input
            type="checkbox"
            checked={agree}
            onChange={(e) => setAgree(e.target.checked)}
          />
          <span>
            By signing up, I agree with the{" "}
            <span className="orange-text">Terms of Use</span> &amp;{" "}
            <span className="orange-text">Privacy Policy</span>
          </span>
        </label>

        <button onClick={handleRegister} disabled={loading}>
          {loading ? "Saving..." : "Sign up"}
        </button>

        <p className="switch-line">
          Already have an account? <Link className="orange-text" to="/login">Log in</Link>
        </p>

        <div className="or-line"><span>OR</span></div>

        <div className="social-row">
          <button className="social-btn google" onClick={socialSoon} aria-label="Google">G</button>
          <button className="social-btn facebook" onClick={socialSoon} aria-label="Facebook">f</button>
          <button className="social-btn apple" onClick={socialSoon} aria-label="Apple">A</button>
        </div>

        {error && <p className="error-text">{error}</p>}
      </section>
    </main>
  );
}

export default Registration;
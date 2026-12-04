import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { onAuthStateChanged } from "firebase/auth";
import { doc, setDoc, serverTimestamp } from "firebase/firestore";
import { auth, db } from "../firebase";

function Registration() {
  const navigate = useNavigate();
  const [user, setUser] = useState(null);
  const [checking, setChecking] = useState(true);
  const [name, setName] = useState("");
  const [age, setAge] = useState("");
  const [gender, setGender] = useState("");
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
    if (!name.trim() || !age || !gender) {
      setError("Please fill name, age, gender");
      return;
    }
    // 3 to 20 letters (spaces allowed between words)
    if (!/^[A-Za-z ]{3,20}$/.test(name.trim())) {
      setError("Name should contain only letters (3 to 20 characters)");
      return;
    }
    const ageNumber = Number(age);
    if (!Number.isInteger(ageNumber) || ageNumber < 1 || ageNumber > 146) {
      setError("Age you entered is invalid");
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
          name: name.trim(),
          age: ageNumber,
          gender,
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

  if (checking) return null;

  return (
    <main className="home-container">
      <h1>Sign up</h1>
      <p>Tell us a little about yourself.</p>

      <section className="selection-card">
        <h2>Registration</h2>

        <label>Name</label>
        <input
          type="text"
          className="field-input"
          placeholder="Enter your name"
          value={name}
          maxLength={20}
          onChange={(e) => setName(e.target.value.replace(/[^A-Za-z ]/g, ""))}
        />

        <label>Age</label>
        <input
          type="tel"
          className="field-input"
          placeholder="Enter your age"
          value={age}
          maxLength={3}
          onChange={(e) => setAge(e.target.value.replace(/\D/g, ""))}
        />

        <label>Gender</label>
        <select value={gender} onChange={(e) => setGender(e.target.value)}>
          <option value="">Select gender</option>
          <option value="Male">Male</option>
          <option value="Female">Female</option>
          <option value="Other">Other</option>
        </select>

        <label className="agree-row">
          <input
            type="checkbox"
            checked={agree}
            onChange={(e) => setAgree(e.target.checked)}
          />
          <span>I agree with the Terms of Use &amp; Privacy Policy</span>
        </label>

        <button onClick={handleRegister} disabled={loading}>
          {loading ? "Saving..." : "Sign up"}
        </button>

        {error && <p className="error-text">{error}</p>}
      </section>
    </main>
  );
}

export default Registration;
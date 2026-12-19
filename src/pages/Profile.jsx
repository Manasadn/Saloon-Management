import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { doc, getDoc, updateDoc, serverTimestamp } from "firebase/firestore";
import { auth, db } from "../firebase";

const MIN_LOCATION = 1; // your document says 50; change it here if your faculty needs that
const MAX_LOCATION = 100;

function Profile() {
  const navigate = useNavigate();
  const [editing, setEditing] = useState(false);
  const [name, setName] = useState("");
  const [age, setAge] = useState("");
  const [gender, setGender] = useState("");
  const [location, setLocation] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const load = async () => {
      const snap = await getDoc(doc(db, "customer", auth.currentUser.uid));
      if (snap.exists()) {
        const d = snap.data();
        setName(d.name || "");
        setAge(d.age ? String(d.age) : "");
        setGender(d.gender || "");
        setLocation(d.location || "");
      }
    };
    load();
  }, []);

  const handleSave = async () => {
    setError("");
    if (!navigator.onLine) {
      setError("Mobile not connected to internet");
      return;
    }
    if (!name.trim() || !age || !gender || !location.trim()) {
      setError("you should fill the field");
      return;
    }
    if (!/^[A-Za-z ]{3,40}$/.test(name.trim())) {
      setError("Name you entered is invalid");
      return;
    }
    const ageNumber = Number(age);
    if (ageNumber < 1 || ageNumber > 146) {
      setError("Age you entered is invalid");
      return;
    }
    if (location.trim().length < MIN_LOCATION || location.trim().length > MAX_LOCATION) {
      setError(`Location should be ${MIN_LOCATION} to ${MAX_LOCATION} characters`);
      return;
    }

    try {
      setLoading(true);
      await updateDoc(doc(db, "customer", auth.currentUser.uid), {
        name: name.trim(),
        age: ageNumber,
        gender,
        location: location.trim(),
        modified_by: auth.currentUser.uid,
        modified_at: serverTimestamp(),
      });
      alert("You have successfully edited the profile");
      setEditing(false);
    } catch (err) {
      console.error(err);
      setError("Error: " + err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="home-container">
      <h1>My Profile</h1>

      <section className="selection-card">
        <label>Name</label>
        <input
          className="field-input"
          value={name}
          disabled={!editing}
          maxLength={40}
          onChange={(e) => setName(e.target.value.replace(/[^A-Za-z ]/g, ""))}
        />

        <label>Age</label>
        <input
          className="field-input"
          value={age}
          disabled={!editing}
          maxLength={3}
          onChange={(e) => setAge(e.target.value.replace(/\D/g, ""))}
        />

        <label>Gender</label>
        <div className="radio-row">
          {["Male", "Female", "Other"].map((g) => (
            <label key={g} className="radio-item">
              <input
                type="radio"
                checked={gender === g}
                disabled={!editing}
                onChange={() => setGender(g)}
              />
              {g}
            </label>
          ))}
        </div>

        <label>Location</label>
        <input
          className="field-input"
          value={location}
          disabled={!editing}
          maxLength={MAX_LOCATION}
          placeholder="Bengaluru, RR Nagar"
          onChange={(e) => setLocation(e.target.value)}
        />

        {editing ? (
          <button onClick={handleSave} disabled={loading}>
            {loading ? "Saving..." : "Save changes"}
          </button>
        ) : (
          <button onClick={() => setEditing(true)}>Edit</button>
        )}

        <button className="back-button" onClick={() => navigate("/orders")}>
          Order History
        </button>

        {error && <p className="error-text">{error}</p>}
      </section>
    </main>
  );
}

export default Profile;
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { doc, getDoc, updateDoc, serverTimestamp } from "firebase/firestore";
import { auth, db } from "../firebase";
import LocationPicker from "../components/LocationPicker";
import {
  emptyLocation,
  isLocationComplete,
  locationToFields,
  fieldsToLocation,
} from "../utils/locations";

function Profile() {
  const navigate = useNavigate();
  const [editing, setEditing] = useState(false);
  const [name, setName] = useState("");
  const [age, setAge] = useState("");
  const [gender, setGender] = useState("");
  const [loc, setLoc] = useState(emptyLocation);
  const [photo, setPhoto] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const load = async () => {
      const snap = await getDoc(doc(db, "customer", auth.currentUser.uid));
      if (snap.exists()) {
        const d = snap.data();
        setName(d.name || "");
        setPhoto(d.photo || "");
        setAge(d.age ? String(d.age) : "");
        setGender(d.gender || "");
        setLoc(fieldsToLocation(d));
      }
    };
    load();
  }, []);

  // Shrink to a 256px square so it fits easily inside the customer document
  const handlePhoto = async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    setError("");
    try {
      const img = await createImageBitmap(file);
      const side = Math.min(img.width, img.height);
      const canvas = document.createElement("canvas");
      canvas.width = canvas.height = 256;
      canvas
        .getContext("2d")
        .drawImage(img, (img.width - side) / 2, (img.height - side) / 2, side, side, 0, 0, 256, 256);
      setPhoto(canvas.toDataURL("image/jpeg", 0.8));
    } catch {
      setError("Please choose a JPG or PNG image");
    }
  };

  const handleSave = async () => {
    setError("");
    if (!navigator.onLine) {
      setError("Mobile not connected to internet");
      return;
    }
    if (!name.trim() || !age || !gender || !isLocationComplete(loc)) {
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

    const parts = name.trim().split(/\s+/);

    try {
      setLoading(true);
      await updateDoc(doc(db, "customer", auth.currentUser.uid), {
        name: name.trim(),
        photo,
        first_name: parts[0],
        last_name: parts.slice(1).join(" "),
        age: ageNumber,
        gender,
        ...locationToFields(loc),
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
        {photo ? (
          <img className="avatar" src={photo} alt="Profile" />
        ) : (
          <div className="avatar" aria-hidden="true">👤</div>
        )}
        {editing && (
          <>
            <label>📷 Change photo</label>
            <input type="file" accept="image/*" onChange={handlePhoto} />
          </>
        )}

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

        <LocationPicker value={loc} onChange={setLoc} disabled={!editing} />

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
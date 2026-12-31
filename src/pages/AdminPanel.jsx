import { useEffect, useState } from "react";
import { collection, getDocs, doc, setDoc, deleteDoc, serverTimestamp } from "firebase/firestore";
import { auth, db } from "../firebase";

const list = async (name) =>
  (await getDocs(collection(db, name))).docs.map((d) => ({ id: d.id, ...d.data() }));

function AdminPanel() {
  const [staff, setStaff] = useState([]);
  const [places, setPlaces] = useState({ salon_owner: [], stylist: [] });
  const [uid, setUid] = useState("");
  const [role, setRole] = useState("salon_owner");
  const [target, setTarget] = useState("");
  const [message, setMessage] = useState("");
  const [refresh, setRefresh] = useState(0);

  useEffect(() => {
    const load = async () => {
      try {
        const [people, salons, stylists] = await Promise.all([
          list("staff"),
          list("salon"),
          list("stylist"),
        ]);
        setStaff(people);
        setPlaces({ salon_owner: salons, stylist: stylists });
      } catch (err) {
        setMessage("Error: " + err.message);
      }
    };
    load();
  }, [refresh]);

  const field = (r) => (r === "salon_owner" ? "salon_id" : "stylist_id");
  const nameOf = (s) =>
    places[s.role]?.find((p) => p.id === s[field(s.role)])?.name || "";

  const handleAdd = async () => {
    const id = uid.trim();
    if (!/^[A-Za-z0-9]{20,128}$/.test(id) || !target) {
      setMessage("Enter a valid user ID and choose who they manage");
      return;
    }
    if (staff.some((s) => s.id === id)) {
      setMessage("This user is already staff. Remove them first.");
      return;
    }
    try {
      await setDoc(doc(db, "staff", id), {
        role,
        [field(role)]: target,
        created_by: auth.currentUser.uid,
        created_at: serverTimestamp(),
      });
      setUid("");
      setTarget("");
      setMessage("Staff added");
      setRefresh((r) => r + 1);
    } catch (err) {
      setMessage("Error: " + err.message);
    }
  };

  const handleRemove = async (id) => {
    if (!window.confirm("Remove this staff member?")) return;
    try {
      await deleteDoc(doc(db, "staff", id));
      setMessage("Staff removed");
      setRefresh((r) => r + 1);
    } catch (err) {
      setMessage("Error: " + err.message);
    }
  };

  return (
    <main className="home-container">
      <h1>Admin</h1>

      <section className="selection-card">
        <h2>Add staff</h2>
        <label>Firebase user ID</label>
        <input className="field-input" value={uid} onChange={(e) => setUid(e.target.value)} />

        <label>Role</label>
        <select
          value={role}
          onChange={(e) => {
            setRole(e.target.value);
            setTarget("");
          }}
        >
          <option value="salon_owner">Salon owner</option>
          <option value="stylist">Stylist</option>
        </select>

        <label>{role === "salon_owner" ? "Salon" : "Stylist profile"}</label>
        <select value={target} onChange={(e) => setTarget(e.target.value)}>
          <option value="">Choose</option>
          {places[role].map((p) => (
            <option key={p.id} value={p.id}>{p.name}</option>
          ))}
        </select>

        <button onClick={handleAdd}>Add</button>
        {message && <p className="timer-text">{message}</p>}
      </section>

      <section className="selection-card">
        <h2>Staff</h2>
        {staff
          .filter((s) => s.role !== "admin")
          .map((s) => (
            <div key={s.id}>
              <p><b>{nameOf(s) || "Unknown"}</b> ({s.role})<br /><small>{s.id}</small></p>
              <button className="back-button" onClick={() => handleRemove(s.id)}>Remove</button>
            </div>
          ))}
      </section>
    </main>
  );
}

export default AdminPanel;
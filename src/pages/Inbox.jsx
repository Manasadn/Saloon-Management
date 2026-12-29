import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { collection, query, where, getDocs } from "firebase/firestore";
import { auth, db } from "../firebase";
import Pic from "../components/Pic";

function Inbox({ staff }) {
  const navigate = useNavigate();
  const [chats, setChats] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const stylistId = staff?.stylist_id;

  useEffect(() => {
    const load = async () => {
      try {
        const q = stylistId
          ? query(collection(db, "chats"), where("stylist_id", "==", stylistId))
          : query(collection(db, "chats"), where("customer_id", "==", auth.currentUser.uid));
        const snap = await getDocs(q);
        const list = snap.docs
          .map((d) => ({ id: d.id, ...d.data() }))
          .sort((a, b) => (b.last_at?.toMillis?.() || 0) - (a.last_at?.toMillis?.() || 0));
        setChats(list);
      } catch (err) {
        console.error(err);
        setError("Error: " + err.message);
      } finally {
        setLoading(false);
      }
    };
    load();
  }, [stylistId]);

  return (
    <main className="home-container">
      <h1>Inbox</h1>

      <section className="selection-card request-card">
        {loading && <p className="timer-text">Loading...</p>}
        {error && <p className="error-text">{error}</p>}
        {!loading && !error && chats.length === 0 && (
          <>
            <p className="timer-text">No messages yet.</p>
            {!stylistId && (
              <p className="timer-text">
                Tap Chat on a booking screen to message your stylist.
              </p>
            )}
          </>
        )}

        {chats.map((c) => (
          <div key={c.id} className="order-card chat-row" onClick={() => navigate(`/chat/${c.id}`)}>
            {stylistId ? (
              <div className="stylist-avatar">
                {(c.customer_name || "C").charAt(0)}
              </div>
            ) : (
              <Pic name={c.stylist_id} fallback="stylist-default" className="list-photo" />
            )}
            <div className="stylist-info">
              <h3>{stylistId ? c.customer_name || "Customer" : c.stylist_name}</h3>
              <p>{c.last_message || "No messages yet"}</p>
            </div>
            <small>
              {c.last_at?.toDate ? c.last_at.toDate().toLocaleDateString() : ""}
            </small>
          </div>
        ))}
      </section>
    </main>
  );
}

export default Inbox;
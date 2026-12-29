import { useEffect, useRef, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import {
  collection,
  doc,
  onSnapshot,
  query,
  orderBy,
  addDoc,
  updateDoc,
  serverTimestamp,
} from "firebase/firestore";
import { auth, db } from "../firebase";

function Chat() {
  const { chatId } = useParams();
  const navigate = useNavigate();
  const [chat, setChat] = useState(null); // null = loading, false = not found
  const [messages, setMessages] = useState([]);
  const [text, setText] = useState("");
  const [error, setError] = useState("");
  const [sending, setSending] = useState(false);
  const bottomRef = useRef(null);
  const me = auth.currentUser.uid;

  useEffect(() => {
    const unsubChat = onSnapshot(
      doc(db, "chats", chatId),
      (snap) => setChat(snap.exists() ? { id: snap.id, ...snap.data() } : false),
      (err) => {
        console.error(err);
        setError("Error: " + err.message);
        setChat(false);
      }
    );
    const q = query(collection(db, "chats", chatId, "messages"), orderBy("created_at"));
    const unsubMessages = onSnapshot(
      q,
      (snap) => setMessages(snap.docs.map((d) => ({ id: d.id, ...d.data() }))),
      (err) => console.error(err)
    );
    return () => {
      unsubChat();
      unsubMessages();
    };
  }, [chatId]);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const send = async (e) => {
    e.preventDefault();
    setError("");
    const message = text.trim();

    if (!navigator.onLine) {
      setError("Mobile not connected to internet");
      return;
    }
    if (!message) return;

    try {
      setSending(true);
      await addDoc(collection(db, "chats", chatId, "messages"), {
        sender_id: me,
        text: message,
        created_at: serverTimestamp(),
      });
      await updateDoc(doc(db, "chats", chatId), {
        last_message: message,
        last_at: serverTimestamp(),
        last_sender: me,
      });
      setText("");
    } catch (err) {
      console.error(err);
      setError("Error: " + err.message);
    } finally {
      setSending(false);
    }
  };

  if (chat === null) {
    return (
      <main className="app-page">
        <p className="timer-text">Loading...</p>
      </main>
    );
  }

  if (chat === false) {
    return (
      <main className="home-container">
        <h1>Chat not found</h1>
        {error && <p className="error-text">{error}</p>}
        <section className="selection-card">
          <button onClick={() => navigate(-1)}>Go Back</button>
        </section>
      </main>
    );
  }

  const otherName =
    chat.customer_id === me ? chat.stylist_name : chat.customer_name || "Customer";

  return (
    <main className="app-page chat-page">
      <div className="sub-head">
        <button className="back-circle" onClick={() => navigate(-1)}>←</button>
        <h1>{otherName}</h1>
      </div>

      <div className="chat-box">
        {messages.length === 0 && (
          <p className="timer-text">No messages yet. Say hello!</p>
        )}
        {messages.map((m) => (
          <div key={m.id} className={`bubble ${m.sender_id === me ? "me" : "them"}`}>
            <span>{m.text}</span>
            <small>
              {m.created_at
                ? m.created_at.toDate().toLocaleTimeString([], {
                    hour: "2-digit",
                    minute: "2-digit",
                  })
                : "sending..."}
            </small>
          </div>
        ))}
        <div ref={bottomRef} />
      </div>

      {error && <p className="error-text chat-error">{error}</p>}

      <form className="chat-input" onSubmit={send}>
        <input
          type="text"
          placeholder="Type a message"
          value={text}
          maxLength={300}
          onChange={(e) => setText(e.target.value)}
        />
        <button type="submit" disabled={sending}>
          {sending ? "..." : "Send"}
        </button>
      </form>
    </main>
  );
}

export default Chat;
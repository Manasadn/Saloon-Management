import { doc, getDoc, setDoc, serverTimestamp } from "firebase/firestore";
import { auth, db } from "../firebase";

// One chat per customer and stylist. Creates it the first time.
export async function getOrCreateChat(stylistId, stylistName) {
  const uid = auth.currentUser.uid;
  const chatId = `${uid}_${stylistId}`;
  const ref = doc(db, "chats", chatId);
  const snap = await getDoc(ref);

  if (!snap.exists()) {
    const me = await getDoc(doc(db, "customer", uid));
    await setDoc(ref, {
      customer_id: uid,
      customer_name: me.exists() ? me.data().name || "" : "",
      stylist_id: stylistId,
      stylist_name: stylistName,
      last_message: "",
      last_at: serverTimestamp(),
      created_at: serverTimestamp(),
    });
  }
  return chatId;
}
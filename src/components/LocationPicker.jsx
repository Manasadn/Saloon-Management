import { useEffect, useState } from "react";
import { collection, getDocs } from "firebase/firestore";
import { db } from "../firebase";
import { emptyLocation } from "../utils/locations";

// Three dropdowns: state, then city, then area
export default function LocationPicker({ value, onChange, disabled = false }) {
  const [states, setStates] = useState([]);
  const [cities, setCities] = useState([]);
  const [areas, setAreas] = useState([]);
  const [error, setError] = useState("");

  useEffect(() => {
    const load = async () => {
      try {
        const read = async (name) =>
          (await getDocs(collection(db, name))).docs
            .map((d) => ({ id: d.id, ...d.data() }))
            .filter((x) => x.status === "AA")
            .sort((a, b) => a.name.localeCompare(b.name));
        const [s, c, a] = await Promise.all([read("state"), read("city"), read("area")]);
        setStates(s);
        setCities(c);
        setAreas(a);
      } catch (err) {
        console.error(err);
        setError("Error: " + err.message);
      }
    };
    load();
  }, []);

  const pickState = (id) => {
    const s = states.find((x) => x.id === id);
    onChange({ ...emptyLocation, stateId: id, stateName: s?.name || "" });
  };

  const pickCity = (id) => {
    const c = cities.find((x) => x.id === id);
    onChange({
      ...value,
      cityId: id,
      cityName: c?.name || "",
      areaId: "",
      areaName: "",
    });
  };

  const pickArea = (id) => {
    const a = areas.find((x) => x.id === id);
    onChange({ ...value, areaId: id, areaName: a?.name || "" });
  };

  const cityOptions = cities.filter((c) => c.state_id === value.stateId);
  const areaOptions = areas.filter((a) => a.city_id === value.cityId);

  return (
    <>
      <label>State</label>
      <select
        value={value.stateId}
        disabled={disabled}
        onChange={(e) => pickState(e.target.value)}
      >
        <option value="">Select state</option>
        {states.map((s) => (
          <option key={s.id} value={s.id}>{s.name}</option>
        ))}
      </select>

      <label>City</label>
      <select
        value={value.cityId}
        disabled={disabled || !value.stateId}
        onChange={(e) => pickCity(e.target.value)}
      >
        <option value="">Select city</option>
        {cityOptions.map((c) => (
          <option key={c.id} value={c.id}>{c.name}</option>
        ))}
      </select>

      <label>Area</label>
      <select
        value={value.areaId}
        disabled={disabled || !value.cityId}
        onChange={(e) => pickArea(e.target.value)}
      >
        <option value="">Select area</option>
        {areaOptions.map((a) => (
          <option key={a.id} value={a.id}>{a.name}</option>
        ))}
      </select>

      {error && <p className="error-text">{error}</p>}
    </>
  );
}
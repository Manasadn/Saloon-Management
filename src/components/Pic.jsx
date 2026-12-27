import { useState } from "react";

// Tries: url -> /images/<name>.jpg -> /images/<name>.svg -> /images/<fallback>.svg
export default function Pic({ name, url, fallback, alt = "", className = "" }) {
  const candidates = [
    url,
    name && `/images/${name}.jpg`,
    name && `/images/${name}.svg`,
    fallback && `/images/${fallback}.svg`,
  ].filter(Boolean);
  const [i, setI] = useState(0);

  if (i >= candidates.length) return <div className={`pic-fallback ${className}`} />;
  return (
    <img
      className={className}
      src={candidates[i]}
      alt={alt}
      onError={() => setI(i + 1)}
    />
  );
}
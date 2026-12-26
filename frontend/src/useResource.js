import { useEffect, useState } from "react";
import { apiRequest } from "./api.js";

export function useResource(path) {
  const [data, setData] = useState(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);
  const [revision, setRevision] = useState(0);

  useEffect(() => {
    let current = true;
    setLoading(true);
    setError("");
    apiRequest(path)
      .then((result) => { if (current) setData(result); })
      .catch((err) => { if (current) { setData(null); setError(err.message); } })
      .finally(() => { if (current) setLoading(false); });
    return () => { current = false; };
  }, [path, revision]);

  return { data, error, loading, reload: () => setRevision((value) => value + 1) };
}

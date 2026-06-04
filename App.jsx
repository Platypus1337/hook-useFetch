import { useState, useEffect, useRef } from "react";

const cache = {};

export function useFetch(url, options) {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const optionsRef = useRef(options);
  optionsRef.current = options;

  useEffect(() => {
    if (!url) return;

    if (cache[url]) {
      setData(cache[url]);
      setLoading(false);
      setError(null);
      return;
    }

    setLoading(true);
    setError(null);

    const controller = new AbortController();
    const { signal } = controller;

    async function fetchData() {
      try {
        const response = await fetch(url, { ...optionsRef.current, signal });
        const json = await response.json();
        cache[url] = json;
        setData(json);
        setError(null);
      } catch (err) {
        if (err.name === "AbortError") {
          return;
        }
        setError(err instanceof Error ? err : new Error("Что-то пошло не так"));
        setData(null);
      }
    }

    fetchData();

    return () => {
      controller.abort();
    };
  }, [url]);

  return { data, loading, error };
}

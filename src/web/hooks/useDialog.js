import { useState } from 'react';

export default function useDialog() {
  const [display, setDisplay] = useState(false);
  const [data, setData] = useState(null);

  return {
    hide: () => setDisplay(false),
    show: () => setDisplay(true),
    setData,
    state: { display, data }
  };
}

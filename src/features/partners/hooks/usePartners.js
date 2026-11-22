import { useEffect, useState } from 'react';
import partnersApi from '../partnersApi';

export default function usePartners(params = {}) {
  const paramsKey = JSON.stringify(params);
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  useEffect(() => { let active = true; setLoading(true); partnersApi.list(JSON.parse(paramsKey)).then((result) => { if (active) setItems(Array.isArray(result) ? result : result.items || []); }).catch(() => { if (active) setError('Không tải được danh sách đối tác.'); }).finally(() => { if (active) setLoading(false); }); return () => { active = false; }; }, [paramsKey]);
  return { items, loading, error };
}

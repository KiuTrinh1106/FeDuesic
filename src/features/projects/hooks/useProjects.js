import { useEffect, useState } from 'react';
import projectsApi from '../projectsApi';

export default function useProjects(params = {}) {
  const paramsKey = JSON.stringify(params);
  const [items, setItems] = useState([]); const [loading, setLoading] = useState(true); const [error, setError] = useState('');
  // The serialized key keeps the dependency stable for inline filter objects.
  // eslint-disable-next-line react-hooks/exhaustive-deps
  useEffect(() => { let active = true; setLoading(true); projectsApi.list(JSON.parse(paramsKey)).then((result) => { if (active) setItems(Array.isArray(result) ? result : result.items || []); }).catch(() => { if (active) setError('Không tải được danh sách dự án.'); }).finally(() => { if (active) setLoading(false); }); return () => { active = false; }; }, [paramsKey]);
  return { items, loading, error };
}

import { useEffect, useState } from 'react';
import dashboardApi from '../dashboardApi';

export default function useDashboard() {
  const [data, setData] = useState(null);
  const [error, setError] = useState('');
  useEffect(() => { let active = true; dashboardApi.getSummary().then((result) => { if (active) setData(result); }).catch(() => { if (active) setError('Không tải được dữ liệu tổng quan.'); }); return () => { active = false; }; }, []);
  return { data, error, loading: !data && !error };
}

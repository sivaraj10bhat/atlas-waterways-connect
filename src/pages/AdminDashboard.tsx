import { useEffect, useState } from 'react';
import axios from 'axios';
import { Button } from '@/components/ui/button';

const AdminDashboard = () => {
  const [stats, setStats] = useState<any>(null);

  useEffect(() => {
    const token = localStorage.getItem('token');
    if (!token) return;
    axios.get('/api/admin/stats', { headers: { Authorization: `Bearer ${token}` } }).then((res) => setStats(res.data)).catch(() => {});
  }, []);

  return (
    <div className="p-6">
      <h1 className="text-2xl font-bold mb-4">Admin Dashboard</h1>
      {!stats && <p>Loading stats...</p>}
      {stats && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="p-4 border rounded">Total Bookings: {stats.totalBookings}</div>
          <div className="p-4 border rounded">Revenue: ₹{stats.totalRevenue}</div>
          <div className="p-4 border rounded">Active Ferries: {stats.activeFerries}</div>
        </div>
      )}
    </div>
  );
};

export default AdminDashboard;

'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { machinesApi } from '@/lib/api';

interface Machine {
  id: number;
  name: string;
  status: string;
  temperature: number;
  energyConsumption: number;
  lastUpdated: string;
}

export default function DashboardPage() {
  const [machines, setMachines] = useState<Machine[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const router = useRouter();

  const fetchMachines = async () => {
    try {
      const data = await machinesApi.getAll();
      setMachines(data);
      setError('');
    } catch (err: any) {
      if (err.response?.status === 401) {
        router.push('/');
      } else {
        setError('Failed to fetch machines');
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const token = localStorage.getItem('token');
    if (!token) {
      router.push('/');
      return;
    }
    fetchMachines();
    const interval = setInterval(fetchMachines, 10000);
    return () => clearInterval(interval);
  }, [router]);

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    router.push('/');
  };

  const getStatusStyle = (status: string) => {
    switch (status) {
      case 'Running':
        return { background: '#10b981', color: 'white' };
      case 'Idle':
        return { background: '#f59e0b', color: 'white' };
      case 'Stopped':
        return { background: '#ef4444', color: 'white' };
      default:
        return { background: '#6b7280', color: 'white' };
    }
  };

  if (loading) {
    return (
      <div style={{
        minHeight: '100vh',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        background: '#f3f4f6'
      }}>
        <div style={{ textAlign: 'center' }}>
          <div style={{
            width: '64px',
            height: '64px',
            border: '4px solid #3b82f6',
            borderTopColor: 'transparent',
            borderRadius: '50%',
            margin: '0 auto 20px',
            animation: 'spin 1s linear infinite'
          }}></div>
          <p style={{ fontSize: '20px', fontWeight: '600', color: '#374151' }}>Loading machines...</p>
          <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
        </div>
      </div>
    );
  }

  return (
    <div style={{
      minHeight: '100vh',
      background: 'linear-gradient(to bottom right, #f9fafb, #e5e7eb)',
      padding: '32px'
    }}>
      <div style={{ maxWidth: '1280px', margin: '0 auto' }}>
        {/* Header */}
        <div style={{
          background: 'white',
          borderRadius: '16px',
          boxShadow: '0 4px 6px rgba(0,0,0,0.1)',
          padding: '24px',
          marginBottom: '24px'
        }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '16px' }}>
            <div>
              <h1 style={{ fontSize: '28px', fontWeight: 'bold', color: '#111827', marginBottom: '4px' }}>
                Machine Monitoring Dashboard
              </h1>
              <p style={{ color: '#6b7280' }}>Real-time industrial IoT monitoring system</p>
            </div>
            <button
              onClick={handleLogout}
              style={{
                background: '#ef4444',
                color: 'white',
                padding: '12px 24px',
                borderRadius: '8px',
                fontWeight: '600',
                border: 'none',
                cursor: 'pointer',
                boxShadow: '0 4px 6px rgba(239, 68, 68, 0.3)'
              }}
              onMouseOver={(e) => e.currentTarget.style.background = '#dc2626'}
              onMouseOut={(e) => e.currentTarget.style.background = '#ef4444'}
            >
              Logout
            </button>
          </div>
        </div>

        {error && (
          <div style={{
            background: '#fef2f2',
            borderLeft: '4px solid #ef4444',
            color: '#991b1b',
            padding: '16px',
            borderRadius: '8px',
            marginBottom: '24px',
            boxShadow: '0 2px 4px rgba(0,0,0,0.1)'
          }}>
            {error}
          </div>
        )}

        {/* Table */}
        <div style={{
          background: 'white',
          borderRadius: '16px',
          boxShadow: '0 4px 6px rgba(0,0,0,0.1)',
          overflow: 'hidden'
        }}>
          <div style={{ overflowX: 'auto' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse' }}>
              <thead>
                <tr style={{ background: 'linear-gradient(to right, #3b82f6, #2563eb)' }}>
                  <th style={{ padding: '16px 24px', textAlign: 'left', fontSize: '12px', fontWeight: 'bold', color: 'white', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                    Machine Name
                  </th>
                  <th style={{ padding: '16px 24px', textAlign: 'left', fontSize: '12px', fontWeight: 'bold', color: 'white', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                    Status
                  </th>
                  <th style={{ padding: '16px 24px', textAlign: 'left', fontSize: '12px', fontWeight: 'bold', color: 'white', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                    Temperature
                  </th>
                  <th style={{ padding: '16px 24px', textAlign: 'left', fontSize: '12px', fontWeight: 'bold', color: 'white', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                    Energy
                  </th>
                  <th style={{ padding: '16px 24px', textAlign: 'left', fontSize: '12px', fontWeight: 'bold', color: 'white', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody>
                {machines.map((machine, index) => (
                  <tr
                    key={machine.id}
                    style={{
                      background: index % 2 === 0 ? 'white' : '#f9fafb',
                      cursor: 'pointer',
                      transition: 'background 0.2s'
                    }}
                    onClick={() => router.push(`/machines/${machine.id}`)}
                    onMouseOver={(e) => e.currentTarget.style.background = '#eff6ff'}
                    onMouseOut={(e) => e.currentTarget.style.background = index % 2 === 0 ? 'white' : '#f9fafb'}
                  >
                    <td style={{ padding: '16px 24px', borderTop: '1px solid #e5e7eb' }}>
                      <div style={{ display: 'flex', alignItems: 'center' }}>
                        <div style={{
                          width: '40px',
                          height: '40px',
                          background: 'linear-gradient(135deg, #3b82f6, #2563eb)',
                          borderRadius: '8px',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          marginRight: '12px',
                          fontWeight: 'bold',
                          color: 'white'
                        }}>
                          {machine.id}
                        </div>
                        <span style={{ fontSize: '14px', fontWeight: '600', color: '#111827' }}>
                          {machine.name}
                        </span>
                      </div>
                    </td>
                    <td style={{ padding: '16px 24px', borderTop: '1px solid #e5e7eb' }}>
                      <span style={{
                        ...getStatusStyle(machine.status),
                        padding: '6px 12px',
                        borderRadius: '20px',
                        fontSize: '12px',
                        fontWeight: 'bold',
                        display: 'inline-block'
                      }}>
                        {machine.status}
                      </span>
                    </td>
                    <td style={{ padding: '16px 24px', borderTop: '1px solid #e5e7eb', fontSize: '14px', fontWeight: '600', color: '#111827' }}>
                      🌡️ {machine.temperature}°C
                    </td>
                    <td style={{ padding: '16px 24px', borderTop: '1px solid #e5e7eb', fontSize: '14px', fontWeight: '600', color: '#111827' }}>
                      ⚡ {machine.energyConsumption} kWh
                    </td>
                    <td style={{ padding: '16px 24px', borderTop: '1px solid #e5e7eb' }}>
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          router.push(`/machines/${machine.id}`);
                        }}
                        style={{
                          color: '#3b82f6',
                          fontWeight: '600',
                          fontSize: '14px',
                          background: 'none',
                          border: 'none',
                          cursor: 'pointer'
                        }}
                        onMouseOver={(e) => e.currentTarget.style.color = '#1e40af'}
                        onMouseOut={(e) => e.currentTarget.style.color = '#3b82f6'}
                      >
                        View Details →
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Footer */}
        <div style={{
          marginTop: '24px',
          background: 'white',
          padding: '16px 24px',
          borderRadius: '8px',
          boxShadow: '0 2px 4px rgba(0,0,0,0.1)',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          flexWrap: 'wrap',
          gap: '16px'
        }}>
          <div style={{ display: 'flex', alignItems: 'center', fontSize: '14px', color: '#6b7280' }}>
            <div style={{
              width: '8px',
              height: '8px',
              background: '#10b981',
              borderRadius: '50%',
              marginRight: '8px',
              animation: 'pulse 2s infinite'
            }}></div>
            Auto-refreshing every 10 seconds
            <style>{`@keyframes pulse { 0%, 100% { opacity: 1; } 50% { opacity: 0.5; } }`}</style>
          </div>
          <div style={{ fontSize: '14px', fontWeight: '600', color: '#111827' }}>
            Total Machines: <span style={{ color: '#3b82f6' }}>{machines.length}</span>
          </div>
        </div>
      </div>
    </div>
  );
}

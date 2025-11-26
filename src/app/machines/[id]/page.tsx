'use client';

import { useEffect, useState } from 'react';
import { useRouter, useParams } from 'next/navigation';
import { machinesApi } from '@/lib/api';
import MachineChart from '@/components/MachineChart';

interface Machine {
  id: number;
  name: string;
  status: string;
  temperature: number;
  energyConsumption: number;
  temperatureHistory: number[];
  lastUpdated: string;
}

export default function MachineDetailsPage() {
  const [machine, setMachine] = useState<Machine | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [newTemp, setNewTemp] = useState('');
  const [updating, setUpdating] = useState(false);
  const [success, setSuccess] = useState(false);
  const router = useRouter();
  const params = useParams();
  const machineId = Number(params.id);

  useEffect(() => {
    const token = localStorage.getItem('token');
    if (!token) {
      router.push('/');
      return;
    }

    const fetchMachine = async () => {
      try {
        const data = await machinesApi.getOne(machineId);
        setMachine(data);
        setNewTemp(data.temperature.toString());
        setError('');
      } catch (err: any) {
        if (err.response?.status === 401) {
          router.push('/');
        } else {
          setError('Failed to fetch machine details');
        }
      } finally {
        setLoading(false);
      }
    };

    fetchMachine();
  }, [machineId, router]);

  const handleUpdateTemperature = async (e: React.FormEvent) => {
    e.preventDefault();
    setUpdating(true);
    setSuccess(false);

    try {
      const updated = await machinesApi.update(machineId, {
        temperature: Number(newTemp),
      });
      setMachine(updated);
      setError('');
      setSuccess(true);
      setTimeout(() => setSuccess(false), 3000);
    } catch (err: any) {
      setError('Failed to update temperature');
    } finally {
      setUpdating(false);
    }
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
          <p style={{ fontSize: '20px', fontWeight: '600', color: '#374151' }}>Loading...</p>
          <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
        </div>
      </div>
    );
  }

  if (!machine) {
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
            width: '80px',
            height: '80px',
            background: '#fee2e2',
            borderRadius: '50%',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            margin: '0 auto 16px'
          }}>
            <span style={{ fontSize: '40px' }}>❌</span>
          </div>
          <h2 style={{ fontSize: '24px', fontWeight: 'bold', color: '#111827', marginBottom: '8px' }}>
            Machine Not Found
          </h2>
          <button
            onClick={() => router.push('/dashboard')}
            style={{
              background: '#3b82f6',
              color: 'white',
              padding: '12px 24px',
              borderRadius: '8px',
              fontWeight: '600',
              border: 'none',
              cursor: 'pointer',
              marginTop: '16px'
            }}
          >
            Back to Dashboard
          </button>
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
      <div style={{ maxWidth: '1024px', margin: '0 auto' }}>
        {/* Back Button */}
        <button
          onClick={() => router.back()}
          style={{
            background: 'white',
            color: '#3b82f6',
            padding: '10px 20px',
            borderRadius: '8px',
            fontWeight: '600',
            border: '2px solid #3b82f6',
            cursor: 'pointer',
            marginBottom: '24px',
            fontSize: '14px'
          }}
          onMouseOver={(e) => {
            e.currentTarget.style.background = '#3b82f6';
            e.currentTarget.style.color = 'white';
          }}
          onMouseOut={(e) => {
            e.currentTarget.style.background = 'white';
            e.currentTarget.style.color = '#3b82f6';
          }}
        >
          ← Back to Dashboard
        </button>

        {/* Header Card */}
        <div style={{
          background: 'white',
          borderRadius: '16px',
          boxShadow: '0 4px 6px rgba(0,0,0,0.1)',
          padding: '24px',
          marginBottom: '24px'
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
            <div style={{
              width: '64px',
              height: '64px',
              background: 'linear-gradient(135deg, #3b82f6, #2563eb)',
              borderRadius: '12px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontSize: '28px',
              fontWeight: 'bold',
              color: 'white',
              boxShadow: '0 4px 6px rgba(59, 130, 246, 0.4)'
            }}>
              {machine.id}
            </div>
            <div>
              <h1 style={{ fontSize: '28px', fontWeight: 'bold', color: '#111827', marginBottom: '8px' }}>
                {machine.name}
              </h1>
              <span style={{
                ...getStatusStyle(machine.status),
                padding: '6px 16px',
                borderRadius: '20px',
                fontSize: '14px',
                fontWeight: 'bold',
                display: 'inline-block'
              }}>
                {machine.status}
              </span>
            </div>
          </div>
        </div>

        {/* Alerts */}
        {error && (
          <div style={{
            background: '#fef2f2',
            borderLeft: '4px solid #ef4444',
            color: '#991b1b',
            padding: '16px',
            borderRadius: '8px',
            marginBottom: '24px'
          }}>
            {error}
          </div>
        )}

        {success && (
          <div style={{
            background: '#f0fdf4',
            borderLeft: '4px solid #10b981',
            color: '#065f46',
            padding: '16px',
            borderRadius: '8px',
            marginBottom: '24px'
          }}>
            ✅ Temperature updated successfully!
          </div>
        )}

        {/* Stats Grid */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))', gap: '24px', marginBottom: '24px' }}>
          <div style={{
            background: 'linear-gradient(135deg, #fef3c7, #fbbf24)',
            padding: '24px',
            borderRadius: '16px',
            boxShadow: '0 4px 6px rgba(0,0,0,0.1)'
          }}>
            <p style={{ fontSize: '14px', fontWeight: '600', color: '#78350f', marginBottom: '8px' }}>
              Current Temperature
            </p>
            <p style={{ fontSize: '36px', fontWeight: 'bold', color: '#78350f' }}>
              {machine.temperature}°C
            </p>
          </div>

          <div style={{
            background: 'linear-gradient(135deg, #dbeafe, #60a5fa)',
            padding: '24px',
            borderRadius: '16px',
            boxShadow: '0 4px 6px rgba(0,0,0,0.1)'
          }}>
            <p style={{ fontSize: '14px', fontWeight: '600', color: '#1e3a8a', marginBottom: '8px' }}>
              Energy Consumption
            </p>
            <p style={{ fontSize: '36px', fontWeight: 'bold', color: '#1e3a8a' }}>
              {machine.energyConsumption} <span style={{ fontSize: '20px' }}>kWh</span>
            </p>
          </div>
        </div>

        {/* Update Form */}
        <div style={{
          background: 'white',
          borderRadius: '16px',
          boxShadow: '0 4px 6px rgba(0,0,0,0.1)',
          padding: '24px',
          marginBottom: '24px'
        }}>
          <h2 style={{ fontSize: '20px', fontWeight: 'bold', color: '#111827', marginBottom: '20px' }}>
            📝 Update Machine Readings
          </h2>
          <form onSubmit={handleUpdateTemperature}>
            <div style={{ marginBottom: '16px' }}>
              <label style={{ display: 'block', fontSize: '14px', fontWeight: '600', color: '#374151', marginBottom: '8px' }}>
                Temperature (°C)
              </label>
              <input
                type="number"
                value={newTemp}
                onChange={(e) => setNewTemp(e.target.value)}
                style={{
                  width: '100%',
                  padding: '12px',
                  border: '2px solid #e5e7eb',
                  borderRadius: '8px',
                  fontSize: '16px',
                  outline: 'none'
                }}
                onFocus={(e) => e.target.style.borderColor = '#3b82f6'}
                onBlur={(e) => e.target.style.borderColor = '#e5e7eb'}
                step="0.1"
                required
              />
            </div>

            <button
              type="submit"
              disabled={updating}
              style={{
                width: '100%',
                background: updating ? '#9ca3af' : 'linear-gradient(to right, #3b82f6, #2563eb)',
                color: 'white',
                padding: '14px',
                borderRadius: '8px',
                fontSize: '16px',
                fontWeight: '600',
                border: 'none',
                cursor: updating ? 'not-allowed' : 'pointer',
                boxShadow: '0 4px 6px rgba(59, 130, 246, 0.4)'
              }}
            >
              {updating ? 'Updating...' : 'Update Temperature'}
            </button>
          </form>
        </div>

        {/* Chart */}
        <MachineChart temperatureHistory={machine.temperatureHistory} />

        {/* Last Updated */}
        <div style={{
          marginTop: '24px',
          background: 'white',
          padding: '16px 24px',
          borderRadius: '8px',
          boxShadow: '0 2px 4px rgba(0,0,0,0.1)',
          fontSize: '14px',
          color: '#6b7280',
          textAlign: 'center'
        }}>
          Last Updated: <strong style={{ color: '#111827' }}>{new Date(machine.lastUpdated).toLocaleString()}</strong>
        </div>
      </div>
    </div>
  );
}

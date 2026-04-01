import { useState, useEffect } from 'react';
import { apiClient } from '../services/apiClient';

interface HealthStatus {
  status: 'healthy' | 'degraded' | 'offline';
  timestamp: number;
  message: string;
}

export const useBackendHealth = () => {
  const [health, setHealth] = useState<HealthStatus>({
    status: 'offline',
    timestamp: 0,
    message: 'Loading...',
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const checkHealth = async () => {
      try {
        console.log('[Health Check] Checking backend health...');
        const response: any = await apiClient.get('/health');
        console.log('[Health Check] Response:', response);
        setHealth({
          status: response.status === 'ok' ? 'healthy' : 'degraded',
          timestamp: Date.now(),
          message: response.message || 'Backend online',
        });
      } catch (error: any) {
        console.error('[Health Check] Failed:', error.message);
        setHealth({
          status: 'offline',
          timestamp: Date.now(),
          message: `Backend unavailable: ${error.message || 'Connection refused'}`,
        });
      } finally {
        setLoading(false);
      }
    };

    checkHealth();
    const interval = setInterval(checkHealth, 30000);
    return () => clearInterval(interval);
  }, []);

  return { health, loading };
};

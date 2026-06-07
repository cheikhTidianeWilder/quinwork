import { useState, useEffect, useCallback } from 'react';
import api from '../api/axios';

export function useNotifications() {
  const [alertesStock, setAlertesStock] = useState([]);
  const [creditsClients, setCreditsClients] = useState([]);
  const [loading, setLoading] = useState(false);

  const refresh = useCallback(async () => {
    setLoading(true);
    try {
      const [stockRes, clientsRes] = await Promise.all([
        api.get('/produits/alertes-stock'),
        api.get('/clients'),
      ]);
      setAlertesStock(stockRes.data);
      setCreditsClients(clientsRes.data.filter((c) => c.solde_credit > 0));
    } catch {}
    finally { setLoading(false); }
  }, []);

  useEffect(() => {
    refresh();
    // Refresh toutes les 2 minutes
    const interval = setInterval(refresh, 120_000);
    return () => clearInterval(interval);
  }, [refresh]);

  const total = alertesStock.length + creditsClients.length;

  return { alertesStock, creditsClients, total, loading, refresh };
}

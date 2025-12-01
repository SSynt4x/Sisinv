import { useState, useEffect } from 'react';
import axios from 'axios';
import { API } from '@/App';
import { Package, Users, FileText, AlertTriangle, Truck } from 'lucide-react';
import { Link } from 'react-router-dom';

const Dashboard = () => {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchStats();
  }, []);

  const fetchStats = async () => {
    try {
      const response = await axios.get(`${API}/reports/dashboard`);
      setStats(response.data);
    } catch (error) {
      console.error('Error fetching stats:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return <div className="loading">Cargando...</div>;
  }

  const statCards = [
    {
      label: 'Total Productos',
      value: stats?.products_count || 0,
      icon: Package,
      color: 'bg-blue-100 text-blue-600',
      link: '/products'
    },
    {
      label: 'Total Clientes',
      value: stats?.customers_count || 0,
      icon: Users,
      color: 'bg-green-100 text-green-600',
      link: '/customers'
    },
    {
      label: 'Total Facturas',
      value: stats?.invoices_count || 0,
      icon: FileText,
      color: 'bg-purple-100 text-purple-600',
      link: '/invoices'
    },
    {
      label: 'Proveedores',
      value: stats?.suppliers_count || 0,
      icon: Truck,
      color: 'bg-orange-100 text-orange-600',
      link: '/suppliers'
    },
    {
      label: 'Stock Bajo',
      value: stats?.low_stock_count || 0,
      icon: AlertTriangle,
      color: 'bg-red-100 text-red-600',
      link: '/products'
    },
  ];

  return (
    <div className="page-container" data-testid="dashboard-page">
      <div className="page-header">
        <h1 className="page-title">Dashboard</h1>
        <p className="page-subtitle">Vista general del sistema</p>
      </div>

      <div className="stats-grid">
        {statCards.map((stat, index) => {
          const Icon = stat.icon;
          return (
            <Link to={stat.link} key={index}>
              <div className="stat-card" data-testid={`stat-card-${index}`}>
                <div className={`stat-icon ${stat.color}`}>
                  <Icon size={24} />
                </div>
                <div className="stat-label">{stat.label}</div>
                <div className="stat-value">{stat.value}</div>
              </div>
            </Link>
          );
        })}
      </div>

      {/* Recent Invoices */}
      {stats?.recent_invoices && stats.recent_invoices.length > 0 && (
        <div className="card">
          <h2 className="text-xl font-semibold mb-4">Facturas Recientes</h2>
          <div className="table-container">
            <table>
              <thead>
                <tr>
                  <th>Número</th>
                  <th>Cliente</th>
                  <th>Fecha</th>
                  <th>Total</th>
                </tr>
              </thead>
              <tbody>
                {stats.recent_invoices.map((invoice) => (
                  <tr key={invoice.id}>
                    <td>{invoice.numero_factura}</td>
                    <td>{invoice.cliente_nombre}</td>
                    <td>{new Date(invoice.created_at).toLocaleDateString()}</td>
                    <td className="font-semibold">RD$ {invoice.total.toFixed(2)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
};

export default Dashboard;
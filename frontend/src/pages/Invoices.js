import { useState, useEffect } from 'react';
import axios from 'axios';
import { API } from '@/App';
import { Plus, Eye, Printer } from 'lucide-react';
import { Link } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { toast } from 'sonner';
import PrintButton from '@/components/PrintButton';
import { printInvoice, printInvoicesList } from '@/utils/printHelpers';

const Invoices = () => {
  const [invoices, setInvoices] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchInvoices();
  }, []);

  const fetchInvoices = async () => {
    try {
      const response = await axios.get(`${API}/invoices`);
      setInvoices(response.data);
    } catch (error) {
      toast.error('Error al cargar facturas');
    } finally {
      setLoading(false);
    }
  };

  if (loading) return <div className="loading">Cargando...</div>;

  return (
    <div className="page-container" data-testid="invoices-page">
      <div className="page-header flex justify-between items-center">
        <div>
          <h1 className="page-title">Facturas</h1>
          <p className="page-subtitle">Gestión de facturas</p>
        </div>
        <div className="flex gap-2">
          {invoices.length > 0 && (
            <PrintButton 
              onClick={() => printInvoicesList(invoices)} 
              label="Imprimir Lista"
              data-testid="print-invoices-list-btn"
            />
          )}
          <Link to="/invoices/create">
            <Button data-testid="create-invoice-btn">
              <Plus size={18} />
              Nueva Factura
            </Button>
          </Link>
        </div>
      </div>

      {invoices.length === 0 ? (
        <div className="empty-state">
          <h3>No hay facturas</h3>
          <p>Crea tu primera factura</p>
        </div>
      ) : (
        <div className="table-container">
          <table>
            <thead>
              <tr>
                <th>Número</th>
                <th>Cliente</th>
                <th>Fecha</th>
                <th>Subtotal</th>
                <th>ITBIS (18%)</th>
                <th>Total</th>
                <th>Usuario</th>
                <th>Acciones</th>
              </tr>
            </thead>
            <tbody>
              {invoices.map((invoice) => (
                <tr key={invoice.id} data-testid={`invoice-row-${invoice.id}`}>
                  <td className="font-mono font-semibold">{invoice.numero_factura}</td>
                  <td>{invoice.cliente_nombre}</td>
                  <td>{new Date(invoice.created_at).toLocaleDateString()}</td>
                  <td>RD$ {invoice.subtotal.toFixed(2)}</td>
                  <td>RD$ {invoice.itbis.toFixed(2)}</td>
                  <td className="font-semibold text-lg">RD$ {invoice.total.toFixed(2)}</td>
                  <td>{invoice.usuario}</td>
                  <td>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => printInvoice(invoice)}
                      data-testid={`print-invoice-${invoice.id}`}
                    >
                      <Printer size={16} />
                    </Button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {invoices.length > 0 && (
        <div className="mt-6 p-4 bg-blue-50 border border-blue-200 rounded-lg">
          <div className="flex justify-between items-center">
            <span className="font-semibold text-gray-700">Total Facturado:</span>
            <span className="text-2xl font-bold text-blue-600">
              RD$ {invoices.reduce((sum, inv) => sum + inv.total, 0).toFixed(2)}
            </span>
          </div>
        </div>
      )}
    </div>
  );
};

export default Invoices;
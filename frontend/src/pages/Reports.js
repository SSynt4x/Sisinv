import { useState, useEffect } from 'react';
import axios from 'axios';
import { API } from '@/App';
import { toast } from 'sonner';
import { Package, AlertTriangle, FileText, TrendingUp } from 'lucide-react';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import PrintButton from '@/components/PrintButton';
import { printInventoryReport, printInvoicesList } from '@/utils/printHelpers';

const Reports = () => {
  const [inventoryReport, setInventoryReport] = useState(null);
  const [accountsReport, setAccountsReport] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchReports();
  }, []);

  const fetchReports = async () => {
    try {
      const [inventoryRes, accountsRes] = await Promise.all([
        axios.get(`${API}/reports/inventory`),
        axios.get(`${API}/reports/accounts-receivable`),
      ]);
      setInventoryReport(inventoryRes.data);
      setAccountsReport(accountsRes.data);
    } catch (error) {
      toast.error('Error al cargar reportes');
    } finally {
      setLoading(false);
    }
  };

  if (loading) return <div className="loading">Cargando...</div>;

  return (
    <div className="page-container" data-testid="reports-page">
      <div className="page-header flex justify-between items-center">
        <div>
          <h1 className="page-title">Reportes</h1>
          <p className="page-subtitle">Análisis y reportes del sistema</p>
        </div>
      </div>

      <Tabs defaultValue="inventory" className="w-full">
        <div className="flex justify-between items-center mb-4">
          <TabsList className="grid w-full max-w-md grid-cols-2">
            <TabsTrigger value="inventory" data-testid="tab-inventory">
              <Package size={16} className="mr-2" />
              Inventario
            </TabsTrigger>
            <TabsTrigger value="accounts" data-testid="tab-accounts">
              <FileText size={16} className="mr-2" />
              Cuentas por Cobrar
            </TabsTrigger>
          </TabsList>
        </div>

        <TabsContent value="inventory" className="mt-6">
          <div className="flex justify-end mb-4">
            {inventoryReport?.products?.length > 0 && (
              <PrintButton 
                onClick={() => printInventoryReport(inventoryReport.products)} 
                label="Imprimir Reporte"
                data-testid="print-inventory-btn"
              />
            )}
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
            <div className="card">
              <div className="flex items-center gap-3 mb-2">
                <Package className="text-blue-600" size={24} />
                <span className="text-sm text-gray-600">Total Productos</span>
              </div>
              <p className="text-3xl font-bold">{inventoryReport?.total_products || 0}</p>
            </div>
            <div className="card">
              <div className="flex items-center gap-3 mb-2">
                <AlertTriangle className="text-red-600" size={24} />
                <span className="text-sm text-gray-600">Stock Bajo</span>
              </div>
              <p className="text-3xl font-bold text-red-600">
                {inventoryReport?.low_stock_products?.length || 0}
              </p>
            </div>
            <div className="card">
              <div className="flex items-center gap-3 mb-2">
                <TrendingUp className="text-green-600" size={24} />
                <span className="text-sm text-gray-600">Valor Total</span>
              </div>
              <p className="text-2xl font-bold">
                RD$ {
                  inventoryReport?.products?.reduce((sum, p) => sum + (p.precio_venta * p.stock_actual), 0).toFixed(2) || '0.00'
                }
              </p>
            </div>
          </div>

          {inventoryReport?.low_stock_products?.length > 0 && (
            <div className="card mb-6">
              <h2 className="text-lg font-semibold mb-4 flex items-center gap-2">
                <AlertTriangle className="text-red-600" size={20} />
                Productos con Stock Bajo
              </h2>
              <div className="table-container">
                <table>
                  <thead>
                    <tr>
                      <th>SKU</th>
                      <th>Producto</th>
                      <th>Categoría</th>
                      <th>Stock Actual</th>
                      <th>Stock Mínimo</th>
                    </tr>
                  </thead>
                  <tbody>
                    {inventoryReport.low_stock_products.map((product) => (
                      <tr key={product.id}>
                        <td className="font-mono">{product.sku}</td>
                        <td className="font-medium">{product.nombre}</td>
                        <td>{product.categoria_nombre}</td>
                        <td className="text-red-600 font-semibold">{product.stock_actual}</td>
                        <td>{product.stock_minimo}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          <div className="card">
            <h2 className="text-lg font-semibold mb-4">Inventario General</h2>
            <div className="table-container">
              <table>
                <thead>
                  <tr>
                    <th>SKU</th>
                    <th>Producto</th>
                    <th>Categoría</th>
                    <th>Stock</th>
                    <th>Precio</th>
                    <th>Valor Total</th>
                  </tr>
                </thead>
                <tbody>
                  {inventoryReport?.products?.map((product) => (
                    <tr key={product.id}>
                      <td className="font-mono text-sm">{product.sku}</td>
                      <td className="font-medium">{product.nombre}</td>
                      <td>
                        <span className="badge badge-success">{product.categoria_nombre}</span>
                      </td>
                      <td>{product.stock_actual}</td>
                      <td>RD$ {product.precio_venta.toFixed(2)}</td>
                      <td className="font-semibold">
                        RD$ {(product.precio_venta * product.stock_actual).toFixed(2)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </TabsContent>

        <TabsContent value="accounts" className="mt-6">
          <div className="flex justify-end mb-4">
            {accountsReport?.invoices?.length > 0 && (
              <PrintButton 
                onClick={() => printInvoicesList(accountsReport.invoices)} 
                label="Imprimir Reporte"
                data-testid="print-accounts-btn"
              />
            )}
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
            <div className="card">
              <div className="flex items-center gap-3 mb-2">
                <FileText className="text-blue-600" size={24} />
                <span className="text-sm text-gray-600">Total Facturas</span>
              </div>
              <p className="text-3xl font-bold">{accountsReport?.total_invoices || 0}</p>
            </div>
            <div className="card">
              <div className="flex items-center gap-3 mb-2">
                <TrendingUp className="text-green-600" size={24} />
                <span className="text-sm text-gray-600">Total por Cobrar</span>
              </div>
              <p className="text-2xl font-bold text-green-600">
                RD$ {accountsReport?.total_receivable?.toFixed(2) || '0.00'}
              </p>
            </div>
          </div>

          <div className="card">
            <h2 className="text-lg font-semibold mb-4">Listado de Facturas</h2>
            {accountsReport?.invoices?.length === 0 ? (
              <div className="empty-state">
                <h3>No hay facturas</h3>
                <p>No se han creado facturas aún</p>
              </div>
            ) : (
              <div className="table-container">
                <table>
                  <thead>
                    <tr>
                      <th>Número Factura</th>
                      <th>Cliente</th>
                      <th>Fecha</th>
                      <th>Monto</th>
                    </tr>
                  </thead>
                  <tbody>
                    {accountsReport?.invoices?.map((invoice) => (
                      <tr key={invoice.id}>
                        <td className="font-mono font-semibold">{invoice.numero_factura}</td>
                        <td>{invoice.cliente_nombre}</td>
                        <td>{new Date(invoice.created_at).toLocaleDateString()}</td>
                        <td className="font-semibold">RD$ {invoice.total.toFixed(2)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
};

export default Reports;
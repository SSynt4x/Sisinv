import { useState, useEffect } from 'react';
import axios from 'axios';
import { API } from '@/App';
import { toast } from 'sonner';
import { useNavigate } from 'react-router-dom';
import { Plus, Trash2, ArrowLeft, Printer } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { printInvoice } from '@/utils/printHelpers';
import PaymentForm from '@/components/PaymentForm';

const CreateInvoice = () => {
  const navigate = useNavigate();
  const [customers, setCustomers] = useState([]);
  const [products, setProducts] = useState([]);
  const [selectedCustomer, setSelectedCustomer] = useState('');
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(false);
  const [createdInvoice, setCreatedInvoice] = useState(null);
  const [paymentData, setPaymentData] = useState({ metodo: 'Efectivo' });
  const [isPaymentValid, setIsPaymentValid] = useState(true);
  const user = JSON.parse(localStorage.getItem('user') || '{}');

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const [customersRes, productsRes] = await Promise.all([
        axios.get(`${API}/customers`),
        axios.get(`${API}/products`),
      ]);
      setCustomers(customersRes.data);
      setProducts(productsRes.data);
    } catch (error) {
      toast.error('Error al cargar datos');
    }
  };

  const addItem = () => {
    setItems([...items, { producto_id: '', cantidad: 1 }]);
  };

  const removeItem = (index) => {
    setItems(items.filter((_, i) => i !== index));
  };

  const updateItem = (index, field, value) => {
    const newItems = [...items];
    newItems[index][field] = value;
    setItems(newItems);
  };

  const calculateTotals = () => {
    let subtotal = 0;
    items.forEach((item) => {
      const product = products.find((p) => p.id === item.producto_id);
      if (product) {
        subtotal += product.precio_venta * item.cantidad;
      }
    });
    const itbis = subtotal * 0.18;
    const total = subtotal + itbis;
    return { subtotal, itbis, total };
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!selectedCustomer) {
      toast.error('Selecciona un cliente');
      return;
    }
    
    if (items.length === 0) {
      toast.error('Agrega al menos un producto');
      return;
    }

    if (!isPaymentValid) {
      toast.error('Completa correctamente los datos de pago');
      return;
    }

    setLoading(true);
    try {
      const response = await axios.post(`${API}/invoices`, {
        cliente_id: selectedCustomer,
        items: items.map((item) => ({
          producto_id: item.producto_id,
          cantidad: parseInt(item.cantidad),
        })),
        pago: paymentData,
        usuario: user.username,
      });
      setCreatedInvoice(response.data);
      toast.success('Factura creada exitosamente');
    } catch (error) {
      toast.error(error.response?.data?.detail || 'Error al crear factura');
    } finally {
      setLoading(false);
    }
  };

  const totals = calculateTotals();

  // Si la factura fue creada, mostrar opciones
  if (createdInvoice) {
    return (
      <div className="page-container" data-testid="invoice-created-page">
        <div className="page-header">
          <h1 className="page-title">✅ Factura Creada Exitosamente</h1>
        </div>

        <div className="card max-w-2xl mx-auto text-center space-y-6">
          <div>
            <h2 className="text-2xl font-bold text-green-600 mb-2">
              {createdInvoice.numero_factura}
            </h2>
            <p className="text-gray-600">Total: RD$ {createdInvoice.total.toFixed(2)}</p>
            <p className="text-gray-600">Cliente: {createdInvoice.cliente_nombre}</p>
          </div>

          <div className="flex justify-center gap-4">
            <Button
              onClick={() => {
                printInvoice(createdInvoice);
              }}
              data-testid="print-created-invoice-btn"
              size="lg"
            >
              <Printer size={20} />
              Imprimir Factura
            </Button>
            <Button
              variant="outline"
              onClick={() => navigate('/invoices')}
              size="lg"
            >
              Ver Todas las Facturas
            </Button>
            <Button
              variant="outline"
              onClick={() => {
                setCreatedInvoice(null);
                setSelectedCustomer('');
                setItems([]);
              }}
              size="lg"
            >
              Crear Otra Factura
            </Button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="page-container" data-testid="create-invoice-page">
      <div className="page-header">
        <Button variant="outline" onClick={() => navigate('/invoices')} className="mb-4">
          <ArrowLeft size={18} />
          Volver
        </Button>
        <h1 className="page-title">Nueva Factura</h1>
        <p className="page-subtitle">Crear factura de venta</p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        <div className="card">
          <h2 className="text-lg font-semibold mb-4">Información del Cliente</h2>
          <div>
            <Label>Cliente</Label>
            <select
              value={selectedCustomer}
              onChange={(e) => setSelectedCustomer(e.target.value)}
              data-testid="select-cliente"
              className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
              required
            >
              <option value="">Seleccionar cliente</option>
              {customers.map((customer) => (
                <option key={customer.id} value={customer.id}>
                  {customer.nombres} {customer.apellidos} - {customer.cedula}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="card">
          <div className="flex justify-between items-center mb-4">
            <h2 className="text-lg font-semibold">Productos</h2>
            <Button type="button" onClick={addItem} size="sm" data-testid="add-item-btn">
              <Plus size={16} />
              Agregar Producto
            </Button>
          </div>

          {items.length === 0 ? (
            <p className="text-gray-500 text-center py-8">No hay productos agregados</p>
          ) : (
            <div className="space-y-3">
              {items.map((item, index) => {
                const product = products.find((p) => p.id === item.producto_id);
                return (
                  <div key={index} className="flex gap-3 items-end p-3 bg-gray-50 rounded-lg">
                    <div className="flex-1">
                      <Label className="text-xs">Producto</Label>
                      <select
                        value={item.producto_id}
                        onChange={(e) => updateItem(index, 'producto_id', e.target.value)}
                        data-testid={`select-producto-${index}`}
                        className="flex h-10 w-full rounded-md border border-input bg-white px-3 py-2 text-sm"
                        required
                      >
                        <option value="">Seleccionar</option>
                        {products.map((prod) => (
                          <option key={prod.id} value={prod.id}>
                            {prod.nombre} - RD$ {prod.precio_venta} (Stock: {prod.stock_actual})
                          </option>
                        ))}
                      </select>
                    </div>
                    <div className="w-32">
                      <Label className="text-xs">Cantidad</Label>
                      <Input
                        type="number"
                        min="1"
                        value={item.cantidad}
                        onChange={(e) => updateItem(index, 'cantidad', e.target.value)}
                        data-testid={`input-cantidad-${index}`}
                        required
                      />
                    </div>
                    <div className="w-32">
                      <Label className="text-xs">Subtotal</Label>
                      <div className="h-10 flex items-center px-3 bg-white border rounded-md font-semibold">
                        RD$ {product ? (product.precio_venta * item.cantidad).toFixed(2) : '0.00'}
                      </div>
                    </div>
                    <Button
                      type="button"
                      variant="destructive"
                      size="sm"
                      onClick={() => removeItem(index)}
                      data-testid={`remove-item-${index}`}
                    >
                      <Trash2 size={16} />
                    </Button>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        <div className="card">
          <h2 className="text-lg font-semibold mb-4">Método de Pago</h2>
          <PaymentForm 
            onPaymentChange={setPaymentData}
            onValidationChange={setIsPaymentValid}
          />
        </div>

        <div className="card bg-gray-50">
          <h2 className="text-lg font-semibold mb-4">Resumen</h2>
          <div className="space-y-2">
            <div className="flex justify-between">
              <span className="text-gray-700">Subtotal:</span>
              <span className="font-semibold" data-testid="subtotal-display">RD$ {totals.subtotal.toFixed(2)}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-700">ITBIS (18%):</span>
              <span className="font-semibold" data-testid="itbis-display">RD$ {totals.itbis.toFixed(2)}</span>
            </div>
            <div className="flex justify-between text-xl pt-2 border-t border-gray-300">
              <span className="font-semibold">Total:</span>
              <span className="font-bold text-blue-600" data-testid="total-display">RD$ {totals.total.toFixed(2)}</span>
            </div>
          </div>
        </div>

        <div className="flex justify-end gap-3">
          <Button type="button" variant="outline" onClick={() => navigate('/invoices')}>
            Cancelar
          </Button>
          <Button type="submit" disabled={loading} data-testid="submit-invoice-btn">
            {loading ? 'Creando...' : 'Crear Factura'}
          </Button>
        </div>
      </form>
    </div>
  );
};

export default CreateInvoice;
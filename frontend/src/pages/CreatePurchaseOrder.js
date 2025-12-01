import { useState, useEffect } from 'react';
import axios from 'axios';
import { API } from '@/App';
import { toast } from 'sonner';
import { useNavigate } from 'react-router-dom';
import { Plus, Trash2, ArrowLeft } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';

const CreatePurchaseOrder = () => {
  const navigate = useNavigate();
  const [suppliers, setSuppliers] = useState([]);
  const [products, setProducts] = useState([]);
  const [selectedSupplier, setSelectedSupplier] = useState('');
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(false);
  const user = JSON.parse(localStorage.getItem('user') || '{}');

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const [suppliersRes, productsRes] = await Promise.all([
        axios.get(`${API}/suppliers`),
        axios.get(`${API}/products`),
      ]);
      setSuppliers(suppliersRes.data);
      setProducts(productsRes.data);
    } catch (error) {
      toast.error('Error al cargar datos');
    }
  };

  const addItem = () => {
    setItems([...items, { producto_id: '', cantidad: 1, precio: '0' }]);
  };

  const removeItem = (index) => {
    setItems(items.filter((_, i) => i !== index));
  };

  const updateItem = (index, field, value) => {
    const newItems = [...items];
    
    if (field === 'producto_id') {
      // Cuando se selecciona un producto, autocompletar el precio con el costo
      const product = products.find(p => p.id === value);
      if (product) {
        newItems[index]['producto_id'] = value;
        newItems[index]['precio'] = product.costo.toString();
      }
    } else {
      newItems[index][field] = value;
    }
    
    setItems(newItems);
  };

  const calculateTotals = () => {
    let subtotal = 0;
    items.forEach((item) => {
      if (item.precio && item.cantidad) {
        subtotal += parseFloat(item.precio || 0) * parseInt(item.cantidad || 0);
      }
    });
    const itbis = subtotal * 0.18;
    const total = subtotal + itbis;
    return { subtotal, itbis, total };
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!selectedSupplier) {
      toast.error('Selecciona un proveedor');
      return;
    }
    
    if (items.length === 0) {
      toast.error('Agrega al menos un producto');
      return;
    }

    setLoading(true);
    try {
      await axios.post(`${API}/purchase-orders`, {
        proveedor_id: selectedSupplier,
        items: items.map((item) => ({
          producto_id: item.producto_id,
          cantidad: parseInt(item.cantidad),
          precio: parseFloat(item.precio),
        })),
        usuario: user.username,
      });
      toast.success('Orden de compra creada exitosamente');
      navigate('/purchase-orders');
    } catch (error) {
      toast.error(error.response?.data?.detail || 'Error al crear orden');
    } finally {
      setLoading(false);
    }
  };

  const totals = calculateTotals();

  return (
    <div className="page-container" data-testid="create-po-page">
      <div className="page-header">
        <Button variant="outline" onClick={() => navigate('/purchase-orders')} className="mb-4">
          <ArrowLeft size={18} />
          Volver
        </Button>
        <h1 className="page-title">Nueva Orden de Compra</h1>
        <p className="page-subtitle">Crear orden de compra a proveedor</p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        <div className="card">
          <h2 className="text-lg font-semibold mb-4">Información del Proveedor</h2>
          <div>
            <Label>Proveedor</Label>
            <select
              value={selectedSupplier}
              onChange={(e) => setSelectedSupplier(e.target.value)}
              data-testid="select-proveedor"
              className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
              required
            >
              <option value="">Seleccionar proveedor</option>
              {suppliers.map((supplier) => (
                <option key={supplier.id} value={supplier.id}>
                  {supplier.nombre} - {supplier.telefono}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="card">
          <div className="flex justify-between items-center mb-4">
            <div>
              <h2 className="text-lg font-semibold">Productos</h2>
              <p className="text-sm text-gray-600 mt-1">
                ℹ️ El precio unitario se establece automáticamente según el costo del producto
              </p>
            </div>
            <Button type="button" onClick={addItem} size="sm" data-testid="add-po-item-btn">
              <Plus size={16} />
              Agregar Producto
            </Button>
          </div>

          {items.length === 0 ? (
            <p className="text-gray-500 text-center py-8">No hay productos agregados</p>
          ) : (
            <div className="space-y-3">
              {items.map((item, index) => {
                const product = products.find(p => p.id === item.producto_id);
                const subtotal = item.precio && item.cantidad ? parseFloat(item.precio) * parseInt(item.cantidad) : 0;
                return (
                  <div key={index} className="flex gap-3 items-end p-3 bg-gray-50 rounded-lg">
                    <div className="flex-1">
                      <Label className="text-xs">Producto</Label>
                      <select
                        value={item.producto_id}
                        onChange={(e) => updateItem(index, 'producto_id', e.target.value)}
                        data-testid={`select-po-producto-${index}`}
                        className="flex h-10 w-full rounded-md border border-input bg-white px-3 py-2 text-sm"
                        required
                      >
                        <option value="">Seleccionar</option>
                        {products.map((prod) => (
                          <option key={prod.id} value={prod.id}>
                            {prod.nombre} (SKU: {prod.sku}) - Costo: RD$ {prod.costo.toFixed(2)}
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
                        data-testid={`input-po-cantidad-${index}`}
                        required
                      />
                    </div>
                    <div className="w-32">
                      <Label className="text-xs">Precio Unitario</Label>
                      <Input
                        type="number"
                        step="0.01"
                        min="0.01"
                        value={item.precio}
                        readOnly
                        disabled
                        data-testid={`input-po-precio-${index}`}
                        className="bg-gray-100 cursor-not-allowed"
                        title="El precio se establece automáticamente según el costo del producto"
                      />
                    </div>
                    <div className="w-32">
                      <Label className="text-xs">Subtotal</Label>
                      <div className="h-10 flex items-center px-3 bg-white border rounded-md font-semibold">
                        RD$ {subtotal.toFixed(2)}
                      </div>
                    </div>
                    <Button
                      type="button"
                      variant="destructive"
                      size="sm"
                      onClick={() => removeItem(index)}
                      data-testid={`remove-po-item-${index}`}
                    >
                      <Trash2 size={16} />
                    </Button>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        <div className="card bg-gray-50">
          <h2 className="text-lg font-semibold mb-4">Resumen</h2>
          <div className="space-y-2">
            <div className="flex justify-between">
              <span className="text-gray-700">Subtotal:</span>
              <span className="font-semibold" data-testid="po-subtotal-display">RD$ {totals.subtotal.toFixed(2)}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-700">ITBIS (18%):</span>
              <span className="font-semibold" data-testid="po-itbis-display">RD$ {totals.itbis.toFixed(2)}</span>
            </div>
            <div className="flex justify-between text-xl pt-2 border-t border-gray-300">
              <span className="font-semibold">Total:</span>
              <span className="font-bold text-green-600" data-testid="po-total-display">RD$ {totals.total.toFixed(2)}</span>
            </div>
          </div>
        </div>

        <div className="flex justify-end gap-3">
          <Button type="button" variant="outline" onClick={() => navigate('/purchase-orders')}>
            Cancelar
          </Button>
          <Button type="submit" disabled={loading} data-testid="submit-po-btn">
            {loading ? 'Creando...' : 'Crear Orden'}
          </Button>
        </div>
      </form>
    </div>
  );
};

export default CreatePurchaseOrder;
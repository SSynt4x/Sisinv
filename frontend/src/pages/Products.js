import { useState, useEffect } from 'react';
import axios from 'axios';
import { API } from '@/App';
import { toast } from 'sonner';
import { Plus, Edit, Trash2, AlertTriangle } from 'lucide-react';
import { Button } from '@/components/ui/button';
import PrintButton from '@/components/PrintButton';
import { printProductsList } from '@/utils/printHelpers';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';

const Products = () => {
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [open, setOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState(null);
  const [formData, setFormData] = useState({
    sku: '',
    nombre: '',
    categoria_id: '',
    precio_venta: '',
    costo: '',
    stock_actual: '',
    stock_minimo: '',
  });

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const [productsRes, categoriesRes] = await Promise.all([
        axios.get(`${API}/products`),
        axios.get(`${API}/categories`),
      ]);
      setProducts(productsRes.data);
      setCategories(categoriesRes.data);
    } catch (error) {
      toast.error('Error al cargar datos');
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const payload = {
        ...formData,
        precio_venta: parseFloat(formData.precio_venta),
        costo: parseFloat(formData.costo),
        stock_actual: parseInt(formData.stock_actual),
        stock_minimo: parseInt(formData.stock_minimo),
      };

      if (editingProduct) {
        await axios.put(`${API}/products/${editingProduct.id}`, payload);
        toast.success('Producto actualizado');
      } else {
        await axios.post(`${API}/products`, payload);
        toast.success('Producto creado');
      }

      setOpen(false);
      resetForm();
      fetchData();
    } catch (error) {
      toast.error(error.response?.data?.detail || 'Error al guardar producto');
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('¿Está seguro de eliminar este producto?')) return;
    try {
      await axios.delete(`${API}/products/${id}`);
      toast.success('Producto eliminado');
      fetchData();
    } catch (error) {
      toast.error('Error al eliminar producto');
    }
  };

  const handleEdit = (product) => {
    setEditingProduct(product);
    setFormData({
      sku: product.sku,
      nombre: product.nombre,
      categoria_id: product.categoria_id,
      precio_venta: product.precio_venta.toString(),
      costo: product.costo.toString(),
      stock_actual: product.stock_actual.toString(),
      stock_minimo: product.stock_minimo.toString(),
    });
    setOpen(true);
  };

  const resetForm = () => {
    setFormData({
      sku: '',
      nombre: '',
      categoria_id: '',
      precio_venta: '',
      costo: '',
      stock_actual: '',
      stock_minimo: '',
    });
    setEditingProduct(null);
  };

  if (loading) return <div className="loading">Cargando...</div>;

  return (
    <div className="page-container" data-testid="products-page">
      <div className="page-header flex justify-between items-center">
        <div>
          <h1 className="page-title">Productos</h1>
          <p className="page-subtitle">Gestión de inventario</p>
        </div>
        <div className="flex gap-2">
          {products.length > 0 && (
            <PrintButton 
              onClick={() => printProductsList(products)} 
              label="Imprimir Lista"
              data-testid="print-products-btn"
            />
          )}
          <Dialog open={open} onOpenChange={(val) => { setOpen(val); if (!val) resetForm(); }}>
            <DialogTrigger asChild>
              <Button data-testid="add-product-btn">
                <Plus size={18} />
                Nuevo Producto
              </Button>
            </DialogTrigger>
          <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle>{editingProduct ? 'Editar' : 'Nuevo'} Producto</DialogTitle>
            </DialogHeader>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label>SKU</Label>
                  <Input
                    value={formData.sku}
                    onChange={(e) => setFormData({ ...formData, sku: e.target.value })}
                    data-testid="input-sku"
                    required
                  />
                </div>
                <div>
                  <Label>Nombre del Producto</Label>
                  <Input
                    value={formData.nombre}
                    onChange={(e) => setFormData({ ...formData, nombre: e.target.value })}
                    data-testid="input-nombre"
                    required
                  />
                </div>
                <div>
                  <Label>Categoría</Label>
                  <select
                    value={formData.categoria_id}
                    onChange={(e) => setFormData({ ...formData, categoria_id: e.target.value })}
                    data-testid="select-categoria"
                    className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
                    required
                  >
                    <option value="">Seleccionar categoría</option>
                    {categories.map((cat) => (
                      <option key={cat.id} value={cat.id}>
                        {cat.nombre}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <Label>Precio de Venta</Label>
                  <Input
                    type="number"
                    step="0.01"
                    value={formData.precio_venta}
                    onChange={(e) => setFormData({ ...formData, precio_venta: e.target.value })}
                    data-testid="input-precio-venta"
                    required
                  />
                </div>
                <div>
                  <Label>Costo</Label>
                  <Input
                    type="number"
                    step="0.01"
                    value={formData.costo}
                    onChange={(e) => setFormData({ ...formData, costo: e.target.value })}
                    data-testid="input-costo"
                    required
                  />
                </div>
                <div>
                  <Label>Stock Actual</Label>
                  <Input
                    type="number"
                    value={formData.stock_actual}
                    onChange={(e) => setFormData({ ...formData, stock_actual: e.target.value })}
                    data-testid="input-stock-actual"
                    required
                  />
                </div>
                <div>
                  <Label>Stock Mínimo</Label>
                  <Input
                    type="number"
                    value={formData.stock_minimo}
                    onChange={(e) => setFormData({ ...formData, stock_minimo: e.target.value })}
                    data-testid="input-stock-minimo"
                    required
                  />
                </div>
              </div>
              <div className="flex justify-end gap-2">
                <Button type="button" variant="outline" onClick={() => { setOpen(false); resetForm(); }}>
                  Cancelar
                </Button>
                <Button type="submit" data-testid="submit-product-btn">
                  {editingProduct ? 'Actualizar' : 'Crear'}
                </Button>
              </div>
            </form>
          </DialogContent>
        </Dialog>
        </div>
      </div>

      {products.length === 0 ? (
        <div className="empty-state">
          <h3>No hay productos</h3>
          <p>Comienza agregando tu primer producto</p>
        </div>
      ) : (
        <div className="table-container">
          <table>
            <thead>
              <tr>
                <th>SKU</th>
                <th>Producto</th>
                <th>Categoría</th>
                <th>Stock</th>
                <th>Mínimo</th>
                <th>Precio</th>
                <th>Total</th>
                <th>Acciones</th>
              </tr>
            </thead>
            <tbody>
              {products.map((product) => (
                <tr key={product.id} data-testid={`product-row-${product.id}`}>
                  <td className="font-mono text-sm">{product.sku}</td>
                  <td className="font-medium">{product.nombre}</td>
                  <td>
                    <span className="badge badge-success">{product.categoria_nombre}</span>
                  </td>
                  <td>
                    <div className="flex items-center gap-2">
                      {product.stock_actual <= product.stock_minimo && (
                        <AlertTriangle size={16} className="text-red-500" />
                      )}
                      <span className={product.stock_actual <= product.stock_minimo ? 'text-red-600 font-semibold' : ''}>
                        {product.stock_actual}
                      </span>
                    </div>
                  </td>
                  <td>{product.stock_minimo}</td>
                  <td>RD$ {product.precio_venta.toFixed(2)}</td>
                  <td className="font-semibold">RD$ {(product.precio_venta * product.stock_actual).toFixed(2)}</td>
                  <td>
                    <div className="flex gap-2">
                      <button
                        onClick={() => handleEdit(product)}
                        data-testid={`edit-product-${product.id}`}
                        className="text-blue-600 hover:text-blue-800"
                      >
                        <Edit size={18} />
                      </button>
                      <button
                        onClick={() => handleDelete(product.id)}
                        data-testid={`delete-product-${product.id}`}
                        className="text-red-600 hover:text-red-800"
                      >
                        <Trash2 size={18} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
};

export default Products;
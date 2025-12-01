import { useState, useEffect } from 'react';
import axios from 'axios';
import { API } from '@/App';
import { toast } from 'sonner';
import { Plus, Trash2, Mail, Phone, MapPin } from 'lucide-react';
import { Button } from '@/components/ui/button';
import PrintButton from '@/components/PrintButton';
import { printSuppliersList } from '@/utils/printHelpers';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';

const Suppliers = () => {
  const [suppliers, setSuppliers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [open, setOpen] = useState(false);
  const [formData, setFormData] = useState({
    nombre: '',
    correo: '',
    telefono: '',
    direccion: '',
  });

  useEffect(() => {
    fetchSuppliers();
  }, []);

  const fetchSuppliers = async () => {
    try {
      const response = await axios.get(`${API}/suppliers`);
      setSuppliers(response.data);
    } catch (error) {
      toast.error('Error al cargar proveedores');
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await axios.post(`${API}/suppliers`, formData);
      toast.success('Proveedor creado');
      setOpen(false);
      setFormData({ nombre: '', correo: '', telefono: '', direccion: '' });
      fetchSuppliers();
    } catch (error) {
      toast.error(error.response?.data?.detail || 'Error al crear proveedor');
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('¿Está seguro de eliminar este proveedor?')) return;
    try {
      await axios.delete(`${API}/suppliers/${id}`);
      toast.success('Proveedor eliminado');
      fetchSuppliers();
    } catch (error) {
      toast.error('Error al eliminar proveedor');
    }
  };

  if (loading) return <div className="loading">Cargando...</div>;

  return (
    <div className="page-container" data-testid="suppliers-page">
      <div className="page-header flex justify-between items-center">
        <div>
          <h1 className="page-title">Proveedores</h1>
          <p className="page-subtitle">Gestión de proveedores</p>
        </div>
        <div className="flex gap-2">
          {suppliers.length > 0 && (
            <PrintButton 
              onClick={() => printSuppliersList(suppliers)} 
              label="Imprimir Lista"
              data-testid="print-suppliers-btn"
            />
          )}
          <Dialog open={open} onOpenChange={setOpen}>
            <DialogTrigger asChild>
              <Button data-testid="add-supplier-btn">
                <Plus size={18} />
                Nuevo Proveedor
              </Button>
            </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Nuevo Proveedor</DialogTitle>
            </DialogHeader>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <Label>Nombre del Proveedor</Label>
                <Input
                  value={formData.nombre}
                  onChange={(e) => setFormData({ ...formData, nombre: e.target.value })}
                  data-testid="input-nombre"
                  required
                />
              </div>
              <div>
                <Label>Correo Electrónico</Label>
                <Input
                  type="email"
                  value={formData.correo}
                  onChange={(e) => setFormData({ ...formData, correo: e.target.value })}
                  data-testid="input-correo"
                  required
                />
              </div>
              <div>
                <Label>Teléfono</Label>
                <Input
                  value={formData.telefono}
                  onChange={(e) => setFormData({ ...formData, telefono: e.target.value })}
                  data-testid="input-telefono"
                  required
                />
              </div>
              <div>
                <Label>Dirección</Label>
                <Input
                  value={formData.direccion}
                  onChange={(e) => setFormData({ ...formData, direccion: e.target.value })}
                  data-testid="input-direccion"
                  required
                />
              </div>
              <div className="flex justify-end gap-2">
                <Button type="button" variant="outline" onClick={() => setOpen(false)}>
                  Cancelar
                </Button>
                <Button type="submit" data-testid="submit-supplier-btn">
                  Crear
                </Button>
              </div>
            </form>
          </DialogContent>
        </Dialog>
        </div>
      </div>

      {suppliers.length === 0 ? (
        <div className="empty-state">
          <h3>No hay proveedores</h3>
          <p>Comienza agregando tu primer proveedor</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {suppliers.map((supplier) => (
            <div key={supplier.id} className="card" data-testid={`supplier-card-${supplier.id}`}>
              <div className="flex justify-between items-start mb-3">
                <h3 className="text-lg font-semibold">{supplier.nombre}</h3>
                <button
                  onClick={() => handleDelete(supplier.id)}
                  data-testid={`delete-supplier-${supplier.id}`}
                  className="text-red-600 hover:text-red-800"
                >
                  <Trash2 size={18} />
                </button>
              </div>
              <div className="space-y-2 text-sm">
                <div className="flex items-center gap-2 text-gray-600">
                  <Mail size={16} />
                  <span>{supplier.correo}</span>
                </div>
                <div className="flex items-center gap-2 text-gray-600">
                  <Phone size={16} />
                  <span>{supplier.telefono}</span>
                </div>
                <div className="flex items-center gap-2 text-gray-600">
                  <MapPin size={16} />
                  <span>{supplier.direccion}</span>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default Suppliers;
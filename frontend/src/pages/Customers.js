import { useState, useEffect } from 'react';
import axios from 'axios';
import { API } from '@/App';
import { toast } from 'sonner';
import { Plus, Edit, Trash2, Mail, Phone } from 'lucide-react';
import { Button } from '@/components/ui/button';
import PrintButton from '@/components/PrintButton';
import { printCustomersList } from '@/utils/printHelpers';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';

const Customers = () => {
  const [customers, setCustomers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [open, setOpen] = useState(false);
  const [editingCustomer, setEditingCustomer] = useState(null);
  const [formData, setFormData] = useState({
    nombres: '',
    apellidos: '',
    cedula: '',
    correo: '',
    telefono: '',
    calle: '',
    sector: '',
    apt_casa: '',
  });

  useEffect(() => {
    fetchCustomers();
  }, []);

  const fetchCustomers = async () => {
    try {
      const response = await axios.get(`${API}/customers`);
      setCustomers(response.data);
    } catch (error) {
      toast.error('Error al cargar clientes');
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (editingCustomer) {
        await axios.put(`${API}/customers/${editingCustomer.id}`, formData);
        toast.success('Cliente actualizado');
      } else {
        await axios.post(`${API}/customers`, formData);
        toast.success('Cliente creado');
      }
      setOpen(false);
      resetForm();
      fetchCustomers();
    } catch (error) {
      toast.error(error.response?.data?.detail || 'Error al guardar cliente');
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('¿Está seguro de eliminar este cliente?')) return;
    try {
      await axios.delete(`${API}/customers/${id}`);
      toast.success('Cliente eliminado');
      fetchCustomers();
    } catch (error) {
      toast.error('Error al eliminar cliente');
    }
  };

  const handleEdit = (customer) => {
    setEditingCustomer(customer);
    setFormData({
      nombres: customer.nombres,
      apellidos: customer.apellidos,
      cedula: customer.cedula,
      correo: customer.correo,
      telefono: customer.telefono,
      calle: customer.calle,
      sector: customer.sector,
      apt_casa: customer.apt_casa,
    });
    setOpen(true);
  };

  const resetForm = () => {
    setFormData({
      nombres: '',
      apellidos: '',
      cedula: '',
      correo: '',
      telefono: '',
      calle: '',
      sector: '',
      apt_casa: '',
    });
    setEditingCustomer(null);
  };

  if (loading) return <div className="loading">Cargando...</div>;

  return (
    <div className="page-container" data-testid="customers-page">
      <div className="page-header flex justify-between items-center">
        <div>
          <h1 className="page-title">Clientes</h1>
          <p className="page-subtitle">Gestión de clientes</p>
        </div>
        <div className="flex gap-2">
          {customers.length > 0 && (
            <PrintButton 
              onClick={() => printCustomersList(customers)} 
              label="Imprimir Lista"
              data-testid="print-customers-btn"
            />
          )}
          <Dialog open={open} onOpenChange={(val) => { setOpen(val); if (!val) resetForm(); }}>
            <DialogTrigger asChild>
              <Button data-testid="add-customer-btn">
                <Plus size={18} />
                Nuevo Cliente
              </Button>
            </DialogTrigger>
          <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle>{editingCustomer ? 'Editar' : 'Nuevo'} Cliente</DialogTitle>
            </DialogHeader>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label>Nombres</Label>
                  <Input
                    value={formData.nombres}
                    onChange={(e) => setFormData({ ...formData, nombres: e.target.value })}
                    data-testid="input-nombres"
                    required
                  />
                </div>
                <div>
                  <Label>Apellidos</Label>
                  <Input
                    value={formData.apellidos}
                    onChange={(e) => setFormData({ ...formData, apellidos: e.target.value })}
                    data-testid="input-apellidos"
                    required
                  />
                </div>
                <div>
                  <Label>Cédula</Label>
                  <Input
                    value={formData.cedula}
                    onChange={(e) => setFormData({ ...formData, cedula: e.target.value })}
                    data-testid="input-cedula"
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
                  <Label>Calle</Label>
                  <Input
                    value={formData.calle}
                    onChange={(e) => setFormData({ ...formData, calle: e.target.value })}
                    data-testid="input-calle"
                    required
                  />
                </div>
                <div>
                  <Label>Sector</Label>
                  <Input
                    value={formData.sector}
                    onChange={(e) => setFormData({ ...formData, sector: e.target.value })}
                    data-testid="input-sector"
                    required
                  />
                </div>
                <div>
                  <Label>Apt/Casa</Label>
                  <Input
                    value={formData.apt_casa}
                    onChange={(e) => setFormData({ ...formData, apt_casa: e.target.value })}
                    data-testid="input-apt-casa"
                    required
                  />
                </div>
              </div>
              <div className="flex justify-end gap-2">
                <Button type="button" variant="outline" onClick={() => { setOpen(false); resetForm(); }}>
                  Cancelar
                </Button>
                <Button type="submit" data-testid="submit-customer-btn">
                  {editingCustomer ? 'Actualizar' : 'Crear'}
                </Button>
              </div>
            </form>
          </DialogContent>
        </Dialog>
        </div>
      </div>

      {customers.length === 0 ? (
        <div className="empty-state">
          <h3>No hay clientes</h3>
          <p>Comienza agregando tu primer cliente</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {customers.map((customer) => (
            <div key={customer.id} className="card" data-testid={`customer-card-${customer.id}`}>
              <div className="flex justify-between items-start mb-3">
                <div>
                  <h3 className="text-lg font-semibold">
                    {customer.nombres} {customer.apellidos}
                  </h3>
                  <p className="text-sm text-gray-500">Cédula: {customer.cedula}</p>
                </div>
                <div className="flex gap-2">
                  <button
                    onClick={() => handleEdit(customer)}
                    data-testid={`edit-customer-${customer.id}`}
                    className="text-blue-600 hover:text-blue-800"
                  >
                    <Edit size={18} />
                  </button>
                  <button
                    onClick={() => handleDelete(customer.id)}
                    data-testid={`delete-customer-${customer.id}`}
                    className="text-red-600 hover:text-red-800"
                  >
                    <Trash2 size={18} />
                  </button>
                </div>
              </div>
              <div className="space-y-2 text-sm">
                <div className="flex items-center gap-2 text-gray-600">
                  <Mail size={16} />
                  <span>{customer.correo}</span>
                </div>
                <div className="flex items-center gap-2 text-gray-600">
                  <Phone size={16} />
                  <span>{customer.telefono}</span>
                </div>
                <div className="text-gray-600">
                  {customer.calle}, {customer.sector}, {customer.apt_casa}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default Customers;
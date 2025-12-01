import { useState, useEffect } from 'react';
import axios from 'axios';
import { API } from '@/App';
import { Plus, Printer, Check, X, Package } from 'lucide-react';
import { Link } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { toast } from 'sonner';
import PrintButton from '@/components/PrintButton';
import { printPurchaseOrder, printPurchaseOrdersList } from '@/utils/printHelpers';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog';

const PurchaseOrders = () => {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedOrder, setSelectedOrder] = useState(null);
  const [actionType, setActionType] = useState(null);
  const [showDialog, setShowDialog] = useState(false);

  useEffect(() => {
    fetchOrders();
  }, []);

  const fetchOrders = async () => {
    try {
      const response = await axios.get(`${API}/purchase-orders`);
      setOrders(response.data);
    } catch (error) {
      toast.error('Error al cargar órdenes');
    } finally {
      setLoading(false);
    }
  };

  const handleStatusChange = async (orderId, newStatus) => {
    try {
      await axios.put(`${API}/purchase-orders/${orderId}/status`, {
        estado: newStatus
      });
      
      let message = '';
      switch(newStatus) {
        case 'Aceptada':
          message = '✅ Orden aceptada exitosamente';
          break;
        case 'Rechazada':
          message = '❌ Orden rechazada';
          break;
        case 'Recibida':
          message = '📦 Orden marcada como recibida. Stock actualizado.';
          toast.success(message, {
            duration: 5000,
            style: {
              background: '#10b981',
              color: 'white',
              fontWeight: 'bold'
            }
          });
          break;
        default:
          message = 'Estado actualizado';
      }
      
      if (newStatus !== 'Recibida') {
        toast.success(message);
      }
      
      fetchOrders();
    } catch (error) {
      toast.error(error.response?.data?.detail || 'Error al actualizar estado');
    }
    setShowDialog(false);
  };

  const openConfirmDialog = (order, action) => {
    setSelectedOrder(order);
    setActionType(action);
    setShowDialog(true);
  };

  const getStatusBadge = (estado) => {
    const styles = {
      Pendiente: 'bg-yellow-100 text-yellow-800 border-yellow-300',
      Aceptada: 'bg-blue-100 text-blue-800 border-blue-300',
      Recibida: 'bg-green-100 text-green-800 border-green-300',
      Rechazada: 'bg-red-100 text-red-800 border-red-300'
    };
    
    return (
      <span className={`px-3 py-1 rounded-full text-sm font-semibold border-2 ${styles[estado]}`}>
        {estado}
      </span>
    );
  };

  const getActionButtons = (order) => {
    switch(order.estado) {
      case 'Pendiente':
        return (
          <>
            <Button
              size="sm"
              variant="default"
              onClick={() => openConfirmDialog(order, 'Aceptada')}
              data-testid={`accept-po-${order.id}`}
              className="bg-green-600 hover:bg-green-700"
            >
              <Check size={16} />
              Aceptar
            </Button>
            <Button
              size="sm"
              variant="destructive"
              onClick={() => openConfirmDialog(order, 'Rechazada')}
              data-testid={`reject-po-${order.id}`}
            >
              <X size={16} />
              Rechazar
            </Button>
          </>
        );
      case 'Aceptada':
        return (
          <>
            <Button
              size="sm"
              variant="default"
              onClick={() => openConfirmDialog(order, 'Recibida')}
              data-testid={`receive-po-${order.id}`}
              className="bg-blue-600 hover:bg-blue-700"
            >
              <Package size={16} />
              Marcar Recibida
            </Button>
            <Button
              size="sm"
              variant="destructive"
              onClick={() => openConfirmDialog(order, 'Rechazada')}
              data-testid={`reject-po-${order.id}`}
            >
              <X size={16} />
              Rechazar
            </Button>
          </>
        );
      default:
        return null;
    }
  };

  if (loading) return <div className="loading">Cargando...</div>;

  return (
    <div className="page-container" data-testid="purchase-orders-page">
      <div className="page-header flex justify-between items-center">
        <div>
          <h1 className="page-title">Órdenes de Compra</h1>
          <p className="page-subtitle">Gestión de compras a proveedores</p>
        </div>
        <div className="flex gap-2">
          {orders.length > 0 && (
            <PrintButton 
              onClick={() => printPurchaseOrdersList(orders)} 
              label="Imprimir Lista"
              data-testid="print-po-list-btn"
            />
          )}
          <Link to="/purchase-orders/create">
            <Button data-testid="create-po-btn">
              <Plus size={18} />
              Nueva Orden
            </Button>
          </Link>
        </div>
      </div>

      {orders.length === 0 ? (
        <div className="empty-state">
          <h3>No hay órdenes de compra</h3>
          <p>Crea tu primera orden de compra</p>
        </div>
      ) : (
        <>
        <div className="table-container">
          <table>
            <thead>
              <tr>
                <th>Número</th>
                <th>Proveedor</th>
                <th>Fecha</th>
                <th>Total</th>
                <th>Estado</th>
                <th>Usuario</th>
                <th>Acciones</th>
              </tr>
            </thead>
            <tbody>
              {orders.map((order) => {
                const isHighlight = order.estado === 'Pendiente' || order.estado === 'Rechazada';
                return (
                  <tr 
                    key={order.id} 
                    data-testid={`po-row-${order.id}`}
                    className={isHighlight ? (order.estado === 'Pendiente' ? 'bg-yellow-50' : 'bg-red-50') : ''}
                  >
                    <td className="font-mono font-semibold">{order.numero_orden}</td>
                    <td>{order.proveedor_nombre}</td>
                    <td>{new Date(order.created_at).toLocaleDateString()}</td>
                    <td className="font-semibold text-lg">RD$ {order.total.toFixed(2)}</td>
                    <td>{getStatusBadge(order.estado)}</td>
                    <td>{order.usuario}</td>
                    <td>
                      <div className="flex gap-2">
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => printPurchaseOrder(order)}
                          data-testid={`print-po-${order.id}`}
                        >
                          <Printer size={16} />
                        </Button>
                        {getActionButtons(order)}
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        {/* Alert Dialog para confirmar acciones */}
        <AlertDialog open={showDialog} onOpenChange={setShowDialog}>
          <AlertDialogContent>
            <AlertDialogHeader>
              <AlertDialogTitle>
                {actionType === 'Aceptada' && '¿Aceptar Orden de Compra?'}
                {actionType === 'Rechazada' && '¿Rechazar Orden de Compra?'}
                {actionType === 'Recibida' && '¿Marcar como Recibida?'}
              </AlertDialogTitle>
              <AlertDialogDescription>
                {actionType === 'Aceptada' && (
                  <span>
                    Estás a punto de <strong>aceptar</strong> la orden {selectedOrder?.numero_orden}.
                    Podrás marcarla como recibida posteriormente.
                  </span>
                )}
                {actionType === 'Rechazada' && (
                  <span>
                    Estás a punto de <strong>rechazar</strong> la orden {selectedOrder?.numero_orden}.
                    Esta acción no se puede deshacer.
                  </span>
                )}
                {actionType === 'Recibida' && (
                  <span>
                    Estás a punto de marcar como <strong>recibida</strong> la orden {selectedOrder?.numero_orden}.
                    <strong className="block mt-2 text-green-600">
                      ✅ El stock de los productos se actualizará automáticamente.
                    </strong>
                  </span>
                )}
              </AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
              <AlertDialogCancel>Cancelar</AlertDialogCancel>
              <AlertDialogAction
                onClick={() => handleStatusChange(selectedOrder?.id, actionType)}
                className={actionType === 'Rechazada' ? 'bg-red-600 hover:bg-red-700' : ''}
              >
                Confirmar
              </AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>
        </>
      )}

      {orders.length > 0 && (
        <div className="mt-6 p-4 bg-green-50 border border-green-200 rounded-lg">
          <div className="flex justify-between items-center">
            <span className="font-semibold text-gray-700">Total Comprado:</span>
            <span className="text-2xl font-bold text-green-600">
              RD$ {orders.reduce((sum, order) => sum + order.total, 0).toFixed(2)}
            </span>
          </div>
        </div>
      )}
    </div>
  );
};

export default PurchaseOrders;
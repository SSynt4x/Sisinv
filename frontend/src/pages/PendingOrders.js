import { useState, useEffect } from 'react';
import axios from 'axios';
import { API } from '@/App';
import { Check, X, AlertCircle } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { toast } from 'sonner';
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

const PendingOrders = () => {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedOrder, setSelectedOrder] = useState(null);
  const [actionType, setActionType] = useState(null);
  const [showDialog, setShowDialog] = useState(false);

  useEffect(() => {
    fetchPendingOrders();
  }, []);

  const fetchPendingOrders = async () => {
    try {
      const response = await axios.get(`${API}/purchase-orders/pending/list`);
      setOrders(response.data);
    } catch (error) {
      toast.error('Error al cargar órdenes pendientes');
    } finally {
      setLoading(false);
    }
  };

  const handleStatusChange = async (orderId, newStatus) => {
    try {
      await axios.put(`${API}/purchase-orders/${orderId}/status`, {
        estado: newStatus
      });
      
      const message = newStatus === 'Aceptada' 
        ? '✅ Orden aceptada exitosamente' 
        : '❌ Orden rechazada';
      
      toast.success(message);
      fetchPendingOrders();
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

  if (loading) return <div className="loading">Cargando...</div>;

  return (
    <div className="page-container" data-testid="pending-orders-page">
      <div className="page-header">
        <div className="flex items-center gap-3">
          <AlertCircle size={32} className="text-yellow-600" />
          <div>
            <h1 className="page-title">Órdenes Pendientes</h1>
            <p className="page-subtitle">Revisar y aprobar órdenes de compra</p>
          </div>
        </div>
      </div>

      {orders.length === 0 ? (
        <div className="empty-state">
          <h3>No hay órdenes pendientes</h3>
          <p>Todas las órdenes han sido procesadas</p>
        </div>
      ) : (
        <>
          <div className="mb-4 p-4 bg-yellow-50 border-l-4 border-yellow-500 rounded">
            <p className="text-yellow-800 font-medium">
              📋 Tienes {orders.length} órden{orders.length !== 1 ? 'es' : ''} pendiente{orders.length !== 1 ? 's' : ''} por revisar
            </p>
          </div>

          <div className="grid grid-cols-1 gap-4">
            {orders.map((order) => (
              <div 
                key={order.id} 
                className="card border-l-4 border-yellow-500 bg-yellow-50"
                data-testid={`pending-order-${order.id}`}
              >
                <div className="flex justify-between items-start mb-4">
                  <div>
                    <h3 className="text-xl font-bold text-gray-900">{order.numero_orden}</h3>
                    <p className="text-gray-600">{order.proveedor_nombre}</p>
                    <p className="text-sm text-gray-500">
                      Creada: {new Date(order.created_at).toLocaleDateString()} | Usuario: {order.usuario}
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="text-2xl font-bold text-gray-900">RD$ {order.total.toFixed(2)}</p>
                    <p className="text-sm text-gray-600">Total con ITBIS</p>
                  </div>
                </div>

                <div className="mb-4">
                  <h4 className="font-semibold mb-2">Productos:</h4>
                  <div className="bg-white rounded p-3">
                    {order.items.map((item, idx) => (
                      <div key={idx} className="flex justify-between py-2 border-b last:border-0">
                        <div>
                          <p className="font-medium">{item.producto_nombre}</p>
                          <p className="text-sm text-gray-600">SKU: {item.sku}</p>
                        </div>
                        <div className="text-right">
                          <p className="font-semibold">
                            {item.cantidad} x RD$ {item.precio.toFixed(2)}
                          </p>
                          <p className="text-sm text-gray-600">
                            Subtotal: RD$ {item.subtotal.toFixed(2)}
                          </p>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="flex justify-end gap-3">
                  <Button
                    variant="destructive"
                    onClick={() => openConfirmDialog(order, 'Rechazada')}
                    data-testid={`reject-pending-${order.id}`}
                  >
                    <X size={18} />
                    Rechazar
                  </Button>
                  <Button
                    variant="default"
                    onClick={() => openConfirmDialog(order, 'Aceptada')}
                    data-testid={`accept-pending-${order.id}`}
                    className="bg-green-600 hover:bg-green-700"
                  >
                    <Check size={18} />
                    Aceptar Orden
                  </Button>
                </div>
              </div>
            ))}
          </div>
        </>
      )}

      {/* Alert Dialog */}
      <AlertDialog open={showDialog} onOpenChange={setShowDialog}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>
              {actionType === 'Aceptada' && '¿Aceptar Orden de Compra?'}
              {actionType === 'Rechazada' && '¿Rechazar Orden de Compra?'}
            </AlertDialogTitle>
            <AlertDialogDescription>
              {actionType === 'Aceptada' && (
                <span>
                  Estás a punto de <strong>aceptar</strong> la orden {selectedOrder?.numero_orden}.
                  Una vez aceptada, podrás marcarla como recibida para actualizar el inventario.
                </span>
              )}
              {actionType === 'Rechazada' && (
                <span>
                  Estás a punto de <strong>rechazar</strong> la orden {selectedOrder?.numero_orden}.
                  Esta acción no se puede deshacer.
                </span>
              )}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancelar</AlertDialogCancel>
            <AlertDialogAction
              onClick={() => handleStatusChange(selectedOrder?.id, actionType)}
              className={actionType === 'Rechazada' ? 'bg-red-600 hover:bg-red-700' : 'bg-green-600 hover:bg-green-700'}
            >
              Confirmar
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
};

export default PendingOrders;

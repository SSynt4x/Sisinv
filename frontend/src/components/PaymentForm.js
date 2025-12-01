import { useState } from 'react';
import { Label } from '@/components/ui/label';
import { Input } from '@/components/ui/input';
import { CreditCard, Banknote, Building2 } from 'lucide-react';
import {
  validateCardNumber,
  detectCardType,
  formatCardNumber,
  validateExpiryDate,
  validateCVC,
  formatExpiryDate,
  getLastFourDigits
} from '@/utils/cardValidation';

const PaymentForm = ({ onPaymentChange, onValidationChange }) => {
  const [metodo, setMetodo] = useState('Efectivo');
  const [cardNumber, setCardNumber] = useState('');
  const [cardType, setCardType] = useState('');
  const [expiryDate, setExpiryDate] = useState('');
  const [cvc, setCvc] = useState('');
  const [cardholderName, setCardholderName] = useState('');
  const [banco, setBanco] = useState('');
  const [numeroReferencia, setNumeroReferencia] = useState('');
  
  const [errors, setErrors] = useState({});

  const validatePayment = () => {
    const newErrors = {};
    let isValid = true;

    if (metodo === 'Tarjeta') {
      if (!cardNumber || !validateCardNumber(cardNumber)) {
        newErrors.cardNumber = 'Número de tarjeta inválido';
        isValid = false;
      }
      
      const type = detectCardType(cardNumber);
      if (type === 'Desconocida') {
        newErrors.cardNumber = 'Solo se aceptan Visa y Mastercard';
        isValid = false;
      }

      if (!expiryDate) {
        newErrors.expiryDate = 'Fecha de expiración requerida';
        isValid = false;
      } else {
        const [month, year] = expiryDate.split('/');
        if (!validateExpiryDate(month, year)) {
          newErrors.expiryDate = 'Fecha de expiración inválida o vencida';
          isValid = false;
        }
      }

      if (!cvc || !validateCVC(cvc, cardType)) {
        newErrors.cvc = 'CVC inválido';
        isValid = false;
      }

      if (!cardholderName.trim()) {
        newErrors.cardholderName = 'Nombre del titular requerido';
        isValid = false;
      }
    }

    if (metodo === 'Transferencia') {
      if (!banco.trim()) {
        newErrors.banco = 'Banco requerido';
        isValid = false;
      }
      if (!numeroReferencia.trim()) {
        newErrors.numeroReferencia = 'Número de referencia requerido';
        isValid = false;
      }
    }

    setErrors(newErrors);
    onValidationChange(isValid);
    return isValid;
  };

  const handleMetodoChange = (newMetodo) => {
    setMetodo(newMetodo);
    setErrors({});
    
    let paymentData = { metodo: newMetodo };
    
    if (newMetodo === 'Efectivo') {
      onValidationChange(true);
    } else {
      onValidationChange(false);
    }
    
    onPaymentChange(paymentData);
  };

  const handleCardNumberChange = (value) => {
    const formatted = formatCardNumber(value);
    setCardNumber(formatted);
    
    const type = detectCardType(formatted);
    setCardType(type);
    
    updatePaymentData({
      metodo: 'Tarjeta',
      tipo_tarjeta: type,
      ultimos_4_digitos: getLastFourDigits(formatted),
      nombre_titular: cardholderName
    });
    
    validatePayment();
  };

  const handleExpiryChange = (value) => {
    const formatted = formatExpiryDate(value);
    setExpiryDate(formatted);
    validatePayment();
  };

  const handleCvcChange = (value) => {
    const cleaned = value.replace(/\D/g, '').slice(0, 4);
    setCvc(cleaned);
    validatePayment();
  };

  const handleCardholderNameChange = (value) => {
    setCardholderName(value);
    updatePaymentData({
      metodo: 'Tarjeta',
      tipo_tarjeta: cardType,
      ultimos_4_digitos: getLastFourDigits(cardNumber),
      nombre_titular: value
    });
    validatePayment();
  };

  const updatePaymentData = (data) => {
    onPaymentChange(data);
    setTimeout(validatePayment, 100);
  };

  const handleBancoChange = (value) => {
    setBanco(value);
    updatePaymentData({
      metodo: 'Transferencia',
      banco: value,
      numero_referencia: numeroReferencia
    });
  };

  const handleReferenciaChange = (value) => {
    setNumeroReferencia(value);
    updatePaymentData({
      metodo: 'Transferencia',
      banco: banco,
      numero_referencia: value
    });
  };

  return (
    <div className="space-y-4">
      <Label className="text-base font-semibold">Método de Pago</Label>
      
      {/* Selector de método de pago */}
      <div className="grid grid-cols-3 gap-3">
        <button
          type="button"
          onClick={() => handleMetodoChange('Efectivo')}
          className={`p-4 border-2 rounded-lg flex flex-col items-center gap-2 transition-all ${
            metodo === 'Efectivo'
              ? 'border-blue-600 bg-blue-50'
              : 'border-gray-300 hover:border-gray-400'
          }`}
          data-testid="payment-cash"
        >
          <Banknote size={32} className={metodo === 'Efectivo' ? 'text-blue-600' : 'text-gray-600'} />
          <span className="font-medium">Efectivo</span>
        </button>

        <button
          type="button"
          onClick={() => handleMetodoChange('Tarjeta')}
          className={`p-4 border-2 rounded-lg flex flex-col items-center gap-2 transition-all ${
            metodo === 'Tarjeta'
              ? 'border-blue-600 bg-blue-50'
              : 'border-gray-300 hover:border-gray-400'
          }`}
          data-testid="payment-card"
        >
          <CreditCard size={32} className={metodo === 'Tarjeta' ? 'text-blue-600' : 'text-gray-600'} />
          <span className="font-medium">Tarjeta</span>
        </button>

        <button
          type="button"
          onClick={() => handleMetodoChange('Transferencia')}
          className={`p-4 border-2 rounded-lg flex flex-col items-center gap-2 transition-all ${
            metodo === 'Transferencia'
              ? 'border-blue-600 bg-blue-50'
              : 'border-gray-300 hover:border-gray-400'
          }`}
          data-testid="payment-transfer"
        >
          <Building2 size={32} className={metodo === 'Transferencia' ? 'text-blue-600' : 'text-gray-600'} />
          <span className="font-medium">Transferencia</span>
        </button>
      </div>

      {/* Formulario de Tarjeta */}
      {metodo === 'Tarjeta' && (
        <div className="space-y-4 p-4 border rounded-lg bg-gray-50">
          <div>
            <Label>Número de Tarjeta</Label>
            <div className="relative">
              <Input
                value={cardNumber}
                onChange={(e) => handleCardNumberChange(e.target.value)}
                placeholder="1234 5678 9012 3456"
                maxLength={19}
                data-testid="card-number"
                className={errors.cardNumber ? 'border-red-500' : ''}
              />
              {cardType && cardType !== 'Desconocida' && (
                <span className="absolute right-3 top-1/2 -translate-y-1/2 text-sm font-semibold text-blue-600">
                  {cardType}
                </span>
              )}
            </div>
            {errors.cardNumber && <p className="text-red-500 text-sm mt-1">{errors.cardNumber}</p>}
          </div>

          <div>
            <Label>Nombre del Titular</Label>
            <Input
              value={cardholderName}
              onChange={(e) => handleCardholderNameChange(e.target.value)}
              placeholder="NOMBRE APELLIDO"
              data-testid="cardholder-name"
              className={`uppercase ${errors.cardholderName ? 'border-red-500' : ''}`}
            />
            {errors.cardholderName && <p className="text-red-500 text-sm mt-1">{errors.cardholderName}</p>}
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <Label>Fecha de Expiración</Label>
              <Input
                value={expiryDate}
                onChange={(e) => handleExpiryChange(e.target.value)}
                placeholder="MM/AA"
                maxLength={5}
                data-testid="expiry-date"
                className={errors.expiryDate ? 'border-red-500' : ''}
              />
              {errors.expiryDate && <p className="text-red-500 text-sm mt-1">{errors.expiryDate}</p>}
            </div>

            <div>
              <Label>CVC</Label>
              <Input
                type="password"
                value={cvc}
                onChange={(e) => handleCvcChange(e.target.value)}
                placeholder="123"
                maxLength={4}
                data-testid="cvc"
                className={errors.cvc ? 'border-red-500' : ''}
              />
              {errors.cvc && <p className="text-red-500 text-sm mt-1">{errors.cvc}</p>}
            </div>
          </div>
        </div>
      )}

      {/* Formulario de Transferencia */}
      {metodo === 'Transferencia' && (
        <div className="space-y-4 p-4 border rounded-lg bg-gray-50">
          <div>
            <Label>Banco</Label>
            <select
              value={banco}
              onChange={(e) => handleBancoChange(e.target.value)}
              data-testid="bank-select"
              className={`flex h-10 w-full rounded-md border border-input bg-white px-3 py-2 text-sm ${
                errors.banco ? 'border-red-500' : ''
              }`}
            >
              <option value="">Seleccionar banco</option>
              <option value="Banco Popular">Banco Popular</option>
              <option value="Banco BHD León">Banco BHD León</option>
              <option value="Banco Reservas">Banco Reservas</option>
              <option value="Banco Santa Cruz">Banco Santa Cruz</option>
              <option value="Banesco">Banesco</option>
              <option value="Banco Promerica">Banco Promerica</option>
            </select>
            {errors.banco && <p className="text-red-500 text-sm mt-1">{errors.banco}</p>}
          </div>

          <div>
            <Label>Número de Referencia</Label>
            <Input
              value={numeroReferencia}
              onChange={(e) => handleReferenciaChange(e.target.value)}
              placeholder="REF-123456789"
              data-testid="reference-number"
              className={errors.numeroReferencia ? 'border-red-500' : ''}
            />
            {errors.numeroReferencia && (
              <p className="text-red-500 text-sm mt-1">{errors.numeroReferencia}</p>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default PaymentForm;

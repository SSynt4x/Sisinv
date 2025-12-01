import { Printer } from 'lucide-react';
import { Button } from '@/components/ui/button';

const PrintButton = ({ onClick, label = 'Imprimir', variant = 'outline', ...props }) => {
  return (
    <Button onClick={onClick} variant={variant} {...props}>
      <Printer size={18} />
      {label}
    </Button>
  );
};

export default PrintButton;
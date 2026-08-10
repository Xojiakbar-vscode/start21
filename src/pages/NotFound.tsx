import React from 'react';
import { Home } from 'lucide-react';
import { Card } from '../components/ui/Card';
import { Button } from '../components/ui/Button';

interface NotFoundProps {
  onGoHome: () => void;
}

export const NotFound: React.FC<NotFoundProps> = ({ onGoHome }) => {
  return (
    <div className="max-w-md mx-auto py-12 text-center">
      <Card className="space-y-6 p-8">
        <span className="text-6xl font-black text-indigo-400">404</span>
        <div className="space-y-1">
          <h2 className="text-xl font-bold text-white">Sahifa topilmadi</h2>
          <p className="text-xs text-slate-400">Siz so'ragan manzil mavjud emas yoki o'chirilgan.</p>
        </div>
        <Button variant="primary" fullWidth onClick={onGoHome} leftIcon={<Home className="w-4 h-4" />}>
          Bosh sahifaga qaytish
        </Button>
      </Card>
    </div>
  );
};

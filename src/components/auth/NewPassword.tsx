import React, { useState, useEffect } from 'react';
import { Eye, EyeOff, Lock, Loader2, CheckCircle } from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';
import { Button } from '../ui/Button';
import { Input } from '../ui/Input';
import { Card, CardContent, CardHeader } from '../ui/Card';

interface NewPasswordProps {
  onSuccess: () => void;
}

export const NewPassword: React.FC<NewPasswordProps> = ({ onSuccess }) => {
  const { updatePassword, session } = useAuth();
  const [formData, setFormData] = useState({
    password: '',
    confirmPassword: '',
  });
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);

  // Check if we have a valid recovery session
  useEffect(() => {
    console.log('NewPassword component mounted');
    console.log('Current session:', session);
    
    if (!session) {
      console.log('No session found, this might be a problem');
      setError('Sesión de recuperación no válida. Por favor, solicita un nuevo enlace de recuperación.');
    }
  }, [session]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    // Validaciones
    if (formData.password.length < 6) {
      setError('La contraseña debe tener al menos 6 caracteres');
      setLoading(false);
      return;
    }

    if (formData.password !== formData.confirmPassword) {
      setError('Las contraseñas no coinciden');
      setLoading(false);
      return;
    }

    try {
      const { error } = await updatePassword(formData.password);
      
      if (error) {
        console.error('Update password error:', error);
        setError('Error al actualizar la contraseña. El enlace puede haber expirado.');
      } else {
        setSuccess(true);
        // Redirigir después de 2 segundos
        setTimeout(() => {
          onSuccess();
        }, 2000);
      }
    } catch (err) {
      console.error('Unexpected error:', err);
      setError('Error de conexión. Inténtalo de nuevo.');
    } finally {
      setLoading(false);
    }
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  if (success) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-primary-50 via-white to-secondary-50 flex items-center justify-center p-4">
        <div className="w-full max-w-md">
          <Card className="shadow-xl border-0">
            <CardContent className="p-6 text-center">
              <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <CheckCircle size={32} className="text-green-600" />
              </div>
              
              <h2 className="text-2xl font-bold text-dark-800 mb-2">
                ¡Contraseña Actualizada!
              </h2>
              
              <p className="text-gray-600 mb-6">
                Tu contraseña ha sido actualizada exitosamente. 
                Ahora puedes iniciar sesión con tu nueva contraseña.
              </p>

              <div className="w-full bg-gray-200 rounded-full h-2">
                <div className="bg-green-600 h-2 rounded-full animate-pulse" style={{ width: '100%' }}></div>
              </div>
              
              <p className="text-sm text-gray-500 mt-2">
                Redirigiendo al inicio de sesión...
              </p>
            </CardContent>
          </Card>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-primary-50 via-white to-secondary-50 flex items-center justify-center p-4">
      <div className="w-full max-w-md">
        {/* Logo */}
        <div className="text-center mb-8">
          <div className="w-16 h-16 bg-gradient-to-br from-primary-500 to-secondary-500 rounded-2xl flex items-center justify-center mx-auto mb-4">
            <span className="text-white font-bold text-2xl">CF</span>
          </div>
          <h1 className="text-3xl font-bold text-dark-800 mb-2">Nueva Contraseña</h1>
          <p className="text-gray-600">
            Crea una nueva contraseña segura para tu cuenta
          </p>
        </div>

        <Card className="shadow-xl border-0">
          <CardHeader>
            <h2 className="text-2xl font-bold text-center text-dark-800">
              Establecer Nueva Contraseña
            </h2>
          </CardHeader>
          
          <CardContent className="p-6">
            <form onSubmit={handleSubmit} className="space-y-4">
              {/* New Password field */}
              <div className="relative">
                <Lock size={20} className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
                <Input
                  type={showPassword ? 'text' : 'password'}
                  name="password"
                  placeholder="Nueva contraseña"
                  value={formData.password}
                  onChange={handleInputChange}
                  className="pl-10 pr-10"
                  required
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-gray-600"
                >
                  {showPassword ? <EyeOff size={20} /> : <Eye size={20} />}
                </button>
              </div>

              {/* Confirm Password field */}
              <div className="relative">
                <Lock size={20} className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
                <Input
                  type={showConfirmPassword ? 'text' : 'password'}
                  name="confirmPassword"
                  placeholder="Confirmar nueva contraseña"
                  value={formData.confirmPassword}
                  onChange={handleInputChange}
                  className="pl-10 pr-10"
                  required
                />
                <button
                  type="button"
                  onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                  className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-gray-600"
                >
                  {showConfirmPassword ? <EyeOff size={20} /> : <Eye size={20} />}
                </button>
              </div>

              {/* Password requirements */}
              <div className="bg-gray-50 p-3 rounded-lg">
                <p className="text-sm font-medium text-gray-700 mb-2">Requisitos de la contraseña:</p>
                <ul className="text-xs text-gray-600 space-y-1">
                  <li className={`flex items-center ${formData.password.length >= 6 ? 'text-green-600' : 'text-gray-400'}`}>
                    <span className="mr-2">{formData.password.length >= 6 ? '✓' : '○'}</span>
                    Al menos 6 caracteres
                  </li>
                  <li className={`flex items-center ${formData.password === formData.confirmPassword && formData.password ? 'text-green-600' : 'text-gray-400'}`}>
                    <span className="mr-2">{formData.password === formData.confirmPassword && formData.password ? '✓' : '○'}</span>
                    Las contraseñas coinciden
                  </li>
                </ul>
              </div>

              {/* Error message */}
              {error && (
                <div className="bg-red-50 border border-red-200 rounded-lg p-3">
                  <p className="text-red-600 text-sm">{error}</p>
                </div>
              )}

              {/* Submit button */}
              <Button
                type="submit"
                variant="primary"
                size="lg"
                className="w-full"
                disabled={loading || formData.password.length < 6 || formData.password !== formData.confirmPassword}
              >
                {loading ? (
                  <>
                    <Loader2 size={20} className="animate-spin mr-2" />
                    Actualizando...
                  </>
                ) : (
                  'Actualizar Contraseña'
                )}
              </Button>
            </form>

            {/* Security tip */}
            <div className="mt-6 p-4 bg-blue-50 rounded-lg">
              <h3 className="text-sm font-medium text-blue-900 mb-2">🔒 Consejos de Seguridad</h3>
              <ul className="text-xs text-blue-800 space-y-1">
                <li>• Usa una contraseña única que no hayas usado antes</li>
                <li>• Incluye números, letras y símbolos</li>
                <li>• No compartas tu contraseña con nadie</li>
                <li>• Considera usar un administrador de contraseñas</li>
              </ul>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

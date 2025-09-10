import React, { useState } from 'react';
import { ArrowLeft, Mail, Loader2, CheckCircle } from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';
import { Button } from '../ui/Button';
import { Input } from '../ui/Input';
import { Card, CardContent, CardHeader } from '../ui/Card';

interface PasswordResetProps {
  onBack: () => void;
}

export const PasswordReset: React.FC<PasswordResetProps> = ({ onBack }) => {
  const { resetPassword } = useAuth();
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    try {
      console.log('Requesting password reset for:', email);
      const { error } = await resetPassword(email);
      
      if (error) {
        console.error('Reset password error:', error);
        setError('Error al enviar el correo de recuperación. Verifica que el correo sea válido.');
      } else {
        console.log('Password reset email sent successfully');
        setSuccess(true);
      }
    } catch (err) {
      console.error('Unexpected error:', err);
      setError('Error de conexión. Inténtalo de nuevo.');
    } finally {
      setLoading(false);
    }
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
                ¡Correo Enviado!
              </h2>
              
              <p className="text-gray-600 mb-6">
                Hemos enviado un enlace de recuperación a <strong>{email}</strong>. 
                Revisa tu bandeja de entrada y sigue las instrucciones para restablecer tu contraseña.
              </p>

              <div className="mb-4 p-3 bg-blue-50 rounded-lg text-left">
                <p className="text-sm text-blue-800">
                  <strong>📋 Importante:</strong> El enlace te llevará de vuelta a esta aplicación 
                  (localhost:5178) para establecer tu nueva contraseña.
                </p>
              </div>

              <div className="space-y-3">
                <Button
                  onClick={onBack}
                  variant="primary"
                  size="lg"
                  className="w-full"
                >
                  Volver al Inicio de Sesión
                </Button>
                
                <Button
                  onClick={() => {
                    setSuccess(false);
                    setEmail('');
                  }}
                  variant="outline"
                  size="lg"
                  className="w-full"
                >
                  Enviar a Otro Correo
                </Button>
              </div>

              <div className="mt-6 p-4 bg-blue-50 rounded-lg text-left">
                <h3 className="font-medium text-blue-900 mb-2">📧 ¿No ves el correo?</h3>
                <ul className="text-sm text-blue-800 space-y-1">
                  <li>• Revisa tu carpeta de spam o correo no deseado</li>
                  <li>• El correo puede tardar unos minutos en llegar</li>
                  <li>• Verifica que escribiste bien tu dirección de correo</li>
                </ul>
              </div>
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
          <h1 className="text-3xl font-bold text-dark-800 mb-2">Recuperar Contraseña</h1>
          <p className="text-gray-600">
            Ingresa tu correo y te enviaremos un enlace para restablecer tu contraseña
          </p>
        </div>

        <Card className="shadow-xl border-0">
          <CardHeader>
            <button
              onClick={onBack}
              className="flex items-center text-gray-600 hover:text-gray-800 mb-4"
            >
              <ArrowLeft size={20} className="mr-2" />
              Volver al inicio de sesión
            </button>
            <h2 className="text-2xl font-bold text-center text-dark-800">
              Restablecer Contraseña
            </h2>
          </CardHeader>
          
          <CardContent className="p-6">
            <form onSubmit={handleSubmit} className="space-y-4">
              {/* Email field */}
              <div className="relative">
                <Mail size={20} className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
                <Input
                  type="email"
                  placeholder="tu@correo.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="pl-10"
                  required
                />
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
                disabled={loading || !email.trim()}
              >
                {loading ? (
                  <>
                    <Loader2 size={20} className="animate-spin mr-2" />
                    Enviando...
                  </>
                ) : (
                  'Enviar Enlace de Recuperación'
                )}
              </Button>
            </form>

            {/* Demo accounts info */}
            <div className="mt-6 p-4 bg-gray-50 rounded-lg">
              <h3 className="text-sm font-medium text-gray-900 mb-2">🚀 Cuentas Demo</h3>
              <p className="text-xs text-gray-600 mb-3">
                Si estás usando una cuenta demo, puedes usar estos correos:
              </p>
              <div className="space-y-2 text-xs">
                <button
                  type="button"
                  onClick={() => setEmail('demo@crossfitpro.com')}
                  className="w-full text-left p-2 bg-white rounded border hover:bg-gray-50"
                >
                  📧 demo@crossfitpro.com
                </button>
                <button
                  type="button"
                  onClick={() => setEmail('admin@crossfitpro.com')}
                  className="w-full text-left p-2 bg-white rounded border hover:bg-gray-50"
                >
                  📧 admin@crossfitpro.com
                </button>
              </div>
            </div>

            {/* Additional info */}
            <div className="mt-6 text-center">
              <p className="text-xs text-gray-500">
                El enlace de recuperación será válido por 1 hora
              </p>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

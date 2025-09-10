import React, { useState } from 'react';
import { Eye, EyeOff, Mail, Lock, User, Loader2 } from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';
import { Button } from '../ui/Button';
import { Input } from '../ui/Input';
import { Card, CardContent, CardHeader } from '../ui/Card';

interface AuthFormProps {
  mode: 'signin' | 'signup';
  onToggleMode: () => void;
  onForgotPassword: () => void;
  onDebugNewPassword?: () => void;
}

export const AuthForm: React.FC<AuthFormProps> = ({ mode, onToggleMode, onForgotPassword, onDebugNewPassword }) => {
  const { signIn, signUp } = useAuth();
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
  });
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    try {
      let result;
      if (mode === 'signup') {
        console.log('Attempting to sign up with:', { email: formData.email, name: formData.name });
        result = await signUp(formData.email, formData.password, formData.name);
      } else {
        console.log('Attempting to sign in with:', { email: formData.email });
        result = await signIn(formData.email, formData.password);
      }

      if (result.error) {
        console.error('Auth error:', result.error);
        setError(result.error.message || 'Error de autenticación');
      } else {
        console.log('Auth successful');
      }
    } catch (err) {
      console.error('Unexpected error:', err);
      setError('Error de conexión. Verifica tu configuración de Supabase.');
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

  return (
    <div className="min-h-screen bg-gradient-to-br from-primary-50 via-white to-secondary-50 flex items-center justify-center p-4">
      <div className="w-full max-w-md">
        {/* Logo */}
        <div className="text-center mb-8">
          <div className="w-16 h-16 bg-gradient-to-br from-primary-500 to-secondary-500 rounded-2xl flex items-center justify-center mx-auto mb-4">
            <span className="text-white font-bold text-2xl">CF</span>
          </div>
          <h1 className="text-3xl font-bold text-dark-800 mb-2">CrossFit Pro</h1>
          <p className="text-gray-600">
            {mode === 'signin' 
              ? 'Bienvenido de vuelta' 
              : 'Comienza tu journey fitness'
            }
          </p>
        </div>

        <Card className="shadow-xl border-0">
          <CardHeader>
            <h2 className="text-2xl font-bold text-center text-dark-800">
              {mode === 'signin' ? 'Iniciar Sesión' : 'Crear Cuenta'}
            </h2>
          </CardHeader>
          <CardContent className="p-6">
            <form onSubmit={handleSubmit} className="space-y-4">
              {/* Name field for signup */}
              {mode === 'signup' && (
                <div className="relative">
                  <User size={20} className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
                  <Input
                    type="text"
                    name="name"
                    placeholder="Nombre completo"
                    value={formData.name}
                    onChange={handleInputChange}
                    className="pl-10"
                    required
                  />
                </div>
              )}

              {/* Email field */}
              <div className="relative">
                <Mail size={20} className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
                <Input
                  type="email"
                  name="email"
                  placeholder="Correo electrónico"
                  value={formData.email}
                  onChange={handleInputChange}
                  className="pl-10"
                  required
                />
              </div>

              {/* Password field */}
              <div className="relative">
                <Lock size={20} className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
                <Input
                  type={showPassword ? 'text' : 'password'}
                  name="password"
                  placeholder="Contraseña"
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
                disabled={loading}
              >
                {loading ? (
                  <>
                    <Loader2 size={20} className="animate-spin" />
                    {mode === 'signin' ? 'Iniciando sesión...' : 'Creando cuenta...'}
                  </>
                ) : (
                  mode === 'signin' ? 'Iniciar Sesión' : 'Crear Cuenta'
                )}
              </Button>

              {/* Forgot password link - only show in signin mode */}
              {mode === 'signin' && (
                <div className="text-center space-y-2">
                  <button
                    type="button"
                    onClick={onForgotPassword}
                    className="text-sm text-primary-600 hover:text-primary-700 hover:underline"
                  >
                    ¿Olvidaste tu contraseña?
                  </button>
                  
                  {/* Debug button - remove in production */}
                  {onDebugNewPassword && (
                    <div>
                      <button
                        type="button"
                        onClick={onDebugNewPassword}
                        className="text-xs text-gray-500 hover:text-gray-700 hover:underline"
                      >
                        🔧 Debug: Probar nueva contraseña
                      </button>
                    </div>
                  )}
                </div>
              )}
            </form>

            {/* Toggle mode */}
            <div className="mt-6 text-center">
              <p className="text-gray-600">
                {mode === 'signin' 
                  ? '¿No tienes cuenta?' 
                  : '¿Ya tienes cuenta?'
                }
                <button
                  onClick={onToggleMode}
                  className="ml-2 text-primary-600 hover:text-primary-700 font-medium"
                >
                  {mode === 'signin' ? 'Regístrate' : 'Inicia sesión'}
                </button>
              </p>
            </div>

            {/* Additional info for signup */}
            {mode === 'signup' && (
              <div className="mt-4 text-center">
                <p className="text-xs text-gray-500">
                  Al crear una cuenta, aceptas nuestros términos de servicio y política de privacidad
                </p>
              </div>
            )}

            {/* Demo Users */}
            <div className="mt-6 p-4 bg-gray-50 rounded-lg">
              <h3 className="text-sm font-medium text-gray-900 mb-3">🚀 Usuarios Demo</h3>
              {mode === 'signin' && (
                <div className="mb-3 p-3 bg-amber-50 border border-amber-200 rounded text-xs text-amber-800">
                  ⚠️ <strong>¿Error de credenciales?</strong> Los usuarios demo deben crearse primero.<br/>
                  1️⃣ Haz clic en "Usar\" → 2️⃣ Cambia a "Crear Cuenta\" → 3️⃣ Regístrate → 4️⃣ Luego inicia sesión
                </div>
              )}
              {mode === 'signup' && (
                <div className="mb-3 p-3 bg-green-50 border border-green-200 rounded text-xs text-green-800">
                  ✅ <strong>Perfecto!</strong> Usa estos datos para crear tu cuenta demo y luego podrás iniciar sesión.
                </div>
              )}
              <div className="space-y-2 text-xs">
                <div className="flex justify-between items-center p-2 bg-white rounded border">
                  <div>
                    <div className="font-medium">Usuario Demo</div>
                    <div className="text-gray-600">demo@crossfitpro.com</div>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      setFormData({
                        name: 'Usuario Demo',
                        email: 'demo@crossfitpro.com',
                       password: 'demo123456'
                      });
                    }}
                    className="text-primary-600 hover:text-primary-700 font-medium"
                  >
                    Usar
                  </button>
                </div>
                
                <div className="flex justify-between items-center p-2 bg-white rounded border">
                  <div>
                    <div className="font-medium">Administrador</div>
                    <div className="text-gray-600">admin@crossfitpro.com</div>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      setFormData({
                        name: 'Administrador',
                        email: 'admin@crossfitpro.com',
                       password: 'admin123456'
                      });
                    }}
                    className="text-secondary-600 hover:text-secondary-700 font-medium"
                  >
                    Usar
                  </button>
                </div>
              </div>
              
              {error && error.includes('Invalid login credentials') && (
                <div className="mt-3 p-2 bg-red-50 border border-red-200 rounded text-xs text-red-700">
                  🚫 <strong>Usuario no existe.</strong> Primero créalo con "Crear Cuenta", luego inicia sesión.
                </div>
              )}
            </div>
          </CardContent>
        </Card>

        {/* Features preview for signup */}
        {mode === 'signup' && (
          <div className="mt-8 text-center">
            <p className="text-gray-600 mb-4">¿Qué obtienes con CrossFit Pro?</p>
            <div className="grid grid-cols-3 gap-4 text-sm">
              <div className="text-center">
                <div className="w-8 h-8 bg-primary-100 rounded-full flex items-center justify-center mx-auto mb-2">
                  <span className="text-primary-600">📊</span>
                </div>
                <p className="text-gray-600">Métricas detalladas</p>
              </div>
              <div className="text-center">
                <div className="w-8 h-8 bg-secondary-100 rounded-full flex items-center justify-center mx-auto mb-2">
                  <span className="text-secondary-600">⏱️</span>
                </div>
                <p className="text-gray-600">Timers avanzados</p>
              </div>
              <div className="text-center">
                <div className="w-8 h-8 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-2">
                  <span className="text-green-600">🎯</span>
                </div>
                <p className="text-gray-600">Planes personalizados</p>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
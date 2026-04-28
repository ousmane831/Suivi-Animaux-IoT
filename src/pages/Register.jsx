import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import LoadingSpinner from '../components/LoadingSpinner';
import ErrorMessage from '../components/ErrorMessage';
import { validateEmail, validatePhone, validatePassword } from '../utils/validation';
import logo from "../assets/logo_suivu_animal.png";
const Register = () => {
  const [formData, setFormData] = useState({
   username: '',
    email: '',
    password: '',
    confirmPassword: '',
    phone: '',
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const { register } = useAuth();
  const navigate = useNavigate();

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  const handleSubmit = async (e) => {
    console.log('handleSubmit called!');
    e.preventDefault();
    console.log('Form submission prevented');
    setError('');

    console.log('Form data:', formData);

    if (!validateEmail(formData.email)) {
      console.log('Email validation failed:', formData.email);
      setError('Adresse email invalide');
      return;
    }

    if (!validatePassword(formData.password)) {
      console.log('Password validation failed:', formData.password);
      setError('Le mot de passe doit contenir au moins 8 caractères avec une majuscule, une minuscule et un chiffre (ex: OusmaneLunix1)');
      return;
    }

    if (formData.password !== formData.confirmPassword) {
      console.log('Password mismatch:', formData.password, 'vs', formData.confirmPassword);
      setError('Les mots de passe ne correspondent pas');
      return;
    }

    if (formData.phone && !validatePhone(formData.phone)) {
      console.log('Phone validation failed:', formData.phone);
      setError('Numéro de téléphone invalide');
      return;
    }

    console.log('All validations passed!');
    setLoading(true);

    const { confirmPassword, ...userData } = formData;
    
    // Ensure password2 field is sent for backend validation
    userData.password2 = confirmPassword;
    
    console.log('Sending registration data:', userData);
    const result = await register(userData);
    console.log('Registration result:', result);

    if (result.success) {
      console.log('Registration successful, navigating to dashboard...');
      navigate('/dashboard');
    } else {
      console.log('Registration failed:', result.error);
      setError(result.error || 'Erreur d\'inscription');
    }

    setLoading(false);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-primary-50 to-brown-50 flex items-center justify-center px-4 py-12">
      <div className="w-full max-w-md">
         <div className="flex justify-center mb-4">
                    <img
                      src={logo}
                      alt="Logo Suivi Animaux"
                      className="w-36 h-36 object-contain"
                    />
                  </div>

        <div className="card">
          {error && (
            <ErrorMessage message={error} className="mb-4" />
          )}

          <form onSubmit={handleSubmit} className="space-y-5" onClick={() => console.log('Form clicked!')}>
            <div>
              <label htmlFor="username" className="label">
                👤 Nom complet
              </label>
              <input
                id="username"
                name="username"
                type="text"
                value={formData.username}
                onChange={handleChange}
                className="input"
                placeholder="Votre nom"
                required
                disabled={loading}
              />
            </div>

            <div>
              <label htmlFor="email" className="label">
                📧 Email
              </label>
              <input
                id="email"
                name="email"
                type="email"
                value={formData.email}
                onChange={handleChange}
                className="input"
                placeholder="votre@email.com"
                required
                disabled={loading}
              />
            </div>

            <div>
              <label htmlFor="phone" className="label">
                📱 Téléphone
              </label>
              <input
                id="phone"
                name="phone"
                type="tel"
                value={formData.phone}
                onChange={handleChange}
                className="input"
                placeholder="+221 XX XXX XX XX"
                required
                disabled={loading}
              />
            </div>

            <div>
              <label htmlFor="password" className="label">
                🔒 Mot de passe
              </label>
              <input
                id="password"
                name="password"
                type="password"
                value={formData.password}
                onChange={handleChange}
                className="input"
                placeholder="••••••••"
                required
                disabled={loading}
              />
            </div>

            <div>
              <label htmlFor="confirmPassword" className="label">
                🔒 Confirmer le mot de passe
              </label>
              <input
                id="confirmPassword"
                name="confirmPassword"
                type="password"
                value={formData.confirmPassword}
                onChange={handleChange}
                className="input"
                placeholder="••••••••"
                required
                disabled={loading}
              />
            </div>

            <button
              type="submit"
              className="btn btn-primary btn-lg w-full"
              disabled={loading}
              onClick={() => console.log('Button clicked!')}
            >
              {loading ? (
                <span className="flex items-center justify-center">
                  <LoadingSpinner size="sm" className="mr-2" />
                  Inscription...
                </span>
              ) : (
                'S\'inscrire'
              )}
            </button>
          </form>

          <div className="mt-6 text-center">
            <p className="text-gray-600">
              Déjà un compte ?{' '}
              <Link to="/login" className="text-primary-600 font-semibold hover:underline">
                Se connecter
              </Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Register;

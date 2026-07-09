import { useGoogleLogin } from '@react-oauth/google';
import { useContext } from 'react';
import { useNavigate } from 'react-router-dom';
import AuthContext from '../../context/AuthContext';
import { toast } from 'react-hot-toast';

const GoogleLoginButton = ({ text = "Continue with Google" }) => {
  const { googleLogin } = useContext(AuthContext);
  const navigate = useNavigate();

  const login = useGoogleLogin({
    onSuccess: async (tokenResponse) => {
      try {
        await googleLogin(tokenResponse.access_token);
        toast.success('Login successful!');
        navigate('/'); // Redirect to home
      } catch (err) {
        console.error("Google Login Error:", err);
        toast.error('Google Login Failed');
      }
    },
    onError: () => {
      toast.error('Google Login Failed');
    },
    scope: "email profile openid",
  });

  return (
    <button
      onClick={() => login()}
      className="mt-8 w-full flex items-center justify-center gap-3 border border-gray-200 rounded-xl py-3 hover:bg-gray-50 transition-colors bg-white"
    >
      <img src="https://www.svgrepo.com/show/475656/google-color.svg" alt="Google" className="h-5 w-5" />
      <span className="font-medium text-gray-700">{text}</span>
    </button>
  );
};

export default GoogleLoginButton;

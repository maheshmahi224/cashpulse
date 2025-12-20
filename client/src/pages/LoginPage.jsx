import { useContext } from 'react';
import { useNavigate } from 'react-router-dom';
import AuthContext from '../contexts/AuthContext';
import { AuthComponent } from '../components/ui/sign-up';
import { TrendingUp } from 'lucide-react';

const LoginPage = () => {
    const { login } = useContext(AuthContext);
    const navigate = useNavigate();

    const handleLoginCallback = async (data) => {
        // data.email, data.password (if we extracted it, but AuthComponent for login only passed email in onLogin before. 
        // We need to check if we updated AuthComponent to pass {email, password} in handleFinalSubmit when mode is login.
        // Looking at sign-up.tsx: "if (onSubmit) { await onSubmit({ email, password, confirmPassword }); }"
        // So yes, it passes the object.
        await login(data.email, data.password);
    };

    return (
        <AuthComponent
            brandName="CashPulse"
            logo={
                <div className="bg-primary text-primary-foreground rounded-md p-1.5">
                    <TrendingUp className="h-4 w-4" />
                </div>
            }
            mode="login"
            onSubmit={handleLoginCallback}
            onComplete={() => navigate('/dashboard')}
        />
    );
};

export default LoginPage;

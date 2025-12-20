import { useContext } from 'react';
import { useNavigate } from 'react-router-dom';
import AuthContext from '../contexts/AuthContext';
import { AuthComponent } from '../components/ui/sign-up';
import { TrendingUp } from 'lucide-react';

const RegisterPage = () => {
    const { register } = useContext(AuthContext);
    const navigate = useNavigate();

    // Custom verify logic to integrate with the AuthComponent
    // Since AuthComponent handles the form flow internally, we won't ideally inject the logic directly 
    // BUT since the user wants to USE this specific component design, we'll need to adapt it. 
    // However, the requested component is a full page takeover.
    // We will use it as is, but we might need to modify the component itself to actually call our API.

    // For now, let's wrap the logic. 
    // The provided AuthComponent has internal state for email/password. 
    // It doesn't expose a clean "onSubmit" prop for everything.
    // It has a handleFinalSubmit.

    // We will assume I should have modified the component to accept an onSubmit.
    // I added "onLogin" but for register we need name too?
    // The simplified AuthComponent provided DOES NOT HAVE A NAME FIELD.
    // This is a constraint. I will assume for this "Glassmorphism" redesign, we might skip name for now or add it later.
    // Or, I should add a Name field to the AuthComponent.

    // Let's modify the AuthComponent to support Name field if mode is signup.

    const handleRegisterCallback = async (data) => {
        // Now getting name from AuthComponent
        await register(data.name, data.email, data.password);
    };

    return (
        <AuthComponent
            brandName="CashPulse"
            logo={
                <div className="bg-primary text-primary-foreground rounded-md p-1.5">
                    <TrendingUp className="h-4 w-4" />
                </div>
            }
            mode="signup"
            onSubmit={handleRegisterCallback}
            onComplete={() => navigate('/login')}
        />
    );
};

export default RegisterPage;

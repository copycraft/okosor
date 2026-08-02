import { useState, useEffect } from 'react';
import SmarthomeContent from './SmarthomeHome.tsx';
import AdminLogin from './components/AdminLogin.tsx';
import SubmissionsView from './components/SubmissionsView.tsx';

export default function App(): JSX.Element {
    const [isAdmin, setIsAdmin] = useState(false);
    const [adminToken, setAdminToken] = useState<string | null>(null);

    useEffect(() => {
        if (window.location.pathname === '/ok-admin') {
            setIsAdmin(true);
        }
    }, []);

    if (isAdmin) {
        return (
            <main className="relative min-h-screen w-full overflow-hidden">
                {adminToken ? (
                    <SubmissionsView token={adminToken} onBack={() => setIsAdmin(false)} />
                ) : (
                    <AdminLogin
                        onLogin={(token) => setAdminToken(token)}
                        onBack={() => setIsAdmin(false)}
                    />
                )}
            </main>
        );
    }

    return (
        <main className="relative min-h-screen w-full overflow-hidden selection:bg-orange-500/30 bg-white transition-colors duration-300">
            <SmarthomeContent />
        </main>
    );
}

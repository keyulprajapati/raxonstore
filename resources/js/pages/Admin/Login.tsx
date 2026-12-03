import { Head } from '@inertiajs/react';
import { AdminLoginCard } from '@/features/auth';

export default function Login() {
    return (
        <div className="flex min-h-screen flex-col items-center justify-center bg-canvas px-4 py-10">
            <Head title="Admin Sign In" />
            <AdminLoginCard />
        </div>
    );
}

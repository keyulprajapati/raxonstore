import { Link } from '@inertiajs/react';
import { ArrowLeft, Lock } from 'lucide-react';
import { RadiantLogo } from '@/components/brand/radiant-logo';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { storefrontRoutes } from '@/lib/routes';
import { useLoginForm } from '../hooks/useLoginForm';

export function AdminLoginCard() {
    const { form, submit } = useLoginForm();

    return (
        <div className="relative w-full max-w-sm rounded-lg border border-border bg-white p-6">
            <span aria-hidden="true" className="pointer-events-none absolute -top-px -left-px h-4 w-4 rounded-tl-lg border-t-2 border-l-2 border-primary" />
            <span aria-hidden="true" className="pointer-events-none absolute -right-px -bottom-px h-4 w-4 rounded-br-lg border-r-2 border-b-2 border-primary" />

            <div className="mb-6 space-y-2">
                <RadiantLogo size="md" />
                <h1 className="pt-2 font-heading text-lg font-semibold text-foreground">Admin CRM Sign In</h1>
                <p className="text-xs text-muted-foreground">Manage products, dynamic SEO, sitemaps, and marketplace redirects.</p>
            </div>

            <form onSubmit={submit} className="space-y-4">
                {form.errors.email ? (
                    <div role="alert" className="rounded-md border border-destructive/30 bg-destructive/10 px-3 py-2 text-xs text-destructive">
                        {form.errors.email}
                    </div>
                ) : null}

                <div className="space-y-1.5">
                    <Label htmlFor="email" className="text-xs font-medium">
                        Email address
                    </Label>
                    <Input
                        id="email"
                        type="email"
                        autoComplete="email"
                        placeholder="you@company.com"
                        className="h-8 text-[13px]"
                        value={form.data.email}
                        onChange={(e) => form.setData('email', e.target.value)}
                        required
                    />
                </div>

                <div className="space-y-1.5">
                    <Label htmlFor="password" className="text-xs font-medium">
                        Password
                    </Label>
                    <Input
                        id="password"
                        type="password"
                        autoComplete="current-password"
                        placeholder="••••••••••••"
                        className="h-8 text-[13px]"
                        value={form.data.password}
                        onChange={(e) => form.setData('password', e.target.value)}
                        required
                    />
                    {form.errors.password ? <p className="text-[11px] text-destructive">{form.errors.password}</p> : null}
                </div>

                <Button type="submit" disabled={form.processing} className="h-8 w-full">
                    <Lock className="mr-1.5 h-3.5 w-3.5" />
                    {form.processing ? 'Signing in...' : 'Sign in'}
                </Button>
            </form>

            <div className="mt-5 text-center">
                <Link href={storefrontRoutes.home()} className="inline-flex items-center text-xs text-muted-foreground hover:text-foreground">
                    <ArrowLeft className="mr-1 h-3.5 w-3.5" />
                    Back to storefront
                </Link>
            </div>
        </div>
    );
}

import { ArrowRight, Check, LoaderCircle } from 'lucide-react';
import { useState, type FormEvent } from 'react';

export function NewsletterForm() {
    const [state, setState] = useState<'idle' | 'sending' | 'done' | 'error'>('idle');
    const [message, setMessage] = useState('');

    async function onSubmit(e: FormEvent<HTMLFormElement>) {
        e.preventDefault();
        const form = e.currentTarget;
        const data = new FormData(form);
        const email = String(data.get('email') || '').trim();
        const website = String(data.get('website') || '');

        if (!email) return;

        setState('sending');
        setMessage('');

        try {
            const csrf = document.querySelector<HTMLMetaElement>('meta[name="csrf-token"]')?.content || '';
            const res = await fetch('/api/subscribe', {
                method: 'POST',
                headers: {
                    'content-type': 'application/json',
                    'x-csrf-token': csrf,
                },
                body: JSON.stringify({ email, website }),
            });
            const json = (await res.json().catch(() => ({}))) as { ok?: boolean; error?: string };
            if (res.ok && json.ok) {
                setState('done');
                setMessage('Thank you! You are subscribed.');
                form.reset();
            } else {
                setState('error');
                setMessage(json.error ?? 'Something went wrong. Please try again.');
            }
        } catch {
            setState('error');
            setMessage('Could not connect. Check your internet and try again.');
        }
    }

    return (
        <form onSubmit={onSubmit} className="relative mt-3 max-w-sm">
            <div className="flex">
                <label htmlFor="newsletter-email" className="sr-only">
                    Email address
                </label>
                <input
                    id="newsletter-email"
                    type="email"
                    name="email"
                    required
                    maxLength={254}
                    autoComplete="email"
                    placeholder="Enter your email"
                    disabled={state === 'sending'}
                    aria-describedby="newsletter-status"
                    className="border-cream/40 placeholder:text-cream/60 focus-visible:border-cream focus-visible:ring-cream/50 h-9 min-h-9 w-full rounded-l-lg border bg-transparent px-3 text-xs text-white outline-none focus-visible:ring-2"
                />
                <input
                    type="text"
                    name="website"
                    tabIndex={-1}
                    autoComplete="off"
                    aria-hidden="true"
                    className="absolute -left-[9999px] h-0 w-0 opacity-0"
                />
                <button
                    type="submit"
                    disabled={state === 'sending'}
                    className="bg-leaf-ink hover:bg-leaf grid h-9 min-h-9 w-11 shrink-0 place-items-center rounded-r-lg text-white disabled:opacity-70"
                >
                    {state === 'sending' ? (
                        <LoaderCircle aria-hidden="true" className="size-4 animate-spin" />
                    ) : state === 'done' ? (
                        <Check aria-hidden="true" strokeWidth={2} className="size-4" />
                    ) : (
                        <ArrowRight aria-hidden="true" strokeWidth={2} className="size-4" />
                    )}
                    <span className="sr-only">Subscribe</span>
                </button>
            </div>
            <p
                id="newsletter-status"
                role="status"
                aria-live="polite"
                className={`mt-2 min-h-5 text-xs ${state === 'error' ? 'text-[#ffb4a8]' : 'text-cream/85'}`}
            >
                {message}
            </p>
        </form>
    );
}

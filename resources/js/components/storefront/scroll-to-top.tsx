import { ArrowUp } from 'lucide-react';
import { useEffect, useState } from 'react';

export function ScrollToTop() {
    const [visible, setVisible] = useState(false);

    useEffect(() => {
        const update = () => setVisible(window.scrollY > Math.max(480, window.innerHeight * 0.75));
        update();
        window.addEventListener('scroll', update, { passive: true });
        return () => window.removeEventListener('scroll', update);
    }, []);

    function toTop() {
        const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
        window.scrollTo({ top: 0, behavior: reduce ? 'auto' : 'smooth' });
    }

    return (
        <button
            type="button"
            onClick={toTop}
            aria-label="Back to top"
            aria-hidden={!visible}
            tabIndex={visible ? 0 : -1}
            className={`bg-forest text-cream hover:bg-forest-hover focus-visible:outline-forest fixed right-4 bottom-20 z-40 grid size-9 place-items-center rounded-full shadow-[var(--shadow-lift)] transition-all duration-300 focus-visible:outline-4 focus-visible:outline-offset-2 md:right-6 ${
                visible ? 'translate-y-0 opacity-100' : 'pointer-events-none translate-y-3 opacity-0'
            }`}
        >
            <ArrowUp aria-hidden="true" className="size-4" strokeWidth={2.25} />
        </button>
    );
}

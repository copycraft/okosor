import { useEffect, useRef, useState, PropsWithChildren } from 'react';

interface RevealProps extends PropsWithChildren {
    className?: string;
    delay?: number;
    direction?: 'up' | 'left' | 'right' | 'none';
}

export default function Reveal({ children, className = '', delay = 0, direction = 'up' }: RevealProps) {
    const ref = useRef<HTMLDivElement>(null);
    const [visible, setVisible] = useState(false);

    useEffect(() => {
        const el = ref.current;
        if (!el) return;
        const observer = new IntersectionObserver(
            ([entry]) => {
                if (entry.isIntersecting) {
                    setVisible(true);
                    observer.disconnect();
                }
            },
            { threshold: 0.15 }
        );
        observer.observe(el);
        return () => observer.disconnect();
    }, []);

    const hidden =
        direction === 'up' ? 'translateY(40px)' :
        direction === 'left' ? 'translateX(-40px)' :
        direction === 'right' ? 'translateX(40px)' :
        'none';

    return (
        <div
            ref={ref}
            className={className}
            style={{
                opacity: visible ? 1 : 0,
                transform: visible ? 'none' : hidden,
                transition: `opacity 0.7s ease ${delay}ms, transform 0.7s ease ${delay}ms`,
                willChange: 'opacity, transform',
            }}
        >
            {children}
        </div>
    );
}

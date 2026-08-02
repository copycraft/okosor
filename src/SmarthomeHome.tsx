import { useEffect, useState } from 'react';
import {
    ShieldCheck,
    Fingerprint,
    Smartphone,
    Wrench,
    ChevronRight,
    ChevronDown,
    CheckCircle2
} from 'lucide-react';
import ContactForm from './components/ContactForm';
import Reveal from './components/Reveal';

const HouseLogo = ({ className = "h-8 w-8" }) => (
    <div className={`${className} flex items-center justify-center rounded-lg bg-blue-50/50`}>
        <svg viewBox="0 0 64 64" className="w-full h-full p-2">
            <defs>
                <linearGradient id="houseGradHoriz" x1="0" y1="0.5" x2="1" y2="0.5">
                    <stop offset="0%" stopColor="#F87171"/>
                    <stop offset="100%" stopColor="#3B82F6"/>
                </linearGradient>
            </defs>
            <polygon
                points="16,32 32,16 48,32 48,48 16,48"
                fill="none"
                stroke="url(#houseGradHoriz)"
                strokeWidth="5"
                strokeLinejoin="round"
            />
        </svg>
    </div>
);

export default function SmarthomeHome(): JSX.Element {
    const horizGrad = "linear-gradient(90deg, #F87171 0%, #3B82F6 100%)";

    const scrollTo = (id: string) => document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' });

    const [progress, setProgress] = useState(0);
    const [scrolled, setScrolled] = useState(false);

    useEffect(() => {
        const onScroll = () => {
            const total = document.documentElement.scrollHeight - window.innerHeight;
            setProgress(total > 0 ? (window.scrollY / total) * 100 : 0);
            setScrolled(window.scrollY > 40);
        };
        window.addEventListener('scroll', onScroll, { passive: true });
        onScroll();
        return () => window.removeEventListener('scroll', onScroll);
    }, []);

    return (
        <div className="min-h-screen bg-white text-slate-900 font-sans selection:bg-blue-100">
            {/* SCROLL PROGRESS */}
            <div
                className="fixed top-0 left-0 h-1 z-[60] transition-[width] duration-150 ease-out"
                style={{ width: `${progress}%`, background: horizGrad }}
            />

            {/* NAV */}
            <nav className={`fixed w-full z-50 bg-white/80 backdrop-blur-md border-b border-slate-100 transition-all duration-300 ${scrolled ? 'h-16 shadow-lg shadow-slate-100' : 'h-20'}`}>
                <div className="max-w-7xl mx-auto px-6 h-full flex justify-between items-center">
                    <div className="flex items-center gap-3">
                        <HouseLogo className="h-10 w-10" />
                        <span className="font-black text-xl tracking-tighter uppercase italic bg-clip-text text-transparent" style={{ backgroundImage: horizGrad }}>
                            OKOSŐR
                        </span>
                    </div>

                    <div className="hidden md:flex items-center gap-8 text-xs font-bold tracking-widest text-slate-500 uppercase">
                        {['Jellemzők', 'Termékek', 'Kapcsolat'].map((item) => (
                            <button
                                key={item}
                                onClick={() => scrollTo(item === 'Jellemzők' ? 'features' : item === 'Termékek' ? 'products' : 'contact')}
                                className="hover:text-slate-900 transition-colors"
                            >
                                {item}
                            </button>
                        ))}
                        <button
                            onClick={() => scrollTo('products')}
                            className="text-white px-6 py-2.5 rounded-md shadow-md hover:scale-105 transition-transform"
                            style={{ background: horizGrad }}
                        >
                            VÁSÁRLÁS
                        </button>
                    </div>
                </div>
            </nav>

            {/* HERO */}
            <section className="pt-48 pb-32 px-6 bg-gradient-to-b from-blue-50/30 to-white">
                <div className="max-w-7xl mx-auto">
                    <div className="max-w-4xl">
                        <Reveal>
                            <div className="inline-flex items-center gap-2 px-3 py-1 bg-white border border-slate-200 rounded-md mb-8 text-[10px] font-black uppercase tracking-widest text-slate-400">
                                <ShieldCheck size={12} className="text-blue-500" /> Okos ajtózárak • Helyi adatkezelés
                            </div>
                        </Reveal>

                        <Reveal delay={100}>
                            <h1 className="text-5xl md:text-8xl font-black tracking-tighter text-slate-900 mb-8 leading-none uppercase">
                                Nyisd az otthonod. <br />
                                <span className="bg-clip-text text-transparent" style={{ backgroundImage: horizGrad }}>
                                    Okosabban.
                                </span>
                            </h1>
                        </Reveal>

                        <Reveal delay={200}>
                            <p className="text-slate-500 text-xl md:text-2xl leading-relaxed mb-12 max-w-2xl font-medium">
                                Prémium intelligens kilincsek és ajtózárak ujjlenyomat-leolvasóval, kóddal és appos távvezérléssel — a belépés, amit minden vendéged irigyelni fog.
                            </p>
                        </Reveal>

                        <Reveal delay={300}>
                            <div className="flex flex-col sm:flex-row gap-4">
                                <button
                                    onClick={() => scrollTo('products')}
                                    className="text-white px-10 py-5 rounded-lg text-sm font-black uppercase tracking-widest shadow-xl hover:shadow-blue-200/50 transition-all"
                                    style={{ background: horizGrad }}
                                >
                                    Termékek megtekintése <ChevronRight size={18} className="inline ml-2" />
                                </button>
                                <button
                                    onClick={() => scrollTo('features')}
                                    className="px-10 py-5 rounded-lg text-sm font-black uppercase tracking-widest border border-slate-200 text-slate-500 hover:border-slate-300 hover:text-slate-900 transition-all"
                                >
                                    Jellemzők
                                </button>
                            </div>
                        </Reveal>
                    </div>
                </div>

                <div className="mt-24 flex flex-col items-center gap-2 text-slate-400">
                    <span className="text-[10px] font-black uppercase tracking-[0.3em]">Görgessen</span>
                    <ChevronDown size={20} className="animate-bounce" />
                </div>
            </section>

            {/* FEATURES */}
            <section id="features" className="py-24 border-y border-slate-100 bg-white px-6">
                <div className="max-w-7xl mx-auto grid grid-cols-1 md:grid-cols-3 gap-16">
                    {[
                        {
                            icon: <Fingerprint size={20} className="text-blue-600" />,
                            title: "UJJLENYOMATOS NYITÁS",
                            desc: "Egy érintés, és nyílik az ajtó. Akár 50 ujjlenyomat tárolható, feloldás 0,5 másodperc alatt."
                        },
                        {
                            icon: <Smartphone size={20} className="text-blue-600" />,
                            title: "TÁVVEZÉRLÉS APPAL",
                            desc: "Ideiglenes vendégkódok, távoli zárás és nyitás, nyitási előzmények — minden a telefonodon."
                        },
                        {
                            icon: <Wrench size={20} className="text-blue-600" />,
                            title: "PERCEK ALATT TELEPÍTHETŐ",
                            desc: "Szabványos ajtóra szerelhető, a meglévő zárszerkezet megtartásával. Önállóan, szerszám nélkül is."
                        }
                    ].map((item, i) => (
                        <Reveal key={i} delay={i * 150} direction={i === 0 ? 'left' : i === 2 ? 'right' : 'up'}>
                            <div className="relative">
                                <div className="h-1 w-12 mb-6" style={{ background: horizGrad }} />
                                <div className="mb-4 inline-flex p-3 rounded-lg bg-blue-50/50 border border-blue-100">
                                    {item.icon}
                                </div>
                                <h3 className="font-black text-lg mb-3 tracking-tight">{item.title}</h3>
                                <p className="text-slate-500 text-sm leading-relaxed font-medium">{item.desc}</p>
                            </div>
                        </Reveal>
                    ))}
                </div>
            </section>

            {/* PRODUCTS */}
            <section id="products" className="py-32 px-6">
                <div className="max-w-7xl mx-auto">
                    <Reveal>
                        <div className="mb-16">
                            <p className="text-[10px] font-black uppercase tracking-[0.3em] text-slate-400 mb-3">Termékcsalád</p>
                            <h2 className="text-4xl md:text-5xl font-black tracking-tighter uppercase mb-4">
                                Válassza ki a hozzá illő <span className="bg-clip-text text-transparent" style={{ backgroundImage: horizGrad }}>zárat</span>
                            </h2>
                            <p className="text-slate-500 font-medium max-w-2xl">Minden modell rozsdamentes acél testtel, pánikkarral és vésztápegységgel érkezik, és 1 RFID kártya / kulcstartó jár hozzá. Szállítás és beüzemelés segítség országszerte.</p>
                        </div>
                    </Reveal>

                    <div className="grid md:grid-cols-2 gap-8 max-w-4xl mx-auto">
                        {[
                            {
                                name: "RFID + PIN",
                                tagline: "KÁRTYÁS ÉS KÓDOS NYITÁS",
                                price: "60.000 Ft",
                                color: "#64748b",
                                features: [
                                    "1 RFID kártya / kulcstartó",
                                    "4–12 jegyű PIN kód",
                                    "App távvezérlés",
                                    "Acél zárszerkezet",
                                    "Pánikkar belülről",
                                    "USB vésztápegység"
                                ]
                            },
                            {
                                name: "Fingerprint + RFID + PIN",
                                tagline: "UJJLENYOMAT, KÁRTYA ÉS KÓD",
                                price: "67.000 Ft",
                                color: "#3B82F6",
                                hot: true,
                                features: [
                                    "Ujjlenyomat, 0,5 mp",
                                    "1 RFID kártya / kulcstartó",
                                    "4–12 jegyű PIN kód",
                                    "App távvezérlés",
                                    "Automata záródás",
                                    "Tömör fém ház"
                                ]
                            }
                        ].map((p, i) => (
                            <Reveal key={i} delay={i * 150} direction={i === 0 ? 'left' : 'right'}>
                                <div className={`p-10 border ${p.hot ? 'border-blue-200 bg-blue-50/20' : 'border-slate-100'} rounded-2xl flex flex-col h-full`}>
                                    <h3 className="text-xs font-black uppercase tracking-[0.3em] text-slate-400 mb-1">{p.name}</h3>
                                    <p className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-300 mb-6">{p.tagline}</p>
                                    <div className="text-3xl font-black mb-8 tracking-tighter" style={p.hot ? { color: '#3B82F6' } : {}}>
                                        {p.price}
                                    </div>
                                    <ul className="space-y-4 mb-10 text-sm font-semibold text-slate-600 flex-1">
                                        {p.features.map((f, j) => (
                                            <li key={j} className="flex gap-2 items-center"><CheckCircle2 size={16} className="text-blue-500" /> {f}</li>
                                        ))}
                                    </ul>
                                    <button
                                        onClick={() => scrollTo('contact')}
                                        className={`w-full py-4 rounded-md text-xs font-black uppercase tracking-widest transition-all ${p.hot ? 'text-white shadow-lg shadow-blue-100' : 'bg-slate-100 text-slate-600 hover:bg-slate-200'}`}
                                        style={p.hot ? { background: horizGrad } : {}}
                                    >
                                        Megrendelés
                                    </button>
                                </div>
                            </Reveal>
                        ))}
                    </div>
                </div>
            </section>

            {/* CONTACT */}
            <section id="contact" className="py-32 bg-slate-50 px-6">
                <div className="max-w-4xl mx-auto">
                    <Reveal>
                        <div className="bg-white p-12 rounded-3xl shadow-2xl shadow-slate-200 flex flex-col items-center">
                            <h2 className="text-4xl font-black uppercase tracking-tighter mb-4 text-center">Szerelje fel okoszáral az ajtaját</h2>
                            <p className="text-slate-500 mb-12 text-center font-medium">Kérjen konzultációt, és szakértőink segítenek kiválasztani az Ön ajtajához illő modellt.</p>
                            <div className="w-full">
                                <ContactForm variant="blue" />
                            </div>
                        </div>
                    </Reveal>
                </div>
            </section>
        </div>
    );
}

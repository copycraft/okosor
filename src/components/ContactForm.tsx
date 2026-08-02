import { useState, FormEvent, useMemo } from 'react';
import { Send, Cpu, ChevronRight, CheckCircle, RefreshCw } from 'lucide-react';
import { submitForm, SOURCE_LABELS } from '../lib/api';
import type { Source } from '../lib/api';

type FormVariant = 'blue' | 'orange' | 'emerald';

interface ContactFormProps {
    variant?: FormVariant;
}

export default function ContactForm({ variant = 'blue' }: ContactFormProps) {
    const sourceMap: Record<FormVariant, Source> = { blue: 'smarthome', orange: '3d', emerald: 'website' };
    const [formData, setFormData] = useState({
        name: '',
        email: '',
        phone: '',
        message: '',
    });
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [submitStatus, setSubmitStatus] = useState<'idle' | 'success' | 'error'>('idle');
    const [captchaAnswer, setCaptchaAnswer] = useState('');
    const [captchaKey, setCaptchaKey] = useState(0);
    const captcha = useMemo(() => {
      const a = Math.floor(Math.random() * 9) + 1;
      const b = Math.floor(Math.random() * 9) + 1;
      return { a, b, answer: a + b };
    }, [captchaKey]);

    // EPIC THEME DEFINITION
    const themes = {
        blue: {
            // PRÉMIUM MINIMALISTA (OkosŐr)
            wrapper: "font-sans bg-white border border-slate-100 shadow-2xl shadow-slate-200/50 rounded-[2.5rem] overflow-hidden",
            inner: "p-10 md:p-14",
            title: "text-4xl font-black tracking-tighter text-slate-900 mb-2 uppercase italic",
            subtitle: "text-slate-400 text-sm mb-10 font-medium tracking-wide",
            label: "text-[10px] font-black uppercase tracking-[0.2em] text-slate-400 mb-2 block ml-1",
            input: "w-full px-6 py-4 rounded-xl border border-slate-100 bg-slate-50/50 text-slate-900 focus:bg-white focus:border-blue-500 focus:ring-4 focus:ring-blue-50 transition-all duration-300 outline-none placeholder:text-slate-300 font-medium",
            button: "relative overflow-hidden group w-full py-5 rounded-xl font-black uppercase tracking-[0.3em] text-xs text-white transition-all hover:scale-[1.02] active:scale-95 shadow-xl shadow-blue-200",
            buttonBg: "bg-gradient-to-r from-[#F87171] to-[#3B82F6]",
            icon: <ChevronRight className="h-4 w-4 group-hover:translate-x-1 transition-transform" />,
            statusSuccess: "bg-blue-50 text-blue-700 border-blue-100"
        },
        orange: {
            // TECH / INDUSTRIAL (3D_Home)
            wrapper: "font-tech bg-[#0a0a0a] border border-zinc-800 rounded-none relative",
            inner: "p-8 md:p-12 relative z-10",
            title: "font-wide text-2xl font-black text-white mb-1 tracking-tighter uppercase",
            subtitle: "text-orange-600/70 text-[10px] mb-8 font-bold tracking-[0.4em] uppercase",
            label: "text-[9px] font-bold text-zinc-500 mb-2 block tracking-[0.3em] uppercase",
            input: "w-full px-5 py-4 rounded-none border border-zinc-800 bg-zinc-900/50 text-orange-500 focus:border-orange-600 focus:bg-orange-600/5 transition-all duration-200 outline-none placeholder:text-zinc-700 font-mono text-sm",
            button: "w-full py-5 rounded-none font-bold uppercase tracking-[0.5em] text-[10px] text-white border border-orange-600/50 hover:bg-orange-600 hover:text-black transition-all duration-300 group",
            buttonBg: "bg-transparent hover:bg-orange-600",
            icon: <Cpu className="h-4 w-4 group-hover:rotate-90 transition-transform duration-500" />,
            statusSuccess: "bg-orange-600/10 text-orange-500 border-orange-600/20"
        },
        emerald: {
            // WEB MŰHELY / DARK EMERALD
            wrapper: "font-sans bg-[#0a192f] border border-emerald-500/10 rounded-2xl overflow-hidden shadow-[0_0_40px_-10px_rgba(16,185,129,0.15)]",
            inner: "p-8 md:p-10 relative z-10",
            title: "text-2xl font-black tracking-tighter text-white mb-1 uppercase",
            subtitle: "text-emerald-500/60 text-[10px] mb-8 font-bold tracking-[0.4em] uppercase",
            label: "text-[9px] font-bold text-emerald-500/40 mb-2 block tracking-[0.3em] uppercase",
            input: "w-full px-5 py-4 rounded-lg border border-emerald-500/10 bg-[#0d1f3a] text-emerald-300 focus:border-emerald-500 focus:bg-[#0f2342] focus:ring-4 focus:ring-emerald-500/10 transition-all duration-200 outline-none placeholder:text-emerald-800 font-mono text-sm",
            button: "group w-full py-4 rounded-lg font-bold uppercase tracking-[0.4em] text-[10px] text-white bg-gradient-to-r from-emerald-600 to-emerald-500 hover:from-emerald-500 hover:to-emerald-400 transition-all duration-300 shadow-lg shadow-emerald-900/30",
            buttonBg: "bg-gradient-to-r from-emerald-600 to-emerald-500",
            icon: <ChevronRight className="h-4 w-4 group-hover:translate-x-1 transition-transform" />,
            statusSuccess: "bg-emerald-500/10 text-emerald-400 border-emerald-500/20"
        }
    }[variant];

    const handleSubmit = async (e: FormEvent) => {
        e.preventDefault();
        if (parseInt(captchaAnswer) !== captcha.answer) {
            setSubmitStatus('error');
            setTimeout(() => setSubmitStatus('idle'), 3000);
            return;
        }
        setIsSubmitting(true);
        try {
            await submitForm(formData, sourceMap[variant]);
            setSubmitStatus('success');
            setFormData({ name: '', email: '', phone: '', message: '' });
            setCaptchaAnswer('');
            setCaptchaKey(k => k + 1);
            setTimeout(() => setSubmitStatus('idle'), 5000);
        } catch (error) {
            setSubmitStatus('error');
        } finally {
            setIsSubmitting(false);
        }
    };

    return (
        <div className={themes.wrapper}>
            {/* Csak az orange (3D) variánsnál látható rácsháló dekoráció */}
            {variant === 'orange' && (
                <div className="absolute inset-0 opacity-10 pointer-events-none bg-[linear-gradient(to_right,#333_1px,transparent_1px),linear-gradient(to_bottom,#333_1px,transparent_1px)] bg-[size:20px_20px]" />
            )}

            <div className={themes.inner}>
                <div className="mb-10">
                    <h3 className={themes.title}>Kapcsolatfelvétel</h3>
                    <p className={themes.subtitle}>
                        {variant === 'blue' ? "Kérjen tanácsot a megfelelő zár kiválasztásához" : variant === 'emerald' ? "// DEPLOY_PROJECT" : "[ INITIATE_DATA_TRANSFER ]"}
                    </p>
                </div>

                {submitStatus === 'success' && (
                    <div className={`mb-8 p-6 ${themes.statusSuccess} border flex items-center gap-4 animate-in fade-in slide-in-from-top-4`}>
                        <CheckCircle className="flex-shrink-0" />
                        <div>
                            <p className="font-bold uppercase tracking-wider text-xs">Köszönjük a megkeresést!</p>
                            <p className="opacity-80 text-[10px] uppercase mt-1">Munkatársunk hamarosan telefonon vagy e-mailben keresi Önt.</p>
                        </div>
                    </div>
                )}

                <form onSubmit={handleSubmit} className="space-y-6">
                    <div className="grid md:grid-cols-2 gap-6">
                        <div className="group">
                            <label className={themes.label}>Azonosító / Név</label>
                            <input
                                type="text"
                                required
                                value={formData.name}
                                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                                className={themes.input}
                                placeholder={variant === 'blue' ? "Teljes név" : variant === 'emerald' ? "Név / Projekt" : "USER_ID"}
                            />
                        </div>

                        <div>
                            <label className={themes.label}>Kapcsolati Email</label>
                            <input
                                type="email"
                                required
                                value={formData.email}
                                onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                                className={themes.input}
                                placeholder="email@domain.com"
                            />
                        </div>
                    </div>

                    <div>
                        <label className={themes.label}>Telefonszám</label>
                        <input
                            type="tel"
                            required
                            value={formData.phone}
                            onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                            className={themes.input}
                            placeholder="+36 __ ___ ____"
                        />
                    </div>

                    <div>
                        <label className={themes.label}>Üzenet / Projekt leírása</label>
                        <textarea
                            required
                            rows={4}
                            value={formData.message}
                            onChange={(e) => setFormData({ ...formData, message: e.target.value })}
                            className={`${themes.input} resize-none`}
                            placeholder={variant === 'blue' ? "Miben segíthetünk?" : variant === 'emerald' ? "Írja le a projektet..." : "> WAITING_FOR_INPUT..."}
                        />
                    </div>

                    {/* Captcha */}
                    <div className={variant === 'blue'
                        ? "bg-slate-50 border border-slate-100 rounded-xl p-4"
                        : variant === 'emerald'
                        ? "bg-[#0d1f3a] border border-emerald-500/10 rounded-lg p-4"
                        : "bg-zinc-900/50 border border-zinc-800 p-4 relative"}>
                        {variant === 'orange' && (
                            <div className="absolute -inset-[1px] bg-gradient-to-r from-orange-500/10 to-red-600/10 -z-10" />
                        )}
                        <div className="flex items-center justify-between mb-2">
                            <label className={variant === 'blue'
                                ? "text-[10px] font-black uppercase tracking-[0.2em] text-slate-400"
                                : variant === 'emerald'
                                ? "text-[9px] font-bold text-emerald-500/40 tracking-[0.3em] uppercase"
                                : "text-[9px] font-bold text-zinc-500 tracking-[0.3em] uppercase"}>
                                {variant === 'blue' ? 'BIZTONSÁGI ELLENŐRZÉS' : variant === 'emerald' ? '// BIZTONSÁGI_KÓD' : '[ CAPTCHA_CHALLENGE ]'}
                            </label>
                            <button type="button" onClick={() => { setCaptchaKey(k => k + 1); setCaptchaAnswer(''); }}
                                className={variant === 'blue'
                                    ? "text-slate-300 hover:text-slate-500 transition-colors"
                                    : variant === 'emerald'
                                    ? "text-emerald-700 hover:text-emerald-400 transition-colors"
                                    : "text-zinc-600 hover:text-orange-500 transition-colors"}>
                                <RefreshCw size={12} />
                            </button>
                        </div>
                        <div className="flex items-center gap-3">
                            <span className={variant === 'blue'
                                ? "font-mono text-sm font-black text-slate-700 bg-white border border-slate-200 px-3 py-2 rounded-lg"
                                : variant === 'emerald'
                                ? "font-mono text-sm font-black text-emerald-400 bg-[#0a192f] border border-emerald-500/20 px-3 py-2 rounded"
                                : "font-mono text-sm font-black text-orange-500 bg-black border border-zinc-700 px-3 py-2"}>
                                {captcha.a} + {captcha.b} = ?
                            </span>
                            <input
                                type="text"
                                value={captchaAnswer}
                                onChange={(e) => setCaptchaAnswer(e.target.value)}
                                className={variant === 'blue'
                                    ? "flex-1 px-4 py-2 rounded-lg border border-slate-100 bg-white text-slate-900 focus:border-blue-500 focus:ring-4 focus:ring-blue-50 transition-all outline-none placeholder:text-slate-300 font-mono text-sm"
                                    : variant === 'emerald'
                                    ? "flex-1 px-4 py-2 rounded border border-emerald-500/10 bg-[#0a192f] text-emerald-300 focus:border-emerald-500 focus:bg-[#0f2342] transition-all outline-none placeholder:text-emerald-800 font-mono text-sm"
                                    : "flex-1 px-4 py-2 rounded-none border border-zinc-800 bg-black text-orange-500 focus:border-orange-600 focus:bg-orange-600/5 transition-all outline-none placeholder:text-zinc-700 font-mono text-sm"
                                }
                                placeholder="?"
                            />
                        </div>
                    </div>

                    <button
                        type="submit"
                        disabled={isSubmitting}
                        className={themes.button}
                        style={variant === 'blue' ? { background: "linear-gradient(90deg, #F87171 0%, #3B82F6 100%)" } : variant === 'emerald' ? { background: "linear-gradient(90deg, #059669 0%, #10b981 100%)" } : {}}
                    >
                        <div className="flex items-center justify-center gap-3 relative z-10">
                            <span>{isSubmitting ? 'Feldolgozás...' : 'Adatok küldése'}</span>
                            {!isSubmitting && themes.icon}
                        </div>
                    </button>
                </form>
            </div>
        </div>
    );
}
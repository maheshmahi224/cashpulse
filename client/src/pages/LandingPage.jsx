import { useNavigate } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { GlassButton, GradientBackground, BlurFade, glassButtonVariants } from '../components/ui/sign-up.tsx'; // Reusing components
import { cn } from '@/lib/utils'; // Assuming this exists or reusing from sign-up logic
import { motion, AnimatePresence } from 'framer-motion';

// Mock Step Component since the original was simple. We'll glass it up.
const GlassStep = ({ number, title, desc }) => (
    <BlurFade inView delay={0.1 * number}>
        <div className="flex flex-col items-center text-center p-6 rounded-2xl border border-white/20 bg-white/10 backdrop-blur-md shadow-lg">
            <div className="w-12 h-12 rounded-full bg-primary/90 text-primary-foreground flex items-center justify-center font-bold text-lg mb-4 shadow-md">
                {number}
            </div>
            <h3 className="text-xl font-semibold mb-2 text-foreground/90">{title}</h3>
            <p className="text-sm text-muted-foreground">{desc}</p>
        </div>
    </BlurFade>
);

const LandingPage = () => {
    const navigate = useNavigate();

    return (
        <div className="relative min-h-screen w-full overflow-x-hidden bg-background text-foreground font-sans selection:bg-primary/20">
            {/* Background */}
            <div className="fixed inset-0 z-0">
                <GradientBackground />
            </div>

            {/* Content Wrapper */}
            <div className="relative z-10 flex flex-col min-h-screen">

                {/* Navbar (Mock) - Just Logo and Login/GetStarted */}
                <nav className="flex items-center justify-between px-6 py-4 md:px-12 backdrop-blur-sm border-b border-white/10">
                    <div className="flex items-center gap-2">
                        <div className="bg-primary text-primary-foreground p-1.5 rounded-lg">
                            <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" /></svg>
                        </div>
                        <span className="text-xl font-bold tracking-tight">CashPulse</span>
                    </div>
                    <div className="flex gap-4">
                        <button onClick={() => navigate('/login')} className="text-sm font-medium hover:text-primary transition-colors">Sign In</button>
                        <GlassButton size="sm" onClick={() => navigate('/register')}>Get Started</GlassButton>
                    </div>
                </nav>

                {/* Hero Section */}
                <header className="flex-1 flex flex-col items-center justify-center text-center px-4 py-20 md:py-32 gap-8 max-w-5xl mx-auto">
                    <BlurFade delay={0.2}>
                        <span className="inline-block px-4 py-1.5 rounded-full bg-blue-50/50 dark:bg-blue-900/20 text-blue-600 dark:text-blue-300 text-sm font-semibold tracking-wide border border-blue-100 dark:border-blue-800/50 backdrop-blur-md shadow-sm">
                            Cash Flow Management for MSME
                        </span>
                    </BlurFade>

                    <BlurFade delay={0.4}>
                        <h1 className="text-5xl md:text-7xl font-extrabold tracking-tight leading-[1.1] drop-shadow-sm">
                            Stay in control of your <br />
                            <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-600 to-indigo-600 dark:from-blue-400 dark:to-indigo-400">
                                business cash flow
                            </span>
                        </h1>
                    </BlurFade>

                    <BlurFade delay={0.6}>
                        <p className="text-lg md:text-xl text-muted-foreground max-w-2xl mx-auto leading-relaxed">
                            Gain clear visibility into your upcoming cash position. Monitor payments, plan expenses, and get daily insights to run your shop with confidence.
                        </p>
                    </BlurFade>

                    <BlurFade delay={0.8}>
                        <div className="flex flex-col sm:flex-row gap-4 items-center">
                            <GlassButton size="lg" onClick={() => navigate('/register')} contentClassName="flex items-center gap-2">
                                Get Started <ArrowRight className="w-5 h-5" />
                            </GlassButton>
                            <button onClick={() => document.getElementById('features').scrollIntoView({ behavior: 'smooth' })} className="px-8 py-4 rounded-full text-foreground/80 font-medium hover:bg-white/10 transition-colors backdrop-blur-sm">
                                Learn More
                            </button>
                        </div>
                    </BlurFade>
                </header>

                {/* Features Section */}
                <section id="features" className="px-4 py-20 md:px-12 max-w-7xl mx-auto w-full">
                    <div className="text-center mb-16">
                        <h2 className="text-3xl md:text-4xl font-bold mb-4">What CashPulse Helps You Track</h2>
                        <p className="text-muted-foreground max-w-2xl mx-auto">Everything you need to keep your business financially healthy.</p>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                        {[
                            { title: "30-Day Outlook", desc: "See a clear timeline of your expected cash balance based on upcoming sales and due payments.", icon: "📈" },
                            { title: "Payment Planning", desc: "Know exactly when to pay suppliers and when to collect from customers to maintain a healthy balance.", icon: "🗓️" },
                            { title: "Daily Advisory", desc: "Receive simplified daily summaries and actionable steps to optimize your working capital.", icon: "⚡" }
                        ].map((item, i) => (
                            <BlurFade key={i} delay={0.2 * i} inView>
                                <div className="group p-8 rounded-3xl border border-white/20 bg-white/40 dark:bg-black/20 backdrop-blur-md shadow-xl hover:shadow-2xl transition-all hover:-translate-y-1">
                                    <div className="text-4xl mb-6 bg-white/50 w-16 h-16 rounded-2xl flex items-center justify-center shadow-sm group-hover:scale-110 transition-transform">{item.icon}</div>
                                    <h3 className="text-2xl font-bold mb-3">{item.title}</h3>
                                    <p className="text-muted-foreground leading-relaxed">{item.desc}</p>
                                </div>
                            </BlurFade>
                        ))}
                    </div>
                </section>

                {/* How It Works Section */}
                <section className="px-4 py-20 bg-white/30 dark:bg-black/30 backdrop-blur-lg border-y border-white/10">
                    <div className="max-w-7xl mx-auto">
                        <div className="text-center mb-16">
                            <h2 className="text-3xl md:text-4xl font-bold mb-4">How It Works</h2>
                        </div>
                        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
                            <GlassStep number="1" title="Upload Data" desc="Import your daily sales and expense sheets." />
                            <GlassStep number="2" title="View Forecast" desc="See your projected cash balance." />
                            <GlassStep number="3" title="Check Insights" desc="Review AI-assisted highlights." />
                            <GlassStep number="4" title="Take Action" desc="Adjust payments/collections." />
                        </div>
                    </div>
                </section>

                {/* Footer */}
                <footer className="py-12 text-center text-sm text-muted-foreground bg-background/50 backdrop-blur-md border-t border-white/10">
                    <div className="flex items-center justify-center gap-2 mb-4 font-semibold text-foreground">
                        <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" /></svg>
                        Secure & Private
                    </div>
                    <p className="mb-2">CashPulse designed for MSME operational efficiency.</p>
                    <p>&copy; {new Date().getFullYear()} CashPulse. All rights reserved.</p>
                </footer>
            </div>
        </div>
    );
};

export default LandingPage;

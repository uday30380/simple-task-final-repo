import React from 'react';
import {
  RocketIcon,
  ShieldIcon,
  ZapIcon,
  TargetIcon,
  ActivityIcon,
  UsersIcon,
  ArrowRightIcon
} from './Icons';
import { useNavigate } from 'react-router-dom';

const Why: React.FC = () => {
  const navigate = useNavigate();

  const features = [
    {
      id: 1,
      title: "Gamify Your Life",
      desc: "Turn your daily tasks into a game. Earn XP, level up, and maintain streaks to stay motivated every single day.",
      icon: <ZapIcon size={32} />,
      color: "text-amber-500",
      bg: "bg-amber-500/10",
      border: "border-amber-500/20",
      gradient: "from-amber-500/20 to-orange-500/20",
      delay: 0
    },
    {
      id: 2,
      title: "Community Power",
      desc: "See what others are achieving. Get inspired by testimonials from Higher Officials and peers in your network.",
      icon: <UsersIcon size={32} />,
      color: "text-blue-500",
      bg: "bg-blue-500/10",
      border: "border-blue-500/20",
      gradient: "from-blue-500/20 to-indigo-500/20",
      delay: 100
    },
    {
      id: 3,
      title: "Deep Analytics",
      desc: "Track your habits with our advanced Activity Log and Heatmap. Visualize your productivity trends over time.",
      icon: <ActivityIcon size={32} />,
      color: "text-purple-500",
      bg: "bg-purple-500/10",
      border: "border-purple-500/20",
      gradient: "from-purple-500/20 to-pink-500/20",
      delay: 200
    },
    {
      id: 4,
      title: "Laser Focus",
      desc: "A distraction-free interface designed to help you enter the flow state and crush your goals without clutter.",
      icon: <TargetIcon size={32} />,
      color: "text-emerald-500",
      bg: "bg-emerald-500/10",
      border: "border-emerald-500/20",
      gradient: "from-emerald-500/20 to-teal-500/20",
      delay: 300
    },
    {
      id: 5,
      title: "Secure & Private",
      desc: "Your data is yours. Enterprise-grade security ensures your tasks and personal reflections stay private.",
      icon: <ShieldIcon size={32} />,
      color: "text-slate-700",
      bg: "bg-slate-500/10",
      border: "border-slate-500/20",
      gradient: "from-slate-500/20 to-slate-700/20",
      delay: 400
    },
    {
      id: 6,
      title: "Instant Progress",
      desc: "Feel the rush of checking off tasks. Interactive animations and sound effects make productivity addictive.",
      icon: <RocketIcon size={32} />,
      color: "text-rose-500",
      bg: "bg-rose-500/10",
      border: "border-rose-500/20",
      gradient: "from-rose-500/20 to-red-500/20",
      delay: 500
    }
  ];

  return (
    <div className="min-h-screen w-full bg-[#FAFAFA] relative overflow-hidden flex flex-col items-center">

      {/* Background Ambience */}
      <div className="absolute top-[-10%] left-[-10%] w-[50%] h-[50%] bg-theme-primary/5 blur-[120px] rounded-full pointer-events-none animate-pulse-slow"></div>
      <div className="absolute bottom-[-10%] right-[-10%] w-[50%] h-[50%] bg-theme-accent/5 blur-[120px] rounded-full pointer-events-none animate-pulse-slow" style={{ animationDelay: '2s' }}></div>

      {/* Hero Section */}
      <div className="w-full max-w-7xl mx-auto px-6 py-24 md:py-32 flex flex-col items-center text-center relative z-10">
        <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-white border border-slate-200 shadow-sm mb-8 animate-fade-in-up">
          <span className="relative flex h-3 w-3">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-theme-primary opacity-75"></span>
            <span className="relative inline-flex rounded-full h-3 w-3 bg-theme-primary"></span>
          </span>
          <span className="text-xs font-bold text-slate-600 uppercase tracking-widest">The Future of Productivity</span>
        </div>

        <h1 className="text-5xl md:text-7xl lg:text-8xl font-black text-slate-900 tracking-tight leading-tight mb-8 animate-fade-in-up" style={{ animationDelay: '100ms' }}>
          More Than Just <br className="hidden md:block" />
          <span className="text-transparent bg-clip-text bg-gradient-to-r from-theme-primary to-theme-accent">A To-Do List.</span>
        </h1>

        <p className="text-xl md:text-2xl text-slate-500 max-w-2xl mx-auto leading-relaxed font-medium mb-12 animate-fade-in-up" style={{ animationDelay: '200ms' }}>
          Designed for the ambitious. <span className="text-slate-800 font-bold">Gamified</span>, <span className="text-slate-800 font-bold">Data-Driven</span>, and <span className="text-slate-800 font-bold">Beautifully Simple</span>.
          Experience a workspace that actually makes you want to work.
        </p>

        <button
          onClick={() => navigate('/login')}
          className="group relative px-8 py-4 bg-slate-900 text-white rounded-full font-bold text-lg shadow-xl shadow-slate-900/20 hover:scale-105 hover:shadow-2xl hover:shadow-slate-900/30 transition-all duration-300 animate-fade-in-up overflow-hidden"
          style={{ animationDelay: '300ms' }}
        >
          <div className="absolute inset-0 bg-gradient-to-r from-theme-primary to-theme-accent opacity-0 group-hover:opacity-100 transition-opacity duration-500"></div>
          <span className="relative flex items-center gap-2">
            Get Started Free <ArrowRightIcon size={20} />
          </span>
        </button>
      </div>

      {/* Grid Section */}
      <div className="w-full max-w-7xl mx-auto px-6 pb-32">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 md:gap-8">
          {features.map((feature) => (
            <BentoCard key={feature.id} feature={feature} />
          ))}
        </div>
      </div>

      {/* Bottom CTA */}
      <div className="w-full max-w-7xl mx-auto px-6 pb-24">
        <div className="w-full bg-slate-900 rounded-[3rem] py-24 relative overflow-hidden shadow-2xl shadow-slate-900/20 text-center">
          <div className="absolute inset-0 bg-[url('https://www.transparenttextures.com/patterns/cubes.png')] opacity-5"></div>
          <div className="w-full max-w-4xl mx-auto px-6 relative z-10">
            <h2 className="text-4xl md:text-5xl font-black text-white mb-6">Ready to Level Up?</h2>
            <p className="text-slate-400 text-lg mb-10 max-w-xl mx-auto">Join a community of high-performers who are redefining their daily workflow.</p>
            <button
              onClick={() => navigate('/login')}
              className="px-10 py-4 bg-white text-slate-900 rounded-full font-black text-lg shadow-lg hover:shadow-white/20 hover:scale-105 transition-all duration-300"
            >
              Start Your Journey
            </button>
          </div>
        </div>
      </div>

    </div>
  );
};

const BentoCard: React.FC<{ feature: any }> = ({ feature }) => {
  return (
    <div
      className="group relative bg-white rounded-[2.5rem] p-8 border border-slate-100 shadow-xl shadow-slate-200/50 hover:shadow-2xl hover:shadow-slate-200/80 hover:-translate-y-2 transition-all duration-500 overflow-hidden animate-fade-in-up h-full flex flex-col"
      style={{ animationDelay: `${feature.delay}ms` }}
    >
      {/* Hover Gradient Background */}
      <div className={`absolute inset-0 bg-gradient-to-br ${feature.gradient} opacity-0 group-hover:opacity-100 transition-opacity duration-500`}></div>

      <div className="relative z-10 flex flex-col flex-1">
        <div className={`w-16 h-16 rounded-2xl ${feature.bg} ${feature.color} flex items-center justify-center mb-6 group-hover:scale-110 transition-transform duration-500 shadow-sm`}>
          {feature.icon}
        </div>

        <h3 className="text-2xl font-bold text-slate-800 mb-3 group-hover:text-slate-900 transition-colors">
          {feature.title}
        </h3>

        <p className="text-slate-500 font-medium leading-relaxed group-hover:text-slate-600 transition-colors">
          {feature.desc}
        </p>
      </div>

      {/* Decorative Icon Watermark */}
      <div className={`absolute -bottom-4 -right-4 text-slate-50 opacity-0 group-hover:opacity-100 transition-all duration-500 transform translate-y-4 group-hover:translate-y-0 rotate-[-15deg]`}>
        {React.cloneElement(feature.icon, { size: 120, className: "opacity-10" })}
      </div>
    </div>
  );
};

export default Why;
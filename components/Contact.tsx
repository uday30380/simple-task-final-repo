import React, { useState } from 'react';
import { MailIcon, PhoneIcon, CheckIcon, CopyIcon } from './Icons';
import { useSound } from '../hooks/useSound';
import { db } from '../utils/firebase';
import { collection, addDoc } from 'firebase/firestore';
import Logo from './Logo';

import confetti from 'canvas-confetti';

const Contact: React.FC = () => {
  const { play } = useSound();
  const [copied, setCopied] = useState<string | null>(null);
  const [status, setStatus] = useState<'idle' | 'submitting' | 'success' | 'error'>('idle');

  const handleCopy = (text: string, type: 'email' | 'phone') => {
    navigator.clipboard.writeText(text);
    setCopied(type);
    play('success');
    setTimeout(() => setCopied(null), 2000);
  };

  return (
    <div className="animate-fade-in flex flex-col items-center justify-center min-h-[80vh] px-4 w-full relative overflow-hidden bg-theme-light selection:bg-theme-primary/30">

      {/* Background Ambient Glow */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[800px] bg-theme-primary/5 blur-[120px] rounded-full pointer-events-none -z-10"></div>
      <div className="absolute bottom-0 right-0 w-96 h-96 bg-theme-accent/10 blur-[100px] rounded-full pointer-events-none -z-10 animate-pulse-slow"></div>

      <div className="relative z-10 text-center mb-16 space-y-4 pt-12">
        <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-white/60 border border-white/60 backdrop-blur-md shadow-sm mb-4">
          <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
          <span className="text-[10px] uppercase tracking-widest text-slate-500 font-bold">24/7 Support</span>
        </div>
        <h1 className="text-5xl md:text-6xl font-black text-slate-900 tracking-tight drop-shadow-sm">
          Get in <span className="text-transparent bg-clip-text bg-gradient-to-r from-theme-primary to-theme-accent">Touch</span>
        </h1>
        <p className="text-slate-500 font-medium max-w-md mx-auto leading-relaxed text-lg">
          Have questions or feedback? We're here to help you get the most out of SimpleTasks.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8 w-full max-w-5xl relative z-10 px-4">
        {/* Email Card */}
        <div className="group relative bg-white/70 backdrop-blur-xl border border-white/80 rounded-[2.5rem] p-10 hover:bg-white transition-all duration-500 hover:shadow-2xl hover:shadow-theme-primary/10 hover:-translate-y-1">
          <div className="absolute inset-0 bg-gradient-to-br from-theme-primary/5 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500 rounded-[2.5rem]"></div>

          <div className="relative flex flex-col items-center gap-6">
            <div className="w-16 h-16 flex items-center justify-center bg-gradient-to-br from-theme-primary to-theme-accent rounded-2xl text-white shadow-lg shadow-theme-primary/30 group-hover:scale-110 transition-transform duration-500">
              <MailIcon size={32} />
            </div>

            <div className="text-center space-y-1">
              <h3 className="text-xl font-bold text-slate-900">Email Support</h3>
              <p className="text-sm text-slate-500 font-medium">For general inquiries & feedback</p>
            </div>

            <div
              onClick={() => handleCopy('udaykiranvempati123@gmail.com', 'email')}
              className="w-full flex items-center justify-between gap-4 p-4 bg-slate-50 border border-slate-200 rounded-2xl cursor-pointer hover:border-theme-primary/30 hover:bg-white transition-all group/copy shadow-inner"
              role="button"
            >
              <span className="text-slate-600 font-mono text-sm truncate flex-1 text-center group-hover/copy:text-theme-primary transition-colors font-semibold">
                udaykiranvempati123@gmail.com
              </span>
              <div className="p-2 rounded-xl bg-slate-200 text-slate-500 group-hover/copy:bg-theme-primary group-hover/copy:text-white transition-all">
                {copied === 'email' ? <CheckIcon size={16} /> : <CopyIcon size={16} />}
              </div>
            </div>
          </div>
        </div>

        {/* Phone Card */}
        <div className="group relative bg-white/70 backdrop-blur-xl border border-white/80 rounded-[2.5rem] p-10 hover:bg-white transition-all duration-500 hover:shadow-2xl hover:shadow-theme-primary/10 hover:-translate-y-1">
          <div className="absolute inset-0 bg-gradient-to-br from-theme-accent/5 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500 rounded-[2.5rem]"></div>

          <div className="relative flex flex-col items-center gap-6">
            <div className="w-16 h-16 flex items-center justify-center bg-white border border-slate-100 rounded-2xl text-theme-accent shadow-lg group-hover:scale-110 group-hover:bg-theme-accent group-hover:text-white transition-all duration-500">
              <PhoneIcon size={32} />
            </div>

            <div className="text-center space-y-1">
              <h3 className="text-xl font-bold text-slate-900">Phone Support</h3>
              <p className="text-sm text-slate-500 font-medium">For urgent assistance</p>
            </div>

            <div
              onClick={() => handleCopy('+918185892753', 'phone')}
              className="w-full flex items-center justify-between gap-4 p-4 bg-slate-50 border border-slate-200 rounded-2xl cursor-pointer hover:border-theme-primary/30 hover:bg-white transition-all group/copy shadow-inner"
              role="button"
            >
              <span className="text-slate-600 font-mono text-sm truncate flex-1 text-center group-hover/copy:text-theme-primary transition-colors font-semibold">
                +91 8185892753
              </span>
              <div className="p-2 rounded-xl bg-slate-200 text-slate-500 group-hover/copy:bg-theme-accent group-hover/copy:text-white transition-all">
                {copied === 'phone' ? <CheckIcon size={16} /> : <CopyIcon size={16} />}
              </div>
            </div>
          </div>
        </div>

        {/* Developer Card */}
        <div className="group relative bg-white/70 backdrop-blur-xl border border-white/80 rounded-[2.5rem] p-10 hover:bg-white transition-all duration-500 hover:shadow-2xl hover:shadow-theme-primary/10 hover:-translate-y-1 mx-auto w-full md:max-w-md mt-6 md:mt-0 md:col-span-2 lg:col-span-2">
          <div className="absolute inset-0 bg-gradient-to-br from-indigo-500/5 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500 rounded-[2.5rem]"></div>

          <div className="relative flex flex-col items-center gap-6">
            <div className="w-16 h-16 flex items-center justify-center bg-gradient-to-br from-slate-800 to-slate-900 rounded-2xl text-white shadow-lg shadow-slate-900/30 group-hover:scale-110 transition-transform duration-500">
              <svg xmlns="http://www.w3.org/2000/svg" width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="lucide lucide-code-2"><path d="m18 16 4-4-4-4" /><path d="m6 8-4 4 4 4" /><path d="m14.5 4-5 16" /></svg>
            </div>

            <div className="text-center space-y-1">
              <h3 className="text-xl font-bold text-slate-900">Developer Portfolio</h3>
              <p className="text-sm text-slate-500 font-medium">Meet the creator behind SimpleTasks</p>
            </div>

            <a
              href="https://udaykiranportfolio.web.app/"
              target="_blank"
              rel="noopener noreferrer"
              className="w-full flex items-center justify-center gap-3 p-4 bg-slate-900 text-white rounded-2xl hover:bg-theme-primary transition-all shadow-lg hover:shadow-theme-primary/30 group/link"
            >
              <span className="font-bold">View Portfolio</span>
              <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="lucide lucide-external-link group-hover/link:translate-x-1 group-hover/link:-translate-y-1 transition-transform"><path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6" /><polyline points="15 3 21 3 21 9" /><line x1="10" y1="14" x2="21" y2="3" /></svg>
            </a>
          </div>
        </div>
      </div>

      <div className="mt-16 w-full max-w-3xl bg-white/60 backdrop-blur-xl border border-white/60 rounded-[3rem] p-10 animate-fade-in shadow-xl shadow-slate-200/50">
        {status === 'success' ? (
          <div className="flex flex-col items-center justify-center py-12 space-y-6 text-center animate-scale-in">
            <div className="w-24 h-24 rounded-full bg-green-100 flex items-center justify-center text-green-500 mb-4 animate-bounce-custom">
              <CheckIcon size={48} />
            </div>
            <h3 className="text-3xl font-black text-slate-800">Message Sent!</h3>
            <p className="text-slate-500 font-medium max-w-md text-lg">
              Thank you for reaching out. We've received your message and will get back to you shortly.
            </p>
            <button
              onClick={() => setStatus('idle')}
              className="mt-8 px-8 py-3 bg-slate-900 text-white font-bold rounded-xl hover:bg-theme-primary transition-all hover:scale-105 active:scale-95 shadow-lg hover:shadow-theme-primary/30"
            >
              Send Another Message
            </button>
          </div>
        ) : (
          <>
            <h3 className="text-2xl font-black text-slate-800 mb-8 text-center">Send us a Message</h3>
            <form onSubmit={async (e) => {
              e.preventDefault();
              setStatus('submitting');
              const form = e.target as HTMLFormElement;
              const formData = new FormData(form);
              const data = {
                name: formData.get('name'),
                email: formData.get('email'),
                subject: formData.get('subject'),
                message: formData.get('message'),
                status: 'new',
                createdAt: new Date()
              };

              try {
                await addDoc(collection(db, 'contact_submissions'), data);
                form.reset();
                setStatus('success');
                play('success');
                confetti({
                  particleCount: 150,
                  spread: 70,
                  origin: { y: 0.6 },
                  colors: ['#10B981', '#3B82F6', '#F59E0B']
                });
              } catch (error) {
                console.error("Error sending message:", error);
                setStatus('error');
                alert('Failed to send message. Please try again.');
              }
            }} className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-2">
                  <label className="text-xs font-bold uppercase tracking-widest text-slate-500 ml-4">Name</label>
                  <input required name="name" type="text" placeholder="John Doe" autoComplete="name" className="w-full bg-white border-2 border-slate-100 rounded-2xl px-6 py-4 text-slate-800 focus:outline-none focus:border-theme-primary/50 focus:ring-4 focus:ring-theme-primary/10 transition-all font-bold placeholder-slate-300" />
                </div>
                <div className="space-y-2">
                  <label className="text-xs font-bold uppercase tracking-widest text-slate-500 ml-4">Email</label>
                  <input required name="email" type="email" placeholder="john@example.com" autoComplete="email" className="w-full bg-white border-2 border-slate-100 rounded-2xl px-6 py-4 text-slate-800 focus:outline-none focus:border-theme-primary/50 focus:ring-4 focus:ring-theme-primary/10 transition-all font-bold placeholder-slate-300" />
                </div>
              </div>
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <label className="text-xs font-bold uppercase tracking-widest text-slate-500 ml-4">Subject</label>
                  <button
                    type="button"
                    onClick={() => {
                      const subjects = [
                        "Collaboration Proposal",
                        "Feedback on SimpleTasks",
                        "Bug Report: [Description]",
                        "Feature Request: [Idea]",
                        "Urgent Assistance Needed",
                        "Question about [Topic]"
                      ];
                      const randomSubject = subjects[Math.floor(Math.random() * subjects.length)];
                      const subjectInput = document.querySelector('input[name="subject"]') as HTMLInputElement;
                      if (subjectInput) {
                        subjectInput.value = randomSubject;
                        subjectInput.focus();
                      }
                    }}
                    className="text-[10px] font-bold text-theme-primary hover:underline flex items-center gap-1 mr-4"
                  >
                    <svg xmlns="http://www.w3.org/2000/svg" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="lucide lucide-wand-2"><path d="m21.64 3.64-1.28-1.28a1.21 1.21 0 0 0-1.72 0L2.36 18.64a1.21 1.21 0 0 0 0 1.72l1.28 1.28a1.2 1.2 0 0 0 1.72 0L21.64 5.36a1.2 1.2 0 0 0 0-1.72Z" /><path d="m14 7 3 3" /><path d="M5 6v4" /><path d="M19 14v4" /><path d="M10 2v2" /><path d="M7 8H3" /><path d="M21 16h-4" /><path d="M11 3H9" /></svg>
                    Magic Subject
                  </button>
                </div>
                <input required name="subject" type="text" placeholder="How can we help?" autoComplete="off" className="w-full bg-white border-2 border-slate-100 rounded-2xl px-6 py-4 text-slate-800 focus:outline-none focus:border-theme-primary/50 focus:ring-4 focus:ring-theme-primary/10 transition-all font-bold placeholder-slate-300" />
              </div>
              <div className="space-y-2">
                <label className="text-xs font-bold uppercase tracking-widest text-slate-500 ml-4">Message</label>
                <textarea required name="message" rows={4} placeholder="Type your message here..." className="w-full bg-white border-2 border-slate-100 rounded-2xl px-6 py-4 text-slate-800 focus:outline-none focus:border-theme-primary/50 focus:ring-4 focus:ring-theme-primary/10 transition-all font-medium placeholder-slate-300 resize-none"></textarea>
              </div>
              <button
                type="submit"
                disabled={status === 'submitting'}
                className="w-full py-4 bg-slate-900 hover:bg-theme-primary text-white font-black rounded-2xl transition-all shadow-xl hover:shadow-theme-primary/30 hover:-translate-y-1 text-lg flex items-center justify-center gap-2 disabled:opacity-70 disabled:cursor-not-allowed disabled:hover:translate-y-0"
              >
                {status === 'submitting' ? (
                  <>
                    <span className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                    Sending...
                  </>
                ) : (
                  'Send Message'
                )}
              </button>
            </form>
          </>
        )}
      </div>

      <div className="my-16 text-center animate-fade-in flex flex-col items-center gap-3 opacity-60 hover:opacity-100 transition-opacity duration-500">
        <Logo size="small" showText={false} animated={true} />
        <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">
          KL UNIVERSITY
        </p>
      </div>
    </div >
  );
};

export default Contact;
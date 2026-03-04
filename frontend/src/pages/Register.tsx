import { useState, useEffect } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Link, useNavigate } from "react-router-dom";
import { Sparkles, Mail, Lock, User, CheckCircle2, ArrowRight } from "lucide-react";
import { registerSchema } from "../utils/validation";
import type { RegisterData } from "../types";
import { useAuthStore } from "../store/authStore";
import { Button } from "../components/ui/Button";
import { AuthInput } from "../components/ui/AuthInput";
import { motion, AnimatePresence } from "framer-motion";

export const Register = () => {
  const navigate = useNavigate();
  const { register: registerUser, isLoading } = useAuthStore();
  const [centerError, setCenterError] = useState<string | null>(null);
  const [isShaking, setIsShaking] = useState(false);

  const { register, handleSubmit, watch, formState: { errors } } = useForm<RegisterData>({
    resolver: zodResolver(registerSchema),
    mode: "onChange"
  });

  const watchAllFields = watch();
  const passwordValue = watchAllFields.password || "";
  
  const calculateStrength = (pass: string) => {
    let score = 0;
    if (pass.length > 7) score++;
    if (/[A-Z]/.test(pass) && /[0-9]/.test(pass)) score++;
    if (/[^A-Za-z0-9]/.test(pass)) score++;
    return score;
  };

  const strength = calculateStrength(passwordValue);

  useEffect(() => {
    if (centerError) setCenterError(null);
  }, [watchAllFields.email, watchAllFields.password, watchAllFields.name, watchAllFields.confirmPassword]);

  useEffect(() => {
    if (centerError) {
      const timer = setTimeout(() => setCenterError(null), 3000);
      return () => clearTimeout(timer);
    }
  }, [centerError]);

  const onSubmit = async (data: RegisterData) => {
    setCenterError(null);
    try {
      await registerUser(data);
      navigate("/dashboard");
    } catch (error: any) {
      const msg = error.response?.data?.error?.message || error.response?.data?.message || "Registration failed";
      setCenterError(msg);
      setIsShaking(true);
      setTimeout(() => setIsShaking(false), 500); 
    }
  };

  return (
    <div className="min-h-screen flex bg-slate-50 overflow-hidden font-sans">
      
      {/* LEFT SIDE - Deep Midnight Brand Section */}
      <div className="hidden lg:flex lg:w-1/2 relative flex-col justify-between p-16 bg-slate-950 overflow-hidden">
        
        {/* Animated Background Mesh */}
        <div className="absolute inset-0 z-0">
          <motion.div 
            animate={{ 
              scale: [1, 1.2, 1],
              opacity: [0.3, 0.4, 0.3],
            }}
            transition={{ duration: 15, repeat: Infinity, ease: "easeInOut" }}
            className="absolute -top-[10%] -left-[20%] w-[900px] h-[900px] rounded-full bg-blue-600/20 blur-[130px]"
          />
          <motion.div 
            animate={{ 
              scale: [1, 1.25, 1],
              opacity: [0.2, 0.3, 0.2],
            }}
            transition={{ duration: 18, repeat: Infinity, ease: "easeInOut", delay: 1 }}
            className="absolute -bottom-[20%] -right-[10%] w-[800px] h-[800px] rounded-full bg-indigo-600/20 blur-[140px]"
          />
        </div>

        {/* Logo */}
        <div className="relative z-10 flex items-center gap-3">
          <div className="bg-blue-600 p-2 rounded-xl shadow-lg shadow-blue-500/30">
            <Sparkles className="w-6 h-6 text-white" />
          </div>
          <span className="text-xl font-bold text-white tracking-tight">POSTERLY</span>
        </div>

        {/* Content Area */}
        <div className="relative z-10 space-y-8 my-auto">
           <motion.div 
             initial={{ opacity: 0, scale: 0.95 }}
             animate={{ opacity: 1, scale: 1 }}
             transition={{ duration: 0.5 }}
             className="inline-flex items-center gap-2 px-3 py-1 bg-white/5 border border-white/10 rounded-full backdrop-blur-sm"
           >
             <span className="w-2 h-2 rounded-full bg-blue-500 animate-pulse" />
             <span className="text-xs font-bold text-slate-300 uppercase tracking-widest">Early Access Beta</span>
           </motion.div>

           <motion.h1 
             initial={{ opacity: 0, y: 30 }}
             animate={{ opacity: 1, y: 0 }}
             transition={{ duration: 0.7, delay: 0.1 }}
             className="text-6xl font-extrabold text-white tracking-tight leading-[1.05]"
           >
             Start Your <br/>
             <span className="text-blue-500 underline decoration-blue-500/20 underline-offset-8">Creative Empire.</span>
           </motion.h1>
           
           <motion.p 
             initial={{ opacity: 0, y: 30 }}
             animate={{ opacity: 1, y: 0 }}
             transition={{ duration: 0.7, delay: 0.2 }}
             className="text-xl text-slate-400 max-w-lg leading-relaxed"
           >
             Empower your vision with our suite of generative design tools. Professional assets for marketing, social, and print.
           </motion.p>

           <motion.div 
             initial={{ opacity: 0, y: 30 }}
             animate={{ opacity: 1, y: 0 }}
             transition={{ duration: 0.7, delay: 0.3 }}
             className="grid grid-cols-2 gap-x-12 gap-y-6 pt-6"
           >
             {[
               "Unlimited Exports",
               "Custom GPT Brander",
               "Instant Previews",
               "Cloud Library"
             ].map((feature, i) => (
               <div key={i} className="flex items-center gap-3 text-slate-300">
                  <div className="flex-shrink-0 w-5 h-5 rounded bg-blue-600/20 border border-blue-500/30 flex items-center justify-center font-bold">
                    <CheckCircle2 className="w-3 h-3 text-blue-500" />
                  </div>
                  <span className="font-bold text-sm text-slate-200">{feature}</span>
               </div>
             ))}
           </motion.div>
        </div>

        {/* Bottom Stats */}
        <div className="relative z-10 flex gap-12 pt-12 border-t border-white/5 mt-auto">
           <div>
              <p className="text-3xl font-black text-white">50k+</p>
              <p className="text-xs font-bold text-slate-500 uppercase tracking-widest">Posters Created</p>
           </div>
           <div>
              <p className="text-3xl font-black text-white">99.9%</p>
              <p className="text-xs font-bold text-slate-500 uppercase tracking-widest">AI Accuracy</p>
           </div>
        </div>
        
        <div className="relative z-10 pt-4 border-t border-white/5">
          <p className="text-xs font-bold text-slate-500 uppercase tracking-widest">© 2026 POSTERLY AI</p>
        </div>
      </div>


      {/* RIGHT SIDE - Auth Form Area */}
      <div className="w-full lg:w-1/2 flex items-center justify-center p-8 sm:p-12 relative overflow-y-auto bg-white lg:bg-transparent">
        <motion.div 
          initial={{ opacity: 0, x: 20 }}
          animate={{ 
            opacity: 1, 
            x: isShaking ? [-8, 8, -6, 6, -4, 4, 0] : 0 
          }}
          transition={{ duration: 0.5, ease: "easeOut" }}
          className="w-full max-w-[420px]"
        >
          {/* Header Mobile Only */}
          <div className="lg:hidden flex items-center gap-3 mb-10">
            <div className="bg-blue-600 p-2 rounded-xl shadow-lg shadow-blue-500/20">
              <Sparkles className="w-6 h-6 text-white" />
            </div>
            <span className="text-xl font-bold text-slate-950 tracking-tight">POSTERLY</span>
          </div>

          <div className="mb-10">
            <h2 className="text-4xl font-extrabold text-slate-950 tracking-tight mb-3">
              Get Started
            </h2>
            <p className="text-base font-medium text-slate-500 leading-relaxed">
              Already have an account? <Link to="/login" className="text-blue-600 font-bold hover:underline underline-offset-4">Log in here</Link>
            </p>
          </div>

          <form className="space-y-4" onSubmit={handleSubmit(onSubmit)}>
            <div className="space-y-4">
              <AuthInput
                label="Full Name"
                type="text"
                placeholder="John Doe"
                icon={<User className="h-5 w-5" />}
                error={errors.name?.message}
                isValid={!errors.name && watchAllFields.name?.length > 1}
                {...register("name")}
              />
              
              <AuthInput
                label="Email address"
                type="email"
                placeholder="you@example.com"
                icon={<Mail className="h-5 w-5" />}
                error={errors.email?.message}
                isValid={!errors.email && watchAllFields.email?.includes('@')}
                {...register("email")}
              />
              
              <div className="space-y-1.5">
                <AuthInput
                  label="Password"
                  type="password"
                  placeholder="••••••••"
                  icon={<Lock className="h-5 w-5" />}
                  error={errors.password?.message}
                  isValid={!errors.password && strength > 1}
                  {...register("password")}
                />
                
                {/* Strength Meter */}
                <div className="flex gap-1.5 h-1.5 px-1.5">
                  <div className={`flex-1 rounded-full transition-color duration-300 ${passwordValue ? (strength >= 1 ? 'bg-orange-500' : 'bg-red-500') : 'bg-slate-100'}`} />
                  <div className={`flex-1 rounded-full transition-color duration-300 ${passwordValue ? (strength >= 2 ? 'bg-blue-500' : 'bg-slate-100') : 'bg-slate-100'}`} />
                  <div className={`flex-1 rounded-full transition-color duration-300 ${passwordValue ? (strength >= 3 ? 'bg-green-500' : 'bg-slate-100') : 'bg-slate-100'}`} />
                </div>
              </div>

              <AuthInput
                label="Confirm Password"
                type="password"
                placeholder="••••••••"
                icon={<Lock className="h-5 w-5" />}
                error={errors.confirmPassword?.message}
                isValid={!errors.confirmPassword && !!watchAllFields.confirmPassword && watchAllFields.confirmPassword === watchAllFields.password}
                {...register("confirmPassword")}
              />
            </div>

            <div className="py-4">
               <p className="text-xs text-slate-500 font-medium leading-relaxed">
                 By creating an account, you agree to our <a href="#" className="font-bold text-slate-900 border-b border-slate-200">Terms of Service</a> and <a href="#" className="font-bold text-slate-900 border-b border-slate-200">Privacy Policy</a>.
               </p>
            </div>

            {/* Central Error Animation */}
            <div className="min-h-[32px] overflow-hidden flex items-center justify-center">
              <AnimatePresence mode="wait">
                {centerError && (
                  <motion.div
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -10 }}
                    className="text-sm font-bold text-red-600 bg-red-50 px-5 py-2 rounded-xl border border-red-100 flex items-center gap-2"
                  >
                    <div className="w-1.5 h-1.5 rounded-full bg-red-600 animate-pulse" />
                    {centerError}
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            <Button
              type="submit"
              className="w-full h-[58px] rounded-2xl text-lg font-bold bg-slate-950 hover:bg-slate-900 text-white shadow-xl shadow-slate-950/10 transition-all hover:scale-[1.01] active:scale-[0.98] mt-2 group overflow-hidden relative"
              isLoading={isLoading}
            >
              <span className="flex items-center justify-center gap-2">
                Create Account
                <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
              </span>
            </Button>

            <div className="relative py-8">
               <div className="absolute inset-0 flex items-center"><div className="w-full border-t border-slate-200"></div></div>
               <div className="relative flex justify-center text-xs uppercase font-bold tracking-widest text-slate-400"><span className="bg-white lg:bg-slate-50 px-4">Or sign up with</span></div>
            </div>

            <button type="button" className="flex items-center justify-center gap-3 w-full h-14 bg-white border border-slate-200 rounded-2xl font-bold text-slate-700 hover:bg-slate-50 hover:border-slate-300 transition-all shadow-sm">
                <svg className="w-5 h-5" viewBox="0 0 24 24">
                  <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4" />
                  <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853" />
                  <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" fill="#FBBC05" />
                  <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335" />
                </svg>
                Sign up with Google
            </button>
          </form>
        </motion.div>
      </div>

    </div>
  );
};

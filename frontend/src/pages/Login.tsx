import { useState, useEffect } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Link, useNavigate, useLocation } from "react-router-dom";
import { Sparkles, Mail, Lock, ArrowRight, CheckCircle2 } from "lucide-react";
import { loginSchema } from "../utils/validation";
import type { LoginData } from "../types";
import { useAuthStore } from "../store/authStore";
import { Button } from "../components/ui/Button";
import { AuthInput } from "../components/ui/AuthInput";
import { motion, AnimatePresence } from "framer-motion";

export const Login = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { login, isLoading } = useAuthStore();
  const [centerError, setCenterError] = useState<string | null>(null);
  const [isShaking, setIsShaking] = useState(false);

  const from = location.state?.from?.pathname || "/dashboard";

  const { register, handleSubmit, watch, formState: { errors } } = useForm<LoginData>({
    resolver: zodResolver(loginSchema),
    mode: "onChange"
  });

  const watchAllFields = watch();

  useEffect(() => {
    if (centerError) setCenterError(null);
  }, [watchAllFields.email, watchAllFields.password]);

  useEffect(() => {
    if (centerError) {
      const timer = setTimeout(() => setCenterError(null), 3000);
      return () => clearTimeout(timer);
    }
  }, [centerError]);

  const onSubmit = async (data: LoginData) => {
    setCenterError(null);
    try {
      await login(data);
      navigate(from, { replace: true });
    } catch (error: any) {
      const msg = error.response?.data?.error?.message || error.response?.data?.message || "Incorrect email or password";
      setCenterError(msg);
      setIsShaking(true);
      setTimeout(() => setIsShaking(false), 500);
    }
  };

  return (
    <div className="min-h-screen flex bg-slate-50 overflow-hidden font-sans">
      
      {/* LEFT SIDE - Deep Indigo Brand Section */}
      <div className="hidden lg:flex lg:w-1/2 relative flex-col justify-between p-16 bg-slate-950 overflow-hidden">
        
        {/* Animated Background Mesh */}
        <div className="absolute inset-0 z-0">
          <motion.div 
            animate={{ 
              scale: [1, 1.1, 1],
              opacity: [0.3, 0.4, 0.3],
            }}
            transition={{ duration: 10, repeat: Infinity, ease: "easeInOut" }}
            className="absolute -top-[20%] -left-[10%] w-[800px] h-[800px] rounded-full bg-blue-600/20 blur-[120px]"
          />
          <motion.div 
            animate={{ 
              scale: [1, 1.15, 1],
              opacity: [0.2, 0.3, 0.2],
            }}
            transition={{ duration: 12, repeat: Infinity, ease: "easeInOut", delay: 2 }}
            className="absolute -bottom-[20%] -right-[10%] w-[800px] h-[800px] rounded-full bg-indigo-600/20 blur-[120px]"
          />
        </div>

        {/* Logo */}
        <div className="relative z-10 flex items-center gap-3">
          <div className="bg-blue-600 p-2 rounded-xl shadow-lg shadow-blue-500/20">
            <Sparkles className="w-6 h-6 text-white" />
          </div>
          <span className="text-xl font-bold text-white tracking-tight">POSTERLY</span>
        </div>

        {/* Content Area */}
        <div className="relative z-10 space-y-8">
           <motion.h1 
             initial={{ opacity: 0, y: 20 }}
             animate={{ opacity: 1, y: 0 }}
             transition={{ duration: 0.6, delay: 0.2 }}
             className="text-5xl font-extrabold text-white tracking-tight leading-[1.1]"
           >
             Professional AI Design <br/>
             <span className="text-blue-500">at Warp Speed.</span>
           </motion.h1>
           
           <motion.p 
             initial={{ opacity: 0, y: 20 }}
             animate={{ opacity: 1, y: 0 }}
             transition={{ duration: 0.6, delay: 0.3 }}
             className="text-lg text-slate-400 max-w-lg leading-relaxed"
           >
             Scale your visual marketing with intelligent layouts, automated branding, and high-fidelity generation in seconds.
           </motion.p>

           <motion.div 
             initial={{ opacity: 0, y: 20 }}
             animate={{ opacity: 1, y: 0 }}
             transition={{ duration: 0.6, delay: 0.4 }}
             className="flex flex-col gap-4"
           >
             {[
               "Automated Pixel-Perfect Layouts",
               "Native High-Res Vector Exports",
               "Dynamic AI Content Prediction"
             ].map((feature, i) => (
               <div key={i} className="flex items-center gap-3 text-slate-300">
                  <div className="flex-shrink-0 w-6 h-6 rounded-full bg-blue-500/10 flex items-center justify-center border border-blue-500/20 font-bold">
                    <CheckCircle2 className="w-4 h-4 text-blue-500" />
                  </div>
                  <span className="font-medium">{feature}</span>
               </div>
             ))}
           </motion.div>
        </div>

        {/* Bottom Footer Section */}
        <div className="relative z-10 flex items-center justify-between py-4 border-t border-slate-900/50">
          <p className="text-sm text-slate-500">© 2026 POSTERLY. All rights reserved.</p>
          <div className="flex gap-6">
             <a href="#" className="text-xs font-semibold text-slate-500 uppercase tracking-widest hover:text-white transition-colors">Privacy</a>
             <a href="#" className="text-xs font-semibold text-slate-500 uppercase tracking-widest hover:text-white transition-colors">Terms</a>
          </div>
        </div>
      </div>

      {/* RIGHT SIDE - Auth Form Area */}
      <div className="w-full lg:w-1/2 flex items-center justify-center p-8 sm:p-12 relative overflow-y-auto">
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
              Sign in
            </h2>
            <p className="text-base font-medium text-slate-500 leading-relaxed">
              New to the platform? <Link to="/register" className="text-blue-600 font-bold hover:underline underline-offset-4">Create an account</Link>
            </p>
          </div>

          <form className="space-y-4" onSubmit={handleSubmit(onSubmit)}>
            <div className="space-y-4">
              <AuthInput
                label="Email address"
                type="email"
                icon={<Mail className="h-5 w-5" />}
                error={errors.email?.message}
                {...register("email")}
              />
              
              <div className="space-y-2">
                <AuthInput
                  label="Password"
                  type="password"
                  icon={<Lock className="h-5 w-5" />}
                  error={errors.password?.message}
                  {...register("password")}
                />
                <div className="flex justify-end">
                   <a href="#" className="text-sm font-bold text-blue-600 hover:text-blue-700 transition-colors">Forgot password?</a>
                </div>
              </div>
            </div>

            <div className="mt-2 py-4">
               <div className="flex items-center gap-3">
                  <input type="checkbox" id="remember" className="w-4 h-4 rounded border-slate-300 text-blue-600 focus:ring-blue-500 cursor-pointer" />
                  <label htmlFor="remember" className="text-sm font-semibold text-slate-600 cursor-pointer select-none">Remember this device for 30 days</label>
               </div>
            </div>

            {/* Central Error Animated Display */}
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
                Sign in to Dashboard
                <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
              </span>
            </Button>

            {/* Social Divider */}
            <div className="relative py-8">
               <div className="absolute inset-0 flex items-center"><div className="w-full border-t border-slate-200"></div></div>
               <div className="relative flex justify-center text-xs uppercase font-bold tracking-widest text-slate-400"><span className="bg-slate-50 px-4">Or continue with</span></div>
            </div>

            <div className="grid grid-cols-1 gap-4">
               <button type="button" className="flex items-center justify-center gap-3 w-full h-14 bg-white border border-slate-200 rounded-2xl font-bold text-slate-700 hover:bg-slate-50 hover:border-slate-300 transition-all shadow-sm">
                  <svg className="w-5 h-5" viewBox="0 0 24 24">
                    <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4" />
                    <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853" />
                    <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" fill="#FBBC05" />
                    <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335" />
                  </svg>
                  Sign in with Google
               </button>
            </div>
          </form>
        </motion.div>
      </div>

    </div>
  );
};

import React from 'react';
import { motion } from 'framer-motion';
import { BrandLogo } from './BrandLogo';

export const LoadingScreen: React.FC = () => {
  return (
    <div className="min-h-screen bg-stone-50 flex flex-col items-center justify-center px-6">
      <motion.div
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4 }}
        className="flex flex-col items-center gap-5"
      >
        <BrandLogo size="lg" />
        <div className="w-48 h-1 rounded-full bg-stone-200 overflow-hidden">
          <motion.div
            className="h-full bg-gradient-to-r from-brass-500 via-navy-800 to-brass-500 rounded-full"
            initial={{ x: '-100%' }}
            animate={{ x: '100%' }}
            transition={{ repeat: Infinity, duration: 1.2, ease: 'easeInOut' }}
          />
        </div>
        <p className="text-xs uppercase tracking-[0.22em] text-navy-500 font-medium">
          Preparing your stay experience
        </p>
      </motion.div>
    </div>
  );
};

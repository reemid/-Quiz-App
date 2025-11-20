import { motion } from 'framer-motion';
import { formatTime } from '../../utils/helpers';

interface TimerProps {
  timeLeft: number;
}

export default function Timer({ timeLeft }: TimerProps) {
  // Different visual states based on time remaining
  const isLowTime = timeLeft <= 10; // warning state
  const isCritical = timeLeft <= 5; // danger state - pulse animation

  return (
    <motion.div
      animate={isCritical ? { scale: [1, 1.1, 1] } : {}}
      transition={{ duration: 0.5, repeat: isCritical ? Infinity : 0 }}
      className={`flex items-center justify-center gap-2 px-4 py-2 rounded-lg font-mono text-lg font-bold transition-all backdrop-blur-sm border ${
        isCritical
          ? 'bg-red-500/90 text-white animate-pulse border-red-400/50 shadow-2xl shadow-red-500/50'
          : isLowTime
          ? 'bg-yellow-500/90 text-white border-yellow-400/50 shadow-lg shadow-yellow-500/30'
          : 'bg-blue-500/90 text-white border-blue-400/50 shadow-lg shadow-blue-500/30'
      }`}
    >
      <span>⏱️</span>
      <span>{formatTime(timeLeft)}</span>
    </motion.div>
  );
}



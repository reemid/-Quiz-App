import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { FaVolumeUp, FaVolumeMute } from 'react-icons/fa';
import { isSoundsEnabled, toggleSounds } from '../../utils/sounds';

export default function SoundToggle() {
  const [enabled, setEnabled] = useState(isSoundsEnabled());

  useEffect(() => {
    setEnabled(isSoundsEnabled());
  }, []);

  const handleToggle = () => {
    const newState = !enabled;
    setEnabled(newState);
    toggleSounds(newState);
  };

  return (
    <motion.button
      whileHover={{ scale: 1.1 }}
      whileTap={{ scale: 0.9 }}
      onClick={handleToggle}
      className="fixed bottom-4 right-4 z-50 p-3 bg-white dark:bg-gray-800 rounded-full shadow-lg hover:shadow-xl transition-all border border-gray-200 dark:border-gray-700"
      aria-label="Toggle sounds"
    >
      {enabled ? (
        <FaVolumeUp className="text-blue-500 text-xl" />
      ) : (
        <FaVolumeMute className="text-gray-500 text-xl" />
      )}
    </motion.button>
  );
}


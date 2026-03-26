'use client';

import { useState, useEffect, useRef } from 'react';
import { useStore } from '@/store/store';
import { userData } from '@/data/userData';
import { CONTACT_START } from '@/constants/sections';
import { motion, AnimatePresence } from 'framer-motion';

const PANEL_TRANSITION = { duration: 1.2, ease: [0.22, 1, 0.36, 1] };
const PREVIOUS_UI_EXIT_MS = 420;

const contactListVariants = {
  hidden: { opacity: 0 },
  visible: (i) => ({
    opacity: 1,
    transition: { delay: 0.15 + i * 0.08, duration: 0.4, ease: [0.22, 1, 0.36, 1] },
  }),
};

export default function ContactOverlay() {
  const section = useStore((s) => s.section);
  const masterProgress = useStore((s) => s.masterProgress);
  const isInContact = section === 'contact' || masterProgress >= CONTACT_START;
  const [show, setShow] = useState(false);
  const timeoutRef = useRef(null);

  useEffect(() => {
    if (isInContact) {
      timeoutRef.current = window.setTimeout(() => setShow(true), PREVIOUS_UI_EXIT_MS);
      return () => {
        if (timeoutRef.current) clearTimeout(timeoutRef.current);
      };
    } else {
      if (timeoutRef.current) clearTimeout(timeoutRef.current);
      timeoutRef.current = null;
      setShow(false);
    }
  }, [isInContact]);

  return (
    <AnimatePresence>
      {show && (
        <motion.div
          className="fixed inset-0 z-10 flex items-center justify-center pointer-events-none"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
          aria-hidden
        >
          <motion.div
            className="glass-contact section-contact contact-content-visible pointer-events-auto"
            initial={{ opacity: 0, y: 80, scale: 0.8 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 40, scale: 0.8 }}
            transition={PANEL_TRANSITION}
            style={{ maxWidth: 340 }}
          >
            <motion.h2
              className="font-display contact-title"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.2, duration: 0.4 }}
            >
              Contact
            </motion.h2>
            <div className="contact-list">
              <motion.div
                className="contact-row"
                custom={0}
                variants={contactListVariants}
                initial="hidden"
                animate="visible"
              >
                <span className="contact-icon" aria-hidden>📞</span>
                <p className="contact-text">+{userData.phone}</p>
              </motion.div>
              <motion.div
                className="contact-row"
                custom={1}
                variants={contactListVariants}
                initial="hidden"
                animate="visible"
              >
                <span className="contact-icon" aria-hidden>✉️</span>
                <a className="contact-link" href={`mailto:${userData.email}`}>
                  {userData.email}
                </a>
              </motion.div>
              <motion.div
                className="contact-socials"
                custom={2}
                variants={contactListVariants}
                initial="hidden"
                animate="visible"
              >
                {userData.socials.map(({ label, url }) => (
                  <a
                    key={label}
                    href={url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="contact-link contact-social-link"
                  >
                    <span className="contact-icon" aria-hidden>🔗</span>
                    <span className="contact-social-label">{label}</span>
                  </a>
                ))}
              </motion.div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

"use client";

import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { useEffect, useState } from "react";
import { LogoMark } from "./Logo";

export function AppLoader() {
  const [visible, setVisible] = useState(true);
  const reduceMotion = useReducedMotion();
  useEffect(() => {
    if (sessionStorage.getItem("edgeos:loaded")) { setVisible(false); return; }
    const timer = window.setTimeout(() => {
      setVisible(false);
      sessionStorage.setItem("edgeos:loaded", "1");
    }, reduceMotion ? 250 : 1250);
    return () => window.clearTimeout(timer);
  }, [reduceMotion]);

  return (
    <AnimatePresence>
      {visible && (
        <motion.div className="fixed inset-0 z-[200] overflow-hidden bg-[#060807]" initial={{ opacity: 1 }} exit={{ opacity: 0, transition: { duration: .45 } }} aria-label="Loading EdgeOS">
          <div className="absolute inset-0 opacity-45 blur-[18px]">
            <div className="mx-auto flex h-full max-w-[1180px] gap-5 p-6">
              <div className="hidden w-[210px] shrink-0 border-r border-white/5 pr-5 sm:block">
                <div className="h-8 w-28 rounded-lg bg-white/[.07]" />
                <div className="mt-10 space-y-3">{[76, 90, 68, 84, 62, 79].map((width, index) => <div key={index} className="h-9 rounded-lg bg-white/[.055]" style={{ width: `${width}%` }} />)}</div>
              </div>
              <div className="flex-1">
                <div className="flex justify-between"><div className="h-8 w-44 rounded-lg bg-white/[.06]" /><div className="h-8 w-24 rounded-lg bg-white/[.06]" /></div>
                <div className="mt-8 h-12 w-64 max-w-full rounded-lg bg-white/[.055]" />
                <div className="mt-7 grid grid-cols-2 gap-3 md:grid-cols-4">{[0,1,2,3].map((item) => <div key={item} className="h-24 rounded-xl bg-white/[.055]" />)}</div>
                <div className="mt-4 h-[42vh] rounded-xl bg-white/[.05]" />
              </div>
            </div>
          </div>
          <div className="absolute inset-0 bg-[#060807]/45 backdrop-blur-[18px]" />
          <div className="absolute inset-0 grid place-items-center">
            <div className="relative grid h-40 w-40 place-items-center">
              {[0,1,2].map((ring) => <motion.div key={ring} className="absolute inset-0" style={{ scale: 1 + ring * .28 }} animate={reduceMotion ? {} : { opacity: [.12,.3,.12], rotate: ring % 2 ? -3 : 3 }} transition={{ duration: 2.2 + ring * .4, repeat: Infinity }}><LogoMark size={160} className="h-full w-full text-[#b9ed7c]/40" /></motion.div>)}
              <motion.div initial={{ opacity: 0, scale: .82 }} animate={{ opacity: 1, scale: 1 }} transition={{ duration: .5 }}><LogoMark size={62} className="text-[#b9ed7c] drop-shadow-[0_0_24px_rgba(185,237,124,.25)]" /></motion.div>
            </div>
            <motion.div className="absolute mt-56 text-center" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: .2 }}>
              <div className="text-sm font-medium tracking-[.16em] text-white/90">EDGE<span className="text-[#b9ed7c]">OS</span></div>
              <div className="mt-2 text-[10px] uppercase tracking-[.16em] text-white/35">Opening the research record</div>
              <div className="mx-auto mt-4 h-px w-28 overflow-hidden bg-white/10"><motion.div className="h-full bg-[#b9ed7c]" initial={{ width: 0 }} animate={{ width: "100%" }} transition={{ duration: reduceMotion ? .1 : 1 }} /></div>
            </motion.div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

import React, { useEffect, useState } from 'react';

const cx = (...classes: Array<string | false | null | undefined>) => classes.filter(Boolean).join(' ');

const AuroraBackground = () => {
  const [phase, setPhase] = useState(0);

  useEffect(() => {
    const id = setInterval(() => {
      setPhase((p) => (p + 1) % 4);
    }, 4000);
    return () => clearInterval(id);
  }, []);

  const a = ['top-10 left-10', 'top-20 left-40', 'top-32 left-16', 'top-16 left-56'];
  const b = ['bottom-10 right-10', 'bottom-20 right-40', 'bottom-32 right-16', 'bottom-16 right-56'];
  const c = ['top-24 right-20', 'top-10 right-40', 'top-40 right-10', 'top-32 right-56'];
  const d = ['bottom-24 left-20', 'bottom-10 left-40', 'bottom-40 left-10', 'bottom-32 left-56'];

  return (
    <div className='fixed inset-0 -z-10 overflow-hidden'>
      <div className='absolute inset-0 bg-gradient-to-br from-slate-900 via-indigo-900 to-black' />
      <div className={cx('absolute', a[phase], 'w-80 h-80 rounded-full bg-gradient-to-br from-fuchsia-500 to-cyan-500 opacity-40 blur-3xl transition-all duration-700 ease-in-out')} />
      <div className={cx('absolute', b[phase], 'w-96 h-96 rounded-full bg-gradient-to-br from-purple-500 to-emerald-500 opacity-40 blur-3xl transition-all duration-700 ease-in-out')} />
      <div className={cx('absolute', c[phase], 'w-72 h-72 rounded-full bg-gradient-to-br from-sky-500 to-blue-700 opacity-40 blur-3xl transition-all duration-700 ease-in-out')} />
      <div className={cx('absolute', d[phase], 'w-64 h-64 rounded-full bg-gradient-to-br from-amber-500 to-rose-500 opacity-40 blur-3xl transition-all duration-700 ease-in-out')} />
      <div className='absolute inset-0 bg-gradient-to-b from-transparent via-black/20 to-black/40' />
    </div>
  );
};

export default AuroraBackground;

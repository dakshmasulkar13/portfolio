import { useEffect } from 'react';
import { initSmoothScroll, ScrollTrigger } from './lib/motion';
import Cursor from './components/Cursor';
import Progress from './components/Progress';
import Nav from './components/Nav';
import Hero from './components/Hero';
import Portrait from './components/Portrait';
import About from './components/About';
import Skills from './components/Skills';
import Projects from './components/Projects';
import Education from './components/Education';
import Contact from './components/Contact';

export default function App() {
  useEffect(() => {
    const stop = initSmoothScroll();
    const refresh = () => ScrollTrigger.refresh();
    // Fonts and media change layout; recompute pinned distances once they settle.
    document.fonts?.ready.then(refresh);
    window.addEventListener('load', refresh);
    return () => {
      stop();
      window.removeEventListener('load', refresh);
    };
  }, []);

  return (
    <>
      <a href="#about" className="skip">SKIP TO CONTENT</a>
      <Cursor />
      <Progress />
      <Nav />
      <main>
        <Hero />
        <Portrait />
        <About />
        <Skills />
        <Projects />
        <Education />
        <Contact />
      </main>
    </>
  );
}

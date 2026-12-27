import { useState } from "react";
import { Navbar } from "./components/Navbar";
import { Hero } from "./components/Hero";
import { About } from "./components/About";
import { Products } from "./components/Products";
import { Support } from "./components/Support";
import { Process } from "./components/Process";
import { Sectors } from "./components/Sectors";
import { CTA } from "./components/CTA";
import { Contact } from "./components/Contact";
import { Footer } from "./components/Footer";

export default function App() {
  const [interest, setInterest] = useState("Pipes");

  const enquire = (key: string) => {
    setInterest(key);
    document.getElementById("contact")?.scrollIntoView({ behavior: "smooth" });
  };

  return (
    <div className="min-h-screen bg-navy-950">
      <Navbar />
      <main>
        <Hero />
        <About />
        <Products onEnquire={enquire} />
        <Support />
        <Process />
        <Sectors />
        <CTA />
        <Contact interest={interest} setInterest={setInterest} />
      </main>
      <Footer />
    </div>
  );
}

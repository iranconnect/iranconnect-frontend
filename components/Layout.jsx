// components/Layout.jsx
import Header from './Header';
import Footer from './Footer';
import { useLanguage } from '../contexts/LanguageContext';

export default function Layout({ children }) {
  const { dir, lang } = useLanguage();
  return (
    <div className="min-h-screen flex flex-col bg-pagebg text-text">
      <Header />
      <main lang={lang} dir={dir} className="flex-1 section-gap">
        <div className="container-app">
          {children}
        </div>
      </main>
      <Footer />
    </div>
  );
}

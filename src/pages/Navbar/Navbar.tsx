import { useState, useEffect } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { Menu, X, MessageCircle, Globe, BookOpen, LogOut } from 'lucide-react';
import { Button } from '../../components/ui/button';
import { useStore } from '../../store/useStore';
import logo from '../../assets/logo.jpeg';
import { ADMIN_AUTH_EVENT, isAdminAuthed, setAdminAuthed } from '../../lib/adminAuth';

const navLinks = [
  { path: '/', labelEn: 'Home', labelHi: 'होम' },
  { path: '/about', labelEn: 'About', labelHi: 'परिचय' },
  { path: '/courses', labelEn: 'Courses', labelHi: 'कोर्स' },
  { path: '/consultations', labelEn: 'Consultations', labelHi: 'परामर्श' },
  { path: '/tarot', labelEn: 'Tarot', labelHi: 'टैरो' },
  { path: '/crystals', labelEn: 'Crystals', labelHi: 'क्रिस्टल' },
  { path: '/contact', labelEn: 'Contact', labelHi: 'संपर्क' },
];

export default function Navbar() {
  const [isOpen, setIsOpen] = useState(false);
  const [adminLoggedIn, setAdminLoggedIn] = useState(false);
  const { language, setLanguage } = useStore();
  const navigate = useNavigate();
  const location = useLocation();

  useEffect(() => {
    const syncAuth = () => setAdminLoggedIn(isAdminAuthed());
    syncAuth();
    window.addEventListener(ADMIN_AUTH_EVENT, syncAuth);
    window.addEventListener('storage', syncAuth);
    return () => {
      window.removeEventListener(ADMIN_AUTH_EVENT, syncAuth);
      window.removeEventListener('storage', syncAuth);
    };
  }, [location.pathname]);

  useEffect(() => {
    document.body.style.overflow = isOpen ? 'hidden' : 'auto';
  }, [isOpen]);

  const handleAuthClick = () => {
    if (adminLoggedIn) {
      setAdminAuthed(false);
      setIsOpen(false);
      navigate('/');
      return;
    }
    navigate('/admin');
    setIsOpen(false);
  };

  const langLabel = language === 'en' ? 'हिं' : 'EN';

  return (
    <nav className="sticky top-0 z-50 bg-white border-b border-gray-200 shadow-sm">
      <div className="mx-auto w-full max-w-[1400px] px-3 sm:px-4">
        <div className="flex items-center gap-2 h-16">

          {/* LOGO */}
          <Link to="/" className="flex shrink-0 items-center gap-2">
            <img src={logo} alt="Astro Tulika" className="w-9 h-9 sm:w-10 sm:h-10 rounded-full object-cover" />
            <span className="font-bold text-lg sm:text-xl whitespace-nowrap">
              Astro<span className="text-primary">Tulika</span>
            </span>
          </Link>

          {/* DESKTOP MENU — xl so mid-width screens are not crushed */}
          <div className="hidden xl:flex flex-1 min-w-0 items-center justify-center gap-0.5">
            {navLinks.map((link) => (
              <Link
                key={link.path}
                to={link.path}
                className="px-2 py-2 text-sm whitespace-nowrap rounded-md text-muted-foreground hover:text-foreground hover:bg-primary/5"
              >
                {language === 'en' ? link.labelEn : link.labelHi}
              </Link>
            ))}
          </div>

          {/* RIGHT ACTIONS (DESKTOP) */}
          <div className="hidden xl:flex shrink-0 items-center gap-1.5 ml-auto">
            <button
              type="button"
              onClick={() => setLanguage(language === 'en' ? 'hi' : 'en')}
              className="shrink-0 inline-flex items-center gap-1.5 rounded-md border border-gray-200 bg-white px-2.5 py-1.5 text-xs font-semibold text-foreground hover:bg-muted"
              aria-label="Switch language"
            >
              <Globe className="w-4 h-4 shrink-0 text-primary" />
              <span>{langLabel}</span>
            </button>

            <Button
              size="sm"
              variant="outline"
              className="shrink-0"
              onClick={() => navigate('/consultations')}
            >
              <MessageCircle className="w-4 h-4 mr-1" />
              {language === 'en' ? 'Book' : 'मार्गदर्शन'}
            </Button>

            <Button
              size="sm"
              className="shrink-0 gradient-bg text-white"
              onClick={() => navigate('/courses')}
            >
              <BookOpen className="w-4 h-4 mr-1" />
              {language === 'en' ? 'Courses' : 'कोर्स'}
            </Button>

            <Button
              size="sm"
              variant={adminLoggedIn ? 'outline' : 'default'}
              className={`shrink-0 ${adminLoggedIn ? '' : 'gradient-bg text-white'}`}
              onClick={handleAuthClick}
            >
              {adminLoggedIn ? (
                <>
                  <LogOut className="w-4 h-4 mr-1" />
                  {language === 'en' ? 'Logout' : 'लॉगआउट'}
                </>
              ) : (
                language === 'en' ? 'Login' : 'लॉगिन'
              )}
            </Button>
          </div>

          {/* TABLET / MOBILE: language always visible + menu */}
          <div className="xl:hidden ml-auto flex items-center gap-1.5 shrink-0">
            <button
              type="button"
              onClick={() => setLanguage(language === 'en' ? 'hi' : 'en')}
              className="inline-flex items-center gap-1.5 rounded-md border border-gray-200 bg-white px-2.5 py-1.5 text-xs font-semibold text-foreground hover:bg-muted"
              aria-label="Switch language"
            >
              <Globe className="w-4 h-4 shrink-0 text-primary" />
              <span>{langLabel}</span>
            </button>
            <button
              type="button"
              className="p-2"
              onClick={() => setIsOpen(!isOpen)}
              aria-label="Open menu"
            >
              {isOpen ? <X size={26} /> : <Menu size={26} />}
            </button>
          </div>
        </div>
      </div>

      {/* MOBILE / TABLET MENU */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: '100vh', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            className="xl:hidden fixed left-0 right-0 top-16 bg-white text-black border-t border-gray-200 overflow-y-auto z-50"
          >
            <div className="px-4 py-4 flex flex-col gap-2">
              {navLinks.map((link) => (
                <Link
                  key={link.path}
                  to={link.path}
                  onClick={() => setIsOpen(false)}
                  className="py-3 px-4 rounded-lg text-sm font-medium hover:bg-primary/5"
                >
                  {language === 'en' ? link.labelEn : link.labelHi}
                </Link>
              ))}

              <div className="flex flex-col gap-3 pt-4">
                <Button
                  className="w-full gradient-bg"
                  onClick={() => {
                    navigate('/courses');
                    setIsOpen(false);
                  }}
                >
                  {language === 'en' ? 'Join Course' : 'कोर्स जॉइन'}
                </Button>
                <Button
                  className={`w-full ${adminLoggedIn ? '' : 'gradient-bg text-white'}`}
                  variant={adminLoggedIn ? 'outline' : 'default'}
                  onClick={handleAuthClick}
                >
                  {adminLoggedIn ? (
                    <>
                      <LogOut className="w-4 h-4 mr-2" />
                      {language === 'en' ? 'Logout' : 'लॉगआउट'}
                    </>
                  ) : (
                    language === 'en' ? 'Login' : 'लॉगिन'
                  )}
                </Button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </nav>
  );
}

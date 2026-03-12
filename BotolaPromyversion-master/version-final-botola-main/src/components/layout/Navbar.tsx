import { Link, useLocation } from "react-router-dom";
import { motion } from "framer-motion";
import { Menu, X } from "lucide-react";
import { useState } from "react";
import botolaLogo from "@/assets/botola-logo.png";
import { useAuth } from "@/lib/auth";

const NAV_LINKS = [
  { label: "Accueil", path: "/" },
  { label: "Matchs", path: "/matches" },
  { label: "Stades", path: "/stadiums" },
  { label: "Classement", path: "/classement" },
];

export default function Navbar() {
  const location = useLocation();
  const { user, isAuthenticated, isAdmin, logout } = useAuth();
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <motion.nav
      initial={{ y: -80 }}
      animate={{ y: 0 }}
      transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
      className="fixed top-0 left-0 right-0 z-50 glass-strong"
      style={{ borderBottom: "1px solid hsl(152 100% 50% / 0.08)" }}
    >
      <div className="container mx-auto flex items-center justify-between h-16 px-4">
        <Link to="/" className="flex items-center gap-2.5">
          <img src={botolaLogo} alt="Botola Pro" className="h-10 w-auto" />
          <span className="font-display text-2xl tracking-wide text-foreground">
            BOTOLA <span className="text-primary">TICKET</span>
          </span>
        </Link>

        {/* Desktop */}
        <div className="hidden md:flex items-center gap-8">
          {NAV_LINKS.map((link) => (
            <Link
              key={link.path}
              to={link.path}
              className={`text-sm font-medium transition-colors duration-200 ${location.pathname === link.path
                  ? "text-primary"
                  : "text-muted-foreground hover:text-foreground"
                }`}
            >
              {link.label}
            </Link>
          ))}

          {isAuthenticated ? (
            <div className="flex items-center gap-6">
              <Link
                to={isAdmin ? "/admin" : "/dashboard"}
                className="text-sm font-medium text-primary hover:text-primary/80 transition-colors"
              >
                {isAdmin ? "Admin Panel" : "Mon Compte"}
              </Link>
              <div className="flex items-center gap-3 pl-4 border-l border-border">
                <span className="text-xs font-heading font-medium text-foreground">{user?.name}</span>
                <button
                  onClick={logout}
                  className="text-xs text-muted-foreground hover:text-accent transition-colors"
                >
                  Déconnexion
                </button>
              </div>
            </div>
          ) : (
            <>
              <Link to="/login" className="text-sm font-medium text-muted-foreground hover:text-foreground transition-colors">
                Connexion
              </Link>
              <Link to="/matches" className="btn-neon text-xs py-2 px-5">
                Acheter un Billet
              </Link>
            </>
          )}
        </div>

        {/* Mobile toggle */}
        <button
          className="md:hidden text-foreground"
          onClick={() => setMobileOpen(!mobileOpen)}
        >
          {mobileOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
        </button>
      </div>

      {/* Mobile menu */}
      {mobileOpen && (
        <motion.div
          initial={{ opacity: 0, height: 0 }}
          animate={{ opacity: 1, height: "auto" }}
          exit={{ opacity: 0, height: 0 }}
          className="md:hidden glass-strong border-t border-border"
        >
          <div className="flex flex-col gap-4 p-6">
            {NAV_LINKS.map((link) => (
              <Link
                key={link.path}
                to={link.path}
                onClick={() => setMobileOpen(false)}
                className={`text-sm font-medium ${location.pathname === link.path ? "text-primary" : "text-muted-foreground"
                  }`}
              >
                {link.label}
              </Link>
            ))}

            {isAuthenticated ? (
              <div className="flex flex-col gap-4 border-t border-border pt-4">
                <span className="text-sm font-bold text-foreground">{user?.name}</span>
                <Link
                  to={isAdmin ? "/admin" : "/dashboard"}
                  onClick={() => setMobileOpen(false)}
                  className="text-sm font-medium text-primary"
                >
                  {isAdmin ? "Admin Panel" : "Mon Compte"}
                </Link>
                <button
                  onClick={() => { logout(); setMobileOpen(false); }}
                  className="text-sm font-medium text-accent text-left"
                >
                  Déconnexion
                </button>
              </div>
            ) : (
              <Link
                to="/login"
                onClick={() => setMobileOpen(false)}
                className="btn-neon text-xs py-2 px-5 text-center"
              >
                Connexion
              </Link>
            )}
          </div>
        </motion.div>
      )}
    </motion.nav>
  );
}

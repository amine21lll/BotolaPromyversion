import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Home, Ticket, Clock, User, LogOut, QrCode, Download, Calendar, MapPin, ChevronRight } from "lucide-react";
import { Link } from "react-router-dom";
import { QRCodeSVG } from "qrcode.react";
import AnimatedCounter from "@/components/ui/AnimatedCounter";
import TeamLogo from "@/components/TeamLogo";
import { getTeamById } from "@/data/teams";
import { getStadiumById } from "@/data/stadiums";
import { staggerContainer, staggerItem } from "@/design-system/animations";

type Tab = "overview" | "tickets" | "history" | "profile";

// Mock user data
const USER_DATA = {
    name: "Ahmed Karim",
    email: "ahmed@email.com",
    phone: "+212 6XX XXX XXX",
    joined: "Jan 2026",
};

// Mock tickets
const MOCK_TICKETS = [
    { id: "BTK-2026-0847-RCA", homeTeamId: 2, awayTeamId: 9, stadiumId: 1, date: "2026-03-07T22:00:00", zone: "VIP", quantity: 2, price: 800, status: "UPCOMING" as const },
    { id: "BTK-2026-1234-WAC", homeTeamId: 1, awayTeamId: 6, stadiumId: 1, date: "2026-03-15T20:00:00", zone: "TRIBUNE", quantity: 1, price: 180, status: "UPCOMING" as const },
    { id: "BTK-2026-0512-FAR", homeTeamId: 3, awayTeamId: 5, stadiumId: 2, date: "2026-02-20T19:00:00", zone: "POPULAIRE", quantity: 3, price: 120, status: "PAST" as const },
];

const TABS: { key: Tab; label: string; icon: typeof Home }[] = [
    { key: "overview", label: "Vue d'ensemble", icon: Home },
    { key: "tickets", label: "Mes Billets", icon: Ticket },
    { key: "history", label: "Historique", icon: Clock },
    { key: "profile", label: "Profil", icon: User },
];

const KPIS = [
    { label: "Billets Actifs", value: 2, icon: Ticket, color: "text-primary" },
    { label: "Matchs à Venir", value: 2, icon: Calendar, color: "text-secondary" },
    { label: "Total Billets", value: 5, icon: Ticket, color: "text-gold" },
    { label: "Total Dépensé", value: 1100, suffix: " MAD", icon: Download, color: "text-accent" },
];

function TicketCard({ ticket }: { ticket: typeof MOCK_TICKETS[0] }) {
    const [showQR, setShowQR] = useState(false);
    const home = getTeamById(ticket.homeTeamId);
    const away = getTeamById(ticket.awayTeamId);
    const stadium = getStadiumById(ticket.stadiumId);
    const isUpcoming = ticket.status === "UPCOMING";

    return (
        <motion.div
            whileHover={{ y: -3 }}
            className="glass p-5 relative overflow-hidden"
        >
            {/* Status badge */}
            <div className="absolute top-3 right-3">
                <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full uppercase tracking-wider ${isUpcoming ? "bg-primary/10 text-primary" : "bg-muted text-muted-foreground"
                    }`}>
                    {isUpcoming ? "À venir" : "Passé"}
                </span>
            </div>

            {/* Teams */}
            <div className="flex items-center gap-3 mb-3">
                {home && <TeamLogo team={home} size={32} />}
                <span className="text-xs font-heading font-bold text-foreground">{home?.shortName} vs {away?.shortName}</span>
                {away && <TeamLogo team={away} size={32} />}
            </div>

            {/* Info */}
            <div className="space-y-1 text-xs text-muted-foreground mb-3">
                <p className="flex items-center gap-1">
                    <Calendar className="w-3 h-3" />
                    {new Date(ticket.date).toLocaleDateString("fr-FR", { weekday: "short", day: "numeric", month: "short" })}
                </p>
                <p className="flex items-center gap-1">
                    <MapPin className="w-3 h-3" />
                    {stadium?.name}
                </p>
                <p className="font-semibold text-foreground">
                    🎫 {ticket.zone} · {ticket.quantity} billet(s) · <span className="font-mono text-primary">{ticket.price} MAD</span>
                </p>
            </div>

            {/* QR Code toggle */}
            <AnimatePresence>
                {showQR && (
                    <motion.div
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: "auto", opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        className="flex justify-center mb-3 overflow-hidden"
                    >
                        <div className="p-2 bg-white rounded-lg">
                            <QRCodeSVG value={`BOTOLA:${ticket.id}`} size={80} />
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>

            {/* Actions */}
            <div className="flex gap-2">
                <button onClick={() => setShowQR(!showQR)} className="flex-1 flex items-center justify-center gap-1 text-[10px] font-heading font-bold text-primary border border-primary/20 rounded-lg py-1.5 hover:bg-primary/5 transition-colors">
                    <QrCode className="w-3 h-3" />
                    {showQR ? "Masquer" : "QR Code"}
                </button>
                <button className="flex-1 flex items-center justify-center gap-1 text-[10px] font-heading font-bold text-foreground border border-border rounded-lg py-1.5 hover:bg-muted transition-colors">
                    <Download className="w-3 h-3" />
                    PDF
                </button>
            </div>

            {/* Ticket ID */}
            <p className="font-mono text-[9px] text-muted-foreground mt-2 text-center">{ticket.id}</p>
        </motion.div>
    );
}

export default function UserDashboard() {
    const [activeTab, setActiveTab] = useState<Tab>("overview");

    return (
        <div className="min-h-screen pt-20 pb-16">
            <div className="container mx-auto px-4">
                <div className="flex flex-col lg:flex-row gap-8 max-w-6xl mx-auto">
                    {/* ═══ SIDEBAR ═══ */}
                    <aside className="lg:w-64 shrink-0">
                        <div className="glass p-5 lg:sticky lg:top-24">
                            {/* Avatar */}
                            <div className="text-center mb-6">
                                <div className="w-16 h-16 rounded-full bg-primary/10 flex items-center justify-center mx-auto mb-3">
                                    <User className="w-8 h-8 text-primary" />
                                </div>
                                <h3 className="font-heading font-bold text-foreground">{USER_DATA.name}</h3>
                                <p className="text-xs text-muted-foreground">{USER_DATA.email}</p>
                            </div>

                            <div className="border-t border-border pt-4 space-y-1">
                                {TABS.map((tab) => (
                                    <button
                                        key={tab.key}
                                        onClick={() => setActiveTab(tab.key)}
                                        className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-heading font-medium transition-all duration-200 ${activeTab === tab.key
                                                ? "bg-primary/10 text-primary"
                                                : "text-muted-foreground hover:text-foreground hover:bg-muted"
                                            }`}
                                    >
                                        <tab.icon className="w-4 h-4" />
                                        {tab.label}
                                        {activeTab === tab.key && <ChevronRight className="w-3 h-3 ml-auto" />}
                                    </button>
                                ))}

                                <div className="border-t border-border pt-2 mt-2">
                                    <Link
                                        to="/login"
                                        className="w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-heading font-medium text-accent hover:bg-accent/5 transition-all"
                                    >
                                        <LogOut className="w-4 h-4" />
                                        Déconnexion
                                    </Link>
                                </div>
                            </div>
                        </div>
                    </aside>

                    {/* ═══ MAIN CONTENT ═══ */}
                    <main className="flex-1">
                        <AnimatePresence mode="wait">
                            {/* OVERVIEW */}
                            {activeTab === "overview" && (
                                <motion.div key="overview" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={{ duration: 0.3 }}>
                                    <h1 className="text-display text-3xl text-foreground mb-6">MON ESPACE</h1>

                                    {/* KPIs */}
                                    <motion.div variants={staggerContainer} initial="hidden" animate="show" className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
                                        {KPIS.map((kpi) => (
                                            <motion.div key={kpi.label} variants={staggerItem} className="glass p-4 text-center">
                                                <kpi.icon className={`w-5 h-5 mx-auto mb-2 ${kpi.color}`} />
                                                <div className="font-display text-2xl text-foreground">
                                                    <AnimatedCounter target={kpi.value} suffix={kpi.suffix || ""} />
                                                </div>
                                                <p className="text-[10px] uppercase tracking-wider text-muted-foreground mt-1">{kpi.label}</p>
                                            </motion.div>
                                        ))}
                                    </motion.div>

                                    {/* Recent tickets */}
                                    <h2 className="font-heading font-bold text-foreground text-lg mb-4">Billets récents</h2>
                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                        {MOCK_TICKETS.filter(t => t.status === "UPCOMING").map((ticket) => (
                                            <TicketCard key={ticket.id} ticket={ticket} />
                                        ))}
                                    </div>
                                </motion.div>
                            )}

                            {/* TICKETS */}
                            {activeTab === "tickets" && (
                                <motion.div key="tickets" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={{ duration: 0.3 }}>
                                    <h1 className="text-display text-3xl text-foreground mb-6">MES BILLETS</h1>
                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                        {MOCK_TICKETS.map((ticket) => (
                                            <TicketCard key={ticket.id} ticket={ticket} />
                                        ))}
                                    </div>
                                </motion.div>
                            )}

                            {/* HISTORY */}
                            {activeTab === "history" && (
                                <motion.div key="history" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={{ duration: 0.3 }}>
                                    <h1 className="text-display text-3xl text-foreground mb-6">HISTORIQUE</h1>
                                    <div className="glass overflow-hidden">
                                        <table className="w-full text-sm">
                                            <thead>
                                                <tr className="border-b border-border text-xs uppercase tracking-wider text-muted-foreground">
                                                    <th className="text-left py-3 px-4">Billet</th>
                                                    <th className="text-left py-3 px-2">Match</th>
                                                    <th className="text-center py-3 px-2">Zone</th>
                                                    <th className="text-center py-3 px-2">Prix</th>
                                                    <th className="text-center py-3 px-2">Statut</th>
                                                </tr>
                                            </thead>
                                            <tbody>
                                                {MOCK_TICKETS.map((t) => {
                                                    const h = getTeamById(t.homeTeamId);
                                                    const a = getTeamById(t.awayTeamId);
                                                    return (
                                                        <tr key={t.id} className="border-b border-border/50 hover:bg-primary/5 transition-colors">
                                                            <td className="py-3 px-4 font-mono text-xs text-primary">{t.id}</td>
                                                            <td className="py-3 px-2 text-xs font-heading">{h?.shortName} vs {a?.shortName}</td>
                                                            <td className="text-center py-3 px-2 text-xs">{t.zone}</td>
                                                            <td className="text-center py-3 px-2 font-mono text-xs">{t.price} MAD</td>
                                                            <td className="text-center py-3 px-2">
                                                                <span className={`text-[10px] px-2 py-0.5 rounded-full font-bold ${t.status === "UPCOMING" ? "bg-primary/10 text-primary" : "bg-muted text-muted-foreground"}`}>
                                                                    {t.status === "UPCOMING" ? "À venir" : "Passé"}
                                                                </span>
                                                            </td>
                                                        </tr>
                                                    );
                                                })}
                                            </tbody>
                                        </table>
                                    </div>
                                </motion.div>
                            )}

                            {/* PROFILE */}
                            {activeTab === "profile" && (
                                <motion.div key="profile" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={{ duration: 0.3 }}>
                                    <h1 className="text-display text-3xl text-foreground mb-6">MON PROFIL</h1>
                                    <div className="glass p-6 space-y-4 max-w-lg">
                                        <div>
                                            <label className="text-xs text-muted-foreground uppercase tracking-wider mb-1 block">Nom complet</label>
                                            <input defaultValue={USER_DATA.name} className="w-full bg-muted rounded-lg px-4 py-2.5 text-foreground text-sm outline-none focus:ring-2 focus:ring-primary" />
                                        </div>
                                        <div>
                                            <label className="text-xs text-muted-foreground uppercase tracking-wider mb-1 block">Email</label>
                                            <input defaultValue={USER_DATA.email} className="w-full bg-muted rounded-lg px-4 py-2.5 text-foreground text-sm outline-none focus:ring-2 focus:ring-primary" />
                                        </div>
                                        <div>
                                            <label className="text-xs text-muted-foreground uppercase tracking-wider mb-1 block">Téléphone</label>
                                            <input defaultValue={USER_DATA.phone} className="w-full bg-muted rounded-lg px-4 py-2.5 text-foreground text-sm outline-none focus:ring-2 focus:ring-primary" />
                                        </div>
                                        <div>
                                            <label className="text-xs text-muted-foreground uppercase tracking-wider mb-1 block">Membre depuis</label>
                                            <p className="text-sm text-foreground font-mono">{USER_DATA.joined}</p>
                                        </div>
                                        <button className="btn-neon mt-4">Sauvegarder</button>
                                    </div>
                                </motion.div>
                            )}
                        </AnimatePresence>
                    </main>
                </div>
            </div>
        </div>
    );
}

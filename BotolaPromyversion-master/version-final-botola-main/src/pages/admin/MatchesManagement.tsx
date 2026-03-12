import { useState, useEffect } from "react";
import { getTeamById, TEAMS } from "@/data/teams";
import { getStadiumById, STADIUMS } from "@/data/stadiums";
import { apiGetMatches, apiAddMatch, apiDeleteMatch, ApiMatch } from "@/lib/api";
import { 
  Table, 
  TableBody, 
  TableCell, 
  TableHead, 
  TableHeader, 
  TableRow 
} from "@/components/ui/table";
import { Plus, Edit, Trash2, Calendar, Clock, Loader2 } from "lucide-react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { toast } from "sonner";

interface LocalMatch {
  id: number;
  homeTeamId: number;
  awayTeamId: number;
  stadiumId: number;
  date: string;
  matchday: number;
  priceVip: number;
  priceTribune: number;
  pricePopulaire: number;
  seatsTotal: number;
  seatsAvailable: number;
  status: "SCHEDULED" | "LIVE" | "FINISHED" | "CANCELLED";
}

function apiMatchToLocal(m: ApiMatch): LocalMatch {
  return {
    id: m.id,
    homeTeamId: m.team1_id,
    awayTeamId: m.team2_id,
    stadiumId: m.stadium_id,
    date: m.match_date,
    matchday: m.matchday,
    priceVip: m.price_vip,
    priceTribune: m.price_tribune,
    pricePopulaire: m.price_populaire,
    seatsTotal: m.seats_total,
    seatsAvailable: m.available_seats,
    status: m.status,
  };
}

export default function MatchesManagement() {
  const [matches, setMatches] = useState<LocalMatch[]>([]);
  const [loading, setLoading] = useState(true);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  // Form State
  const [formData, setFormData] = useState({
    homeTeamId: "",
    awayTeamId: "",
    stadiumId: "",
    date: "",
    priceVip: "",
    priceTribune: "",
    pricePopulaire: "",
    status: "SCHEDULED" as const
  });

  const fetchMatches = () => {
    setLoading(true);
    apiGetMatches()
      .then((res) => setMatches(res.matches.map(apiMatchToLocal)))
      .catch(() => toast.error("Erreur lors du chargement des matchs"))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    fetchMatches();
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!formData.homeTeamId || !formData.awayTeamId || !formData.stadiumId || !formData.date || !formData.priceVip || !formData.priceTribune || !formData.pricePopulaire) {
      toast.error("Veuillez remplir tous les champs obligatoires");
      return;
    }

    if (formData.homeTeamId === formData.awayTeamId) {
      toast.error("L'équipe à domicile et à l'extérieur doivent être différentes.");
      return;
    }

    const selectedStadium = getStadiumById(Number(formData.stadiumId));
    const stadiumSeats = selectedStadium ? selectedStadium.capacity : 10000;

    setSubmitting(true);
    try {
      await apiAddMatch({
        team1_id: Number(formData.homeTeamId),
        team2_id: Number(formData.awayTeamId),
        stadium_id: Number(formData.stadiumId),
        match_date: formData.date,
        matchday: 27,
        price_vip: Number(formData.priceVip),
        price_tribune: Number(formData.priceTribune),
        price_populaire: Number(formData.pricePopulaire),
        available_seats: stadiumSeats,
        seats_total: stadiumSeats,
      });

      toast.success("Match créé avec succès !");
      setIsDialogOpen(false);
      fetchMatches();

      // Reset form
      setFormData({
        homeTeamId: "",
        awayTeamId: "",
        stadiumId: "",
        date: "",
        priceVip: "",
        priceTribune: "",
        pricePopulaire: "",
        status: "SCHEDULED"
      });
    } catch (err: any) {
      toast.error(err.message || "Erreur lors de la création du match");
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (matchId: number) => {
    if (!confirm("Êtes-vous sûr de vouloir supprimer ce match ?")) return;

    try {
      await apiDeleteMatch(matchId);
      toast.success("Match supprimé avec succès");
      fetchMatches();
    } catch (err: any) {
      toast.error(err.message || "Erreur lors de la suppression");
    }
  };

  return (
    <div className="space-y-8">
      <header className="flex justify-between items-end">
        <div>
          <h1 className="text-display text-4xl text-foreground">GESTION DES MATCHS</h1>
          <p className="text-muted-foreground font-heading">Programmez et gérez les {matches.length} rencontres.</p>
        </div>
        
        <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
          <DialogTrigger asChild>
            <button className="btn-neon flex items-center gap-2 text-sm">
              <Plus className="w-4 h-4" /> Créer un match
            </button>
          </DialogTrigger>
          <DialogContent className="glass-strong border-border/50 text-foreground max-w-lg max-h-[90vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle className="text-2xl font-display">Créer un Match</DialogTitle>
            </DialogHeader>
            <form onSubmit={handleSubmit} className="space-y-4 mt-4">
              
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-xs font-bold uppercase tracking-wider text-muted-foreground mb-1 block">Équipe Domicile *</label>
                  <select 
                    required
                    value={formData.homeTeamId}
                    onChange={(e) => {
                      setFormData({...formData, homeTeamId: e.target.value});
                      const team = getTeamById(Number(e.target.value));
                      if (team && !formData.stadiumId) {
                        setFormData(prev => ({...prev, stadiumId: team.stadiumId.toString()}));
                      }
                    }}
                    className="w-full bg-muted border border-border rounded-lg px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-primary"
                  >
                    <option value="">Sélectionner</option>
                    {TEAMS.map(t => (
                      <option key={t.id} value={t.id}>{t.name}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="text-xs font-bold uppercase tracking-wider text-muted-foreground mb-1 block">Équipe Extérieure *</label>
                  <select 
                    required
                    value={formData.awayTeamId}
                    onChange={(e) => setFormData({...formData, awayTeamId: e.target.value})}
                    className="w-full bg-muted border border-border rounded-lg px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-primary"
                  >
                    <option value="">Sélectionner</option>
                    {TEAMS.map(t => (
                      <option key={t.id} value={t.id}>{t.name}</option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label className="text-xs font-bold uppercase tracking-wider text-muted-foreground mb-1 block">Stade *</label>
                <select 
                  required
                  value={formData.stadiumId}
                  onChange={(e) => setFormData({...formData, stadiumId: e.target.value})}
                  className="w-full bg-muted border border-border rounded-lg px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-primary"
                >
                  <option value="">Sélectionner un stade</option>
                  {STADIUMS.map(s => (
                    <option key={s.id} value={s.id}>{s.name} ({s.city})</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="text-xs font-bold uppercase tracking-wider text-muted-foreground mb-1 block">Date & Heure *</label>
                <input 
                  type="datetime-local" 
                  required
                  value={formData.date}
                  onChange={(e) => setFormData({...formData, date: e.target.value})}
                  className="w-full bg-muted border border-border rounded-lg px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-primary"
                />
              </div>

              <div>
                <label className="text-xs font-bold uppercase tracking-wider text-muted-foreground mb-2 block">Prix des Billets (MAD) *</label>
                <div className="grid grid-cols-3 gap-3">
                  <div>
                    <label className="text-[10px] text-muted-foreground mb-1 block text-center">VIP</label>
                    <input 
                      type="number" 
                      required min="0" placeholder="0"
                      value={formData.priceVip}
                      onChange={(e) => setFormData({...formData, priceVip: e.target.value})}
                      className="w-full bg-muted border border-border rounded-lg px-3 py-2 text-sm outline-none text-center focus:ring-2 focus:ring-primary"
                    />
                  </div>
                  <div>
                    <label className="text-[10px] text-muted-foreground mb-1 block text-center">TRIBUNE</label>
                    <input 
                      type="number" 
                      required min="0" placeholder="0"
                      value={formData.priceTribune}
                      onChange={(e) => setFormData({...formData, priceTribune: e.target.value})}
                      className="w-full bg-muted border border-border rounded-lg px-3 py-2 text-sm outline-none text-center focus:ring-2 focus:ring-primary"
                    />
                  </div>
                  <div>
                    <label className="text-[10px] text-muted-foreground mb-1 block text-center">POPULAIRE</label>
                    <input 
                      type="number" 
                      required min="0" placeholder="0"
                      value={formData.pricePopulaire}
                      onChange={(e) => setFormData({...formData, pricePopulaire: e.target.value})}
                      className="w-full bg-muted border border-border rounded-lg px-3 py-2 text-sm outline-none text-center focus:ring-2 focus:ring-primary"
                    />
                  </div>
                </div>
              </div>

              <div className="pt-4 flex gap-3">
                <button 
                  type="button" 
                  onClick={() => setIsDialogOpen(false)}
                  className="flex-1 py-2 rounded-lg bg-muted text-foreground font-medium hover:bg-muted/80 transition-colors"
                >
                  Annuler
                </button>
                <button 
                  type="submit"
                  disabled={submitting}
                  className="flex-1 py-2 rounded-lg bg-primary text-primary-foreground font-bold hover:bg-primary/90 transition-colors shadow-[0_0_15px_rgba(0,166,81,0.5)] disabled:opacity-60 flex items-center justify-center gap-2"
                >
                  {submitting && <Loader2 className="w-4 h-4 animate-spin" />}
                  Programmer le match
                </button>
              </div>
            </form>
          </DialogContent>
        </Dialog>
      </header>

      <div className="glass-strong p-6">
        {loading ? (
          <div className="text-center py-10 text-muted-foreground font-heading">Chargement...</div>
        ) : (
          <Table>
            <TableHeader>
              <TableRow className="hover:bg-transparent border-border">
                <TableHead>Date & Heure</TableHead>
                <TableHead>Match</TableHead>
                <TableHead>Stade</TableHead>
                <TableHead>Prix (V/T/P)</TableHead>
                <TableHead>Statut</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {matches.map((match) => {
                const home = getTeamById(match.homeTeamId);
                const away = getTeamById(match.awayTeamId);
                const stadium = getStadiumById(match.stadiumId);
                const date = new Date(match.date);

                return (
                  <TableRow key={match.id} className="border-border/50 hover:bg-primary/5 transition-colors">
                    <TableCell>
                      <div className="flex flex-col">
                        <span className="flex items-center gap-1 text-sm font-semibold">
                          <Calendar className="w-3 h-3 text-primary" />
                          {date.toLocaleDateString("fr-FR", { day: '2-digit', month: '2-digit' })}
                        </span>
                        <span className="flex items-center gap-1 text-[10px] text-muted-foreground">
                          <Clock className="w-3 h-3" />
                          {date.toLocaleTimeString("fr-FR", { hour: '2-digit', minute: '2-digit' })}
                        </span>
                      </div>
                    </TableCell>
                    <TableCell className="font-heading font-bold text-sm">
                      {home?.shortName || '?'} vs {away?.shortName || '?'}
                    </TableCell>
                    <TableCell className="text-xs text-muted-foreground">{stadium?.name || 'N/A'}</TableCell>
                    <TableCell className="font-mono text-xs">
                      {match.priceVip}/{match.priceTribune}/{match.pricePopulaire}
                    </TableCell>
                    <TableCell>
                      <span className={cn(
                        "text-[10px] font-bold px-2 py-0.5 rounded uppercase tracking-wider",
                        match.status === "SCHEDULED" ? "bg-primary/10 text-primary" :
                        match.status === "LIVE" ? "bg-red-500/10 text-red-500 animate-pulse" :
                        "bg-muted text-muted-foreground"
                      )}>
                        {match.status}
                      </span>
                    </TableCell>
                    <TableCell className="text-right">
                      <div className="flex justify-end gap-2">
                        <button className="p-2 rounded-lg hover:bg-primary/10 text-primary transition-colors">
                          <Edit className="w-4 h-4" />
                        </button>
                        <button 
                          onClick={() => handleDelete(match.id)}
                          className="p-2 rounded-lg hover:bg-destructive/10 text-destructive transition-colors"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </TableCell>
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>
        )}
      </div>
    </div>
  );
}

function cn(...inputs: any[]) {
  return inputs.filter(Boolean).join(' ');
}

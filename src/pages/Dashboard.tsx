import { useState, useEffect } from 'react';
import type { Datenerfassung } from '@/types/app';
import { LivingAppsService } from '@/services/livingAppsService';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Alert, AlertDescription } from '@/components/ui/alert';
import {
  PlusCircle,
  Database,
  Calendar,
  Clock,
  Loader2,
  AlertCircle,
  CheckCircle2,
  Trash2,
} from 'lucide-react';
import { format } from 'date-fns';
import { de } from 'date-fns/locale';

export default function Dashboard() {
  // State Management
  const [eintraege, setEintraege] = useState<Datenerfassung[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [submitSuccess, setSubmitSuccess] = useState(false);

  // Form State
  const [formData, setFormData] = useState({
    feld_eins: '',
    feld_zwei: '',
  });

  // Load Data
  useEffect(() => {
    loadData();
  }, []);

  async function loadData() {
    try {
      setLoading(true);
      setError(null);
      const data = await LivingAppsService.getDatenerfassung();
      // Sortiere nach Erstellungsdatum (neueste zuerst)
      const sorted = data.sort((a, b) =>
        new Date(b.createdat).getTime() - new Date(a.createdat).getTime()
      );
      setEintraege(sorted);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Fehler beim Laden der Daten');
    } finally {
      setLoading(false);
    }
  }

  // Handle Form Submit
  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();

    // Validation
    if (!formData.feld_eins.trim() || !formData.feld_zwei.trim()) {
      setSubmitError('Bitte fülle beide Felder aus.');
      return;
    }

    try {
      setSubmitting(true);
      setSubmitError(null);

      await LivingAppsService.createDatenerfassungEntry({
        feld_eins: formData.feld_eins.trim(),
        feld_zwei: formData.feld_zwei.trim(),
      });

      // Success: Reset form, close dialog, reload data
      setFormData({ feld_eins: '', feld_zwei: '' });
      setSubmitSuccess(true);
      setTimeout(() => setSubmitSuccess(false), 3000);
      setDialogOpen(false);
      await loadData();
    } catch (err) {
      setSubmitError(err instanceof Error ? err.message : 'Fehler beim Speichern');
    } finally {
      setSubmitting(false);
    }
  }

  // Handle Delete
  async function handleDelete(id: string) {
    if (!confirm('Möchtest du diesen Eintrag wirklich löschen?')) return;

    try {
      await LivingAppsService.deleteDatenerfassungEntry(id);
      await loadData();
    } catch (err) {
      alert(err instanceof Error ? err.message : 'Fehler beim Löschen');
    }
  }

  // Calculate KPIs
  const kpis = {
    total: eintraege.length,
    neuster: eintraege.length > 0 ? eintraege[0] : null,
    aeltester: eintraege.length > 0 ? eintraege[eintraege.length - 1] : null,
  };

  // Loading State
  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 p-4 md:p-8">
        <div className="max-w-7xl mx-auto">
          <div className="flex items-center justify-center h-64">
            <Loader2 className="w-8 h-8 animate-spin text-slate-500" />
          </div>
        </div>
      </div>
    );
  }

  // Error State
  if (error) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 p-4 md:p-8">
        <div className="max-w-7xl mx-auto">
          <Alert variant="destructive">
            <AlertCircle className="h-4 w-4" />
            <AlertDescription>
              {error}
              <Button onClick={loadData} variant="outline" size="sm" className="ml-4">
                Erneut versuchen
              </Button>
            </AlertDescription>
          </Alert>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 p-4 md:p-8">
      <div className="max-w-7xl mx-auto space-y-8">
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <h1 className="text-3xl md:text-4xl font-bold text-slate-900">
              Datenerfassung Dashboard
            </h1>
            <p className="text-slate-600 mt-2">
              Verwalte deine erfassten Daten zentral und übersichtlich
            </p>
          </div>

          {/* Action Button */}
          <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
            <DialogTrigger asChild>
              <Button size="lg" className="shadow-lg">
                <PlusCircle className="w-5 h-5 mr-2" />
                Neuer Eintrag
              </Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Neuen Eintrag erstellen</DialogTitle>
                <DialogDescription>
                  Füge einen neuen Datensatz mit zwei Feldern hinzu.
                </DialogDescription>
              </DialogHeader>

              <form onSubmit={handleSubmit}>
                <div className="space-y-4 py-4">
                  {/* Feld 1 */}
                  <div className="space-y-2">
                    <Label htmlFor="feld_eins">
                      Feld 1 <span className="text-red-500">*</span>
                    </Label>
                    <Input
                      id="feld_eins"
                      placeholder="Wert für Feld 1 eingeben..."
                      value={formData.feld_eins}
                      onChange={(e) =>
                        setFormData({ ...formData, feld_eins: e.target.value })
                      }
                      required
                    />
                  </div>

                  {/* Feld 2 */}
                  <div className="space-y-2">
                    <Label htmlFor="feld_zwei">
                      Feld 2 <span className="text-red-500">*</span>
                    </Label>
                    <Input
                      id="feld_zwei"
                      placeholder="Wert für Feld 2 eingeben..."
                      value={formData.feld_zwei}
                      onChange={(e) =>
                        setFormData({ ...formData, feld_zwei: e.target.value })
                      }
                      required
                    />
                  </div>

                  {/* Error Message */}
                  {submitError && (
                    <Alert variant="destructive">
                      <AlertCircle className="h-4 w-4" />
                      <AlertDescription>{submitError}</AlertDescription>
                    </Alert>
                  )}
                </div>

                <DialogFooter>
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => setDialogOpen(false)}
                    disabled={submitting}
                  >
                    Abbrechen
                  </Button>
                  <Button type="submit" disabled={submitting}>
                    {submitting ? (
                      <>
                        <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                        Wird gespeichert...
                      </>
                    ) : (
                      <>
                        <CheckCircle2 className="w-4 h-4 mr-2" />
                        Speichern
                      </>
                    )}
                  </Button>
                </DialogFooter>
              </form>
            </DialogContent>
          </Dialog>
        </div>

        {/* Success Message */}
        {submitSuccess && (
          <Alert className="bg-green-50 border-green-200">
            <CheckCircle2 className="h-4 w-4 text-green-600" />
            <AlertDescription className="text-green-800">
              Eintrag erfolgreich erstellt!
            </AlertDescription>
          </Alert>
        )}

        {/* KPI Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 md:gap-6">
          {/* Total Entries */}
          <Card className="shadow-md hover:shadow-lg transition-shadow">
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium text-slate-600">
                Gesamt Einträge
              </CardTitle>
              <Database className="w-5 h-5 text-slate-500" />
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold text-slate-900">{kpis.total}</div>
              <p className="text-xs text-slate-500 mt-1">
                Alle erfassten Datensätze
              </p>
            </CardContent>
          </Card>

          {/* Newest Entry */}
          <Card className="shadow-md hover:shadow-lg transition-shadow">
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium text-slate-600">
                Neuester Eintrag
              </CardTitle>
              <Calendar className="w-5 h-5 text-slate-500" />
            </CardHeader>
            <CardContent>
              {kpis.neuster ? (
                <>
                  <div className="text-lg font-semibold text-slate-900 truncate">
                    {kpis.neuster.fields.feld_eins || 'Kein Wert'}
                  </div>
                  <p className="text-xs text-slate-500 mt-1">
                    {format(new Date(kpis.neuster.createdat), 'PPP', { locale: de })}
                  </p>
                </>
              ) : (
                <p className="text-sm text-slate-400">Keine Daten vorhanden</p>
              )}
            </CardContent>
          </Card>

          {/* Oldest Entry */}
          <Card className="shadow-md hover:shadow-lg transition-shadow">
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium text-slate-600">
                Ältester Eintrag
              </CardTitle>
              <Clock className="w-5 h-5 text-slate-500" />
            </CardHeader>
            <CardContent>
              {kpis.aeltester ? (
                <>
                  <div className="text-lg font-semibold text-slate-900 truncate">
                    {kpis.aeltester.fields.feld_eins || 'Kein Wert'}
                  </div>
                  <p className="text-xs text-slate-500 mt-1">
                    {format(new Date(kpis.aeltester.createdat), 'PPP', { locale: de })}
                  </p>
                </>
              ) : (
                <p className="text-sm text-slate-400">Keine Daten vorhanden</p>
              )}
            </CardContent>
          </Card>
        </div>

        {/* Entries Table */}
        <Card className="shadow-md">
          <CardHeader>
            <CardTitle className="text-xl">Alle Einträge</CardTitle>
          </CardHeader>
          <CardContent>
            {eintraege.length === 0 ? (
              /* Empty State */
              <div className="text-center py-12">
                <Database className="w-16 h-16 mx-auto text-slate-300 mb-4" />
                <h3 className="text-lg font-semibold text-slate-900 mb-2">
                  Noch keine Einträge
                </h3>
                <p className="text-slate-500 mb-6">
                  Klicke auf "Neuer Eintrag" um deinen ersten Datensatz zu erstellen.
                </p>
                <Button onClick={() => setDialogOpen(true)}>
                  <PlusCircle className="w-4 h-4 mr-2" />
                  Ersten Eintrag erstellen
                </Button>
              </div>
            ) : (
              /* Entries List */
              <div className="space-y-3">
                {eintraege.map((eintrag) => (
                  <div
                    key={eintrag.record_id}
                    className="flex flex-col md:flex-row md:items-center justify-between p-4 border border-slate-200 rounded-lg hover:bg-slate-50 transition-colors gap-3"
                  >
                    <div className="flex-1 space-y-1">
                      <div className="flex items-center gap-2 flex-wrap">
                        <Badge variant="outline" className="font-mono text-xs">
                          {eintrag.record_id.slice(-8)}
                        </Badge>
                        <span className="text-xs text-slate-500">
                          {format(new Date(eintrag.createdat), 'dd.MM.yyyy HH:mm', {
                            locale: de,
                          })}
                        </span>
                      </div>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-2 mt-2">
                        <div>
                          <span className="text-xs text-slate-500">Feld 1:</span>
                          <p className="font-medium text-slate-900">
                            {eintrag.fields.feld_eins || '-'}
                          </p>
                        </div>
                        <div>
                          <span className="text-xs text-slate-500">Feld 2:</span>
                          <p className="font-medium text-slate-900">
                            {eintrag.fields.feld_zwei || '-'}
                          </p>
                        </div>
                      </div>
                    </div>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => handleDelete(eintrag.record_id)}
                      className="text-red-600 hover:text-red-700 hover:bg-red-50"
                    >
                      <Trash2 className="w-4 h-4" />
                    </Button>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

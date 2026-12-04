import { useEffect, useState } from "react";
import { CalendarPlus, Copy, Download, ExternalLink, Loader2, RefreshCw } from "lucide-react";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { useToast } from "@/hooks/use-toast";
import { useAuth } from "@/hooks/useAuth";
import {
  allowedCalendarScopes,
  calendarFeedUrl,
  CalendarScope,
  useCalendarSyncLinks,
  useCalendarSyncMutations,
} from "@/hooks/useCalendarSync";

const SCOPES: Record<CalendarScope, { label: string; hint: string }> = {
  SELF: { label: "Minhas ausências", hint: "Só as suas férias, day-offs e licenças." },
  TEAM: { label: "Meu time", hint: "As suas e as dos seus liderados, diretos e indiretos." },
  ALL: { label: "Toda a empresa", hint: "Todas as ausências da organização." },
};

interface Props {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function CalendarSyncDialog({ open, onOpenChange }: Props) {
  const { person } = useAuth();
  const { toast } = useToast();
  const scopes = allowedCalendarScopes(person);
  const [scope, setScope] = useState<CalendarScope>("SELF");
  const [includePending, setIncludePending] = useState(true);

  const { data: links = [], isLoading, isError } = useCalendarSyncLinks(person?.id, open);
  const { create, setIncludePending: savePending, rotate } = useCalendarSyncMutations(person?.id);
  const link = links.find((l) => l.scope === scope);

  useEffect(() => {
    setIncludePending(link ? link.include_pending : true);
  }, [link?.id, link?.include_pending]);

  const fail = (e: unknown) =>
    toast({ title: "Não deu certo", description: e instanceof Error ? e.message : "Tente de novo.", variant: "destructive" });

  const url = link ? calendarFeedUrl(link.token) : "";
  const webcal = url.replace(/^https?:\/\//, "webcal://");

  const togglePending = (value: boolean) => {
    setIncludePending(value);
    if (link) savePending.mutate({ id: link.id, includePending: value }, { onError: fail });
  };

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(url);
      toast({ title: "Link copiado" });
    } catch (e) {
      fail(e);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <CalendarPlus className="h-5 w-5" /> Sincronizar calendário
          </DialogTitle>
          <DialogDescription>
            Assine as ausências no Google Agenda, Apple Calendar ou Outlook. O calendário se atualiza sozinho.
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-5">
          {scopes.length > 1 && (
            <RadioGroup value={scope} onValueChange={(v) => setScope(v as CalendarScope)} className="space-y-2">
              {scopes.map((s) => (
                <Label
                  key={s}
                  htmlFor={`cal-scope-${s}`}
                  className="flex cursor-pointer items-start gap-3 rounded-md border p-3 font-normal has-[:checked]:border-primary"
                >
                  <RadioGroupItem id={`cal-scope-${s}`} value={s} className="mt-0.5" />
                  <span>
                    <span className="block font-medium">{SCOPES[s].label}</span>
                    <span className="block text-sm text-muted-foreground">{SCOPES[s].hint}</span>
                  </span>
                </Label>
              ))}
            </RadioGroup>
          )}

          <div className="flex items-center justify-between gap-4 rounded-md border p-3">
            <div>
              <Label htmlFor="cal-pending" className="font-medium">Incluir solicitações pendentes</Label>
              <p className="text-sm text-muted-foreground">Aparecem como provisórias, com "[Pendente]" no título.</p>
            </div>
            <Switch id="cal-pending" checked={includePending} onCheckedChange={togglePending} disabled={savePending.isPending} />
          </div>

          {isLoading ? (
            <div className="flex justify-center py-4"><Loader2 className="h-5 w-5 animate-spin text-muted-foreground" /></div>
          ) : isError ? (
            <p className="text-sm text-destructive">Não foi possível carregar seus links. Feche e abra de novo.</p>
          ) : !link ? (
            <Button
              className="w-full"
              disabled={create.isPending}
              onClick={() => create.mutate({ scope, includePending }, { onError: fail })}
            >
              {create.isPending ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <CalendarPlus className="mr-2 h-4 w-4" />}
              Criar link de sincronização
            </Button>
          ) : (
            <div className="space-y-3">
              <div className="space-y-1.5">
                <Label htmlFor="cal-url">Link de assinatura</Label>
                <div className="flex gap-2">
                  <Input id="cal-url" readOnly value={url} onFocus={(e) => e.currentTarget.select()} className="font-mono text-xs" />
                  <Button variant="outline" onClick={copy}>
                    <Copy className="mr-2 h-4 w-4" /> Copiar
                  </Button>
                </div>
              </div>

              <div className="grid gap-2 sm:grid-cols-3">
                <Button variant="outline" asChild>
                  <a href={`https://calendar.google.com/calendar/r?cid=${encodeURIComponent(webcal)}`} target="_blank" rel="noopener noreferrer">
                    <ExternalLink className="mr-2 h-4 w-4" /> Google Agenda
                  </a>
                </Button>
                <Button variant="outline" asChild>
                  <a href={webcal}>
                    <CalendarPlus className="mr-2 h-4 w-4" /> Apple / Outlook
                  </a>
                </Button>
                <Button variant="outline" asChild>
                  <a href={`${url}&download=1`}>
                    <Download className="mr-2 h-4 w-4" /> Baixar .ics
                  </a>
                </Button>
              </div>

              <p className="text-xs text-muted-foreground">
                Este link é pessoal: quem tiver o link vê essas ausências sem entrar no sistema. O arquivo baixado não se atualiza; para
                manter em dia, use a assinatura. Os aplicativos costumam atualizar algumas vezes por dia.
              </p>

              <Button
                variant="ghost"
                size="sm"
                className="text-destructive hover:text-destructive"
                disabled={rotate.isPending}
                onClick={() =>
                  rotate.mutate(link.id, {
                    onError: fail,
                    onSuccess: () => toast({ title: "Novo link gerado", description: "O link anterior parou de funcionar." }),
                  })
                }
              >
                <RefreshCw className={`mr-2 h-4 w-4 ${rotate.isPending ? "animate-spin" : ""}`} />
                Gerar novo link (desativa o anterior)
              </Button>
            </div>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}

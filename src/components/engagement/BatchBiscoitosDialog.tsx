import { useEffect, useRef, useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useActivePeople, type KudosCategory } from "@/hooks/useEngagement";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Command, CommandEmpty, CommandGroup, CommandInput, CommandItem, CommandList } from "@/components/ui/command";
import { Checkbox } from "@/components/ui/checkbox";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Check, Layers, Plus, Trash2 } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { Badge } from "@/components/ui/badge";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from "@/components/ui/alert-dialog";
import { clearDraft, draftHasContent, loadDraft, rowHasContent, saveDraft } from "@/lib/biscoitoDraft";

const categories: Record<KudosCategory, string> = { teamwork: "🤝 Trabalho em equipe", innovation: "💡 Inovação", delivery: "🚀 Entrega", leadership: "🏆 Liderança", customer: "❤️ Foco no cliente" };
type Row = { key: string; to_person_ids: string[]; category: KudosCategory; message: string; post_to_channel: "#time" | null };
const newRow = (): Row => ({ key: crypto.randomUUID(), to_person_ids: [], category: "teamwork", message: "", post_to_channel: "#time" });
type Result = { index: number; error?: string; data?: { count: number; deduped_count: number; failed_recipients?: string[]; channel_error?: string } };

export default function BatchBiscoitosDialog({ personId }: { personId: string }) {
  const [open, setOpen] = useState(false);
  const [initialDraft] = useState(() => loadDraft(personId));
  const [rows, setRows] = useState<Row[]>(() => initialDraft?.rows ?? [newRow()]);
  // Horário do último salvamento; false quando o navegador não permite guardar.
  const [savedAt, setSavedAt] = useState<string | null | false>(initialDraft?.savedAt ?? null);
  const firstRender = useRef(true);
  const [summary, setSummary] = useState<string[]>([]);
  const { data: people = [], isLoading, isError } = useActivePeople();
  const options = people.filter((p) => p.id !== personId);
  const qc = useQueryClient();
  // Salva a cada alteração, para sobreviver a recarregamentos e quedas de conexão.
  useEffect(() => {
    if (firstRender.current) { firstRender.current = false; return; }
    setSavedAt(saveDraft(personId, rows));
  }, [rows, personId]);
  // Um rascunho antigo pode citar alguém que deixou de estar ativo: retira da seleção.
  useEffect(() => {
    if (isLoading || isError || people.length === 0) return;
    const active = new Set(people.map((p) => p.id));
    setRows((prev) => prev.some((row) => row.to_person_ids.some((id) => !active.has(id)))
      ? prev.map((row) => ({ ...row, to_person_ids: row.to_person_ids.filter((id) => active.has(id)) }))
      : prev);
  }, [people, isLoading, isError]);
  const draftCount = rows.filter(rowHasContent).length;
  const discard = () => { clearDraft(personId); setSummary([]); setRows([newRow()]); };
  const { toast } = useToast();
  const mutation = useMutation({
    mutationFn: async (items: Row[]) => {
      const { data, error } = await supabase.functions.invoke("kudos-send", { body: { items: items.map(({ key: _key, ...item }) => item) } });
      if (error) throw error;
      if (data?.error) throw new Error(data.error);
      return data.results as Result[];
    },
    onSuccess: () => {
      for (const queryKey of [["kudos_feed"], ["leaderboard"], ["my_points"], ["engagement_monthly_report"]]) qc.invalidateQueries({ queryKey });
    },
  });
  const update = (key: string, patch: Partial<Row>) => setRows((prev) => prev.map((row) => row.key === key ? { ...row, ...patch } : row));
  const submit = async () => {
    try {
      const results = await mutation.mutateAsync(rows);
      const retry: Row[] = [];
      const messages = results.map((result) => {
        const row = rows[result.index];
        if (result.error) { retry.push(row); return `Mensagem ${result.index + 1}: ${result.error}`; }
        const data = result.data!;
        if (data.failed_recipients?.length) retry.push({ ...row, to_person_ids: data.failed_recipients });
        return `Mensagem ${result.index + 1}: ${data.count} enviado(s), ${data.deduped_count} já registrado(s)${data.failed_recipients?.length ? `, ${data.failed_recipients.length} falha(s)` : ""}.${data.channel_error ? ` ${data.channel_error}` : ""}`;
      });
      setSummary(messages);
      setRows(retry.length ? retry : [newRow()]);
    } catch (error: any) {
      toast({ title: "Não foi possível enviar o lote", description: error.message, variant: "destructive" });
    }
  };
  const valid = rows.every((row) => row.to_person_ids.length > 0 && row.message.trim().length > 0 && row.message.length <= 500);

  return <Dialog open={open} onOpenChange={(value) => { if (!mutation.isPending) setOpen(value); }}>
    <DialogTrigger asChild><Button variant="outline" className="gap-2"><Layers className="h-4 w-4" /> Envio em lote{draftCount > 0 && <Badge variant="secondary">Rascunho ({draftCount})</Badge>}</Button></DialogTrigger>
    <DialogContent className="max-w-3xl max-h-[90vh] overflow-y-auto" onInteractOutside={(event) => { if (mutation.isPending) event.preventDefault(); }}>
      <DialogHeader><DialogTitle>Enviar biscoitos em lote</DialogTitle><DialogDescription>Até 20 mensagens diferentes. Cada mensagem marcada para #time será publicada separadamente, no formato habitual.</DialogDescription></DialogHeader>
      {summary.length > 0 && <div role="status" className="rounded-md border bg-muted p-3 text-sm space-y-1"><p className="font-medium">Resultado do lote</p>{summary.map((line, index) => <p key={index}>{line}</p>)}<p>Somente os envios que falharam permanecem preenchidos para revisão.</p></div>}
      <div className="flex items-center justify-between gap-3 flex-wrap text-sm text-muted-foreground">
        <p aria-live="polite">{savedAt === false ? "Não foi possível salvar o rascunho neste navegador." : draftHasContent(rows) && savedAt ? `Rascunho salvo automaticamente às ${new Date(savedAt).toLocaleTimeString("pt-BR", { hour: "2-digit", minute: "2-digit" })}. Ele fica guardado neste navegador até o envio.` : "O que você preencher é salvo automaticamente como rascunho."}</p>
        {draftHasContent(rows) && <AlertDialog><AlertDialogTrigger asChild><Button variant="ghost" size="sm" disabled={mutation.isPending}>Descartar rascunho</Button></AlertDialogTrigger>
          <AlertDialogContent><AlertDialogHeader><AlertDialogTitle>Descartar rascunho?</AlertDialogTitle><AlertDialogDescription>Todas as mensagens preenchidas e ainda não enviadas serão apagadas.</AlertDialogDescription></AlertDialogHeader>
            <AlertDialogFooter><AlertDialogCancel>Manter rascunho</AlertDialogCancel><AlertDialogAction onClick={discard}>Descartar</AlertDialogAction></AlertDialogFooter></AlertDialogContent></AlertDialog>}
      </div>
      {isError && <p role="alert" className="text-destructive">Não foi possível carregar os colegas ativos.</p>}
      <fieldset disabled={mutation.isPending} className="space-y-4">
        {rows.map((row, index) => {
          const multi = row.category === "teamwork" || row.category === "delivery";
          const selectedNames = options.filter((person) => row.to_person_ids.includes(person.id)).map((person) => person.nome);
          return <section key={row.key} aria-label={`Biscoito ${index + 1}`} className="rounded-lg border p-4 space-y-3">
            <div className="flex justify-between items-center"><h3 className="font-medium">Biscoito {index + 1}</h3><Button variant="ghost" size="icon" aria-label={`Remover biscoito ${index + 1}`} disabled={rows.length === 1 || mutation.isPending} onClick={() => setRows((prev) => prev.filter((item) => item.key !== row.key))}><Trash2 className="h-4 w-4" /></Button></div>
            <Label htmlFor={`category-${row.key}`}>Categoria</Label>
            <Select value={row.category} disabled={mutation.isPending} onValueChange={(value: KudosCategory) => update(row.key, { category: value, to_person_ids: value === "teamwork" || value === "delivery" ? row.to_person_ids : row.to_person_ids.slice(0, 1) })}>
              <SelectTrigger id={`category-${row.key}`}><SelectValue /></SelectTrigger><SelectContent>{Object.entries(categories).map(([key, label]) => <SelectItem key={key} value={key}>{label}</SelectItem>)}</SelectContent>
            </Select>
            <Label>Para quem</Label>
            <Popover><PopoverTrigger asChild><Button variant="outline" role="combobox" aria-label={`Destinatários do biscoito ${index + 1}`} disabled={isLoading || isError || mutation.isPending} className="w-full justify-start whitespace-normal h-auto min-h-10 text-left">{selectedNames.length ? selectedNames.join(", ") : "Escolha os colegas ativos"}</Button></PopoverTrigger>
              <PopoverContent aria-label={`Colegas do biscoito ${index + 1}`} className="w-80 p-0"><Command><CommandInput placeholder="Buscar colega..." /><CommandList><CommandEmpty>Ninguém encontrado.</CommandEmpty><CommandGroup>{options.map((person) => {
                const selected = row.to_person_ids.includes(person.id);
                return <CommandItem key={person.id} value={person.nome} disabled={!selected && multi && row.to_person_ids.length >= 10} onSelect={() => update(row.key, { to_person_ids: selected ? row.to_person_ids.filter((id) => id !== person.id) : multi ? [...row.to_person_ids, person.id] : [person.id] })}><Check className={`mr-2 h-4 w-4 ${selected ? "opacity-100" : "opacity-0"}`} />{person.nome}</CommandItem>;
              })}</CommandGroup></CommandList></Command></PopoverContent>
            </Popover>
            <p className="text-xs text-muted-foreground">{multi ? "Até 10 colegas nesta mensagem." : "Um colega por mensagem nesta categoria."}</p>
            <Label htmlFor={`message-${row.key}`}>Mensagem</Label><Textarea id={`message-${row.key}`} value={row.message} maxLength={500} onChange={(event) => update(row.key, { message: event.target.value })} /><p className="text-xs text-muted-foreground text-right">{row.message.length}/500</p>
            <div className="flex items-center gap-2"><Checkbox id={`share-${row.key}`} checked={row.post_to_channel === "#time"} disabled={mutation.isPending} onCheckedChange={(checked) => update(row.key, { post_to_channel: checked === true ? "#time" : null })} /><Label htmlFor={`share-${row.key}`}>Postar em #time</Label></div>
          </section>;
        })}
        <div className="flex items-center justify-between gap-3 flex-wrap"><Button variant="outline" disabled={rows.length >= 20 || mutation.isPending} onClick={() => setRows((prev) => [...prev, newRow()])}><Plus className="h-4 w-4 mr-2" /> Adicionar biscoito</Button><span className="text-sm text-muted-foreground">{rows.length}/20 mensagens</span><Button disabled={!valid || mutation.isPending || isError || isLoading} onClick={submit}>{mutation.isPending ? "Enviando lote..." : `Enviar ${rows.length} biscoito(s) 🍪`}</Button></div>
      </fieldset>
    </DialogContent>
  </Dialog>;
}
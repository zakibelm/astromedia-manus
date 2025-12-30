import { useState } from "react";
import { useTranslation } from "react-i18next";
import { Link } from "wouter";
import { Bot, Plus, Play, Settings, Database, ArrowLeft, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { trpc } from "@/lib/trpc";
import { toast } from "sonner";

export default function Agents() {
  const { t } = useTranslation();
  const [selectedAgent, setSelectedAgent] = useState<number | null>(null);

  const { data: agents, isLoading, refetch } = trpc.agents.list.useQuery();
  const deleteMutation = trpc.agents.delete.useMutation({
    onSuccess: () => {
      toast.success(t("common.success"));
      refetch();
    },
    onError: (error) => {
      toast.error(error.message);
    },
  });

  const handleDelete = (id: number) => {
    if (confirm(t("agents.delete") + "?")) {
      deleteMutation.mutate({ id });
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900">
      {/* Header */}
      <header className="glass-strong border-b border-white/10">
        <div className="container py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <Link href="/">
                <Button variant="ghost" size="icon" className="text-slate-300 hover:text-white">
                  <ArrowLeft className="w-5 h-5" />
                </Button>
              </Link>
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-blue-500 to-blue-600 flex items-center justify-center">
                  <Bot className="w-6 h-6 text-white" />
                </div>
                <div>
                  <h1 className="text-2xl font-bold text-white">{t("agents.title")}</h1>
                  <p className="text-sm text-slate-400">{t("agents.subtitle")}</p>
                </div>
              </div>
            </div>

            <Link href="/agents/new">
              <Button className="bg-blue-600 hover:bg-blue-700">
                <Plus className="w-4 h-4 mr-2" />
                {t("agents.create")}
              </Button>
            </Link>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="container py-8">
        {isLoading ? (
          <div className="flex items-center justify-center h-64">
            <div className="text-slate-400">{t("common.loading")}</div>
          </div>
        ) : agents && agents.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {agents.map((agent) => (
              <Card key={agent.id} className="glass-strong border-white/10 hover:border-blue-500/50 transition-all">
                <CardHeader>
                  <div className="flex items-start justify-between">
                    <div className="flex items-center gap-3">
                      <div className="w-12 h-12 rounded-lg bg-blue-500/20 flex items-center justify-center">
                        <Bot className="w-6 h-6 text-blue-400" />
                      </div>
                      <div>
                        <CardTitle className="text-white">{agent.name}</CardTitle>
                        <CardDescription className="text-slate-400">{agent.role}</CardDescription>
                      </div>
                    </div>
                    <Badge variant={agent.isActive ? "default" : "secondary"}>
                      {agent.isActive ? t("agents.isActive") : "Inactive"}
                    </Badge>
                  </div>
                </CardHeader>
                <CardContent>
                  <p className="text-slate-300 text-sm mb-4 line-clamp-2">{agent.description}</p>
                  
                  <div className="space-y-2 mb-4">
                    <div className="flex items-center gap-2 text-sm">
                      <span className="text-slate-400">{t("agents.modelPolicy")}:</span>
                      <Badge variant="outline" className="text-xs">{agent.modelPolicy}</Badge>
                    </div>
                    {agent.defaultModel && (
                      <div className="flex items-center gap-2 text-sm">
                        <span className="text-slate-400">{t("agents.defaultModel")}:</span>
                        <span className="text-slate-300 text-xs">{agent.defaultModel}</span>
                      </div>
                    )}
                  </div>

                  <div className="flex gap-2">
                    <Link href={`/agents/${agent.id}`} className="flex-1">
                      <Button variant="outline" size="sm" className="w-full">
                        <Settings className="w-4 h-4 mr-2" />
                        {t("common.edit")}
                      </Button>
                    </Link>
                    <Link href={`/agents/${agent.id}/rag`} className="flex-1">
                      <Button variant="outline" size="sm" className="w-full">
                        <Database className="w-4 h-4 mr-2" />
                        RAG
                      </Button>
                    </Link>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => handleDelete(agent.id)}
                      className="text-red-400 hover:text-red-300"
                    >
                      <Trash2 className="w-4 h-4" />
                    </Button>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        ) : (
          <div className="flex flex-col items-center justify-center h-64 glass rounded-xl">
            <Bot className="w-16 h-16 text-slate-600 mb-4" />
            <h3 className="text-xl font-semibold text-slate-300 mb-2">{t("agents.noAgents")}</h3>
            <p className="text-slate-400 mb-6">{t("agents.createFirst")}</p>
            <Link href="/agents/new">
              <Button className="bg-blue-600 hover:bg-blue-700">
                <Plus className="w-4 h-4 mr-2" />
                {t("agents.create")}
              </Button>
            </Link>
          </div>
        )}

        {/* Pre-configured Agent Templates */}
        <div className="mt-12">
          <h2 className="text-2xl font-bold text-white mb-6">{t("agents.title")} Templates</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <Card className="glass border-white/10">
              <CardHeader>
                <CardTitle className="text-white flex items-center gap-2">
                  <Bot className="w-5 h-5 text-blue-400" />
                  Echo-ACM
                </CardTitle>
                <CardDescription className="text-slate-400">
                  Autonomous Community Manager
                </CardDescription>
              </CardHeader>
              <CardContent>
                <p className="text-slate-300 text-sm mb-4">
                  Gère automatiquement les interactions communautaires avec analyse de sentiment et conformité de marque.
                </p>
                <div className="space-y-2 text-sm">
                  <div className="flex items-center gap-2">
                    <span className="text-slate-400">Entrées:</span>
                    <span className="text-slate-300">post_id, comment_stream</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="text-slate-400">Sorties:</span>
                    <span className="text-slate-300">reply, sentiment_score, compliance_flag</span>
                  </div>
                </div>
                <Button className="w-full mt-4 bg-blue-600 hover:bg-blue-700">
                  <Plus className="w-4 h-4 mr-2" />
                  Utiliser ce template
                </Button>
              </CardContent>
            </Card>

            <Card className="glass border-white/10">
              <CardHeader>
                <CardTitle className="text-white flex items-center gap-2">
                  <Bot className="w-5 h-5 text-purple-400" />
                  Vinci-X
                </CardTitle>
                <CardDescription className="text-slate-400">
                  Creative Optimization Agent
                </CardDescription>
              </CardHeader>
              <CardContent>
                <p className="text-slate-300 text-sm mb-4">
                  Optimise automatiquement les assets créatifs basés sur les métriques de performance.
                </p>
                <div className="space-y-2 text-sm">
                  <div className="flex items-center gap-2">
                    <span className="text-slate-400">Entrées:</span>
                    <span className="text-slate-300">creative_asset, performance_metrics</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="text-slate-400">Sorties:</span>
                    <span className="text-slate-300">optimized_asset, change_log</span>
                  </div>
                </div>
                <Button className="w-full mt-4 bg-purple-600 hover:bg-purple-700">
                  <Plus className="w-4 h-4 mr-2" />
                  Utiliser ce template
                </Button>
              </CardContent>
            </Card>
          </div>
        </div>
      </main>
    </div>
  );
}

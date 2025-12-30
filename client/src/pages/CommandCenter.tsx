import { useTranslation } from "react-i18next";
import { Link } from "wouter";
import { MonitorDot, ArrowLeft, Activity, AlertCircle, CheckCircle, TrendingUp } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { trpc } from "@/lib/trpc";
import { LineChart, Line, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from "recharts";

export default function CommandCenter() {
  const { t } = useTranslation();

  const { data: telemetryEvents } = trpc.telemetry.events.useQuery({ limit: 100 });
  const { data: agents } = trpc.agents.list.useQuery();

  // Calculate metrics
  const totalExecutions = telemetryEvents?.filter(e => e.eventType === "execution_complete").length || 0;
  const successfulExecutions = telemetryEvents?.filter(
    e => e.eventType === "execution_complete" && e.severity === "info"
  ).length || 0;
  const successRate = totalExecutions > 0 ? ((successfulExecutions / totalExecutions) * 100).toFixed(1) : "0";

  // Prepare chart data
  const executionData = telemetryEvents
    ?.filter(e => e.eventType === "execution_complete")
    .slice(0, 10)
    .reverse()
    .map((event, index) => ({
      name: `#${index + 1}`,
      confidence: (event.eventData as any)?.confidence || 0,
      tokens: (event.eventData as any)?.tokens || 0,
    })) || [];

  const agentPerformanceData = agents?.map(agent => {
    const agentEvents = telemetryEvents?.filter(e => e.agentId === agent.id) || [];
    const executions = agentEvents.filter(e => e.eventType === "execution_complete").length;
    const successful = agentEvents.filter(
      e => e.eventType === "execution_complete" && e.severity === "info"
    ).length;
    
    return {
      name: agent.name.slice(0, 15),
      executions,
      success: successful,
    };
  }) || [];

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900">
      {/* Header */}
      <header className="glass-strong border-b border-white/10">
        <div className="container py-4">
          <div className="flex items-center gap-4">
            <Link href="/">
              <Button variant="ghost" size="icon" className="text-slate-300 hover:text-white">
                <ArrowLeft className="w-5 h-5" />
              </Button>
            </Link>
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-green-500 to-green-600 flex items-center justify-center animate-pulse-glow">
                <MonitorDot className="w-6 h-6 text-white" />
              </div>
              <div>
                <h1 className="text-2xl font-bold text-white">{t("commandCenter.title")}</h1>
                <p className="text-sm text-slate-400">{t("commandCenter.subtitle")}</p>
              </div>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="container py-8">
        {/* Key Metrics */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <Card className="glass border-white/10 hud-border">
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium text-slate-400">
                {t("commandCenter.metrics.totalExecutions")}
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold hud-text">{totalExecutions}</div>
              <div className="flex items-center gap-2 mt-2">
                <TrendingUp className="w-4 h-4 text-green-400" />
                <span className="text-sm text-green-400">+12% vs hier</span>
              </div>
            </CardContent>
          </Card>

          <Card className="glass border-white/10 hud-border">
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium text-slate-400">
                {t("commandCenter.metrics.successRate")}
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold text-green-400">{successRate}%</div>
              <div className="flex items-center gap-2 mt-2">
                <CheckCircle className="w-4 h-4 text-green-400" />
                <span className="text-sm text-slate-400">{successfulExecutions}/{totalExecutions}</span>
              </div>
            </CardContent>
          </Card>

          <Card className="glass border-white/10 hud-border">
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium text-slate-400">
                {t("commandCenter.metrics.avgConfidence")}
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold text-blue-400">0.87</div>
              <div className="flex items-center gap-2 mt-2">
                <Activity className="w-4 h-4 text-blue-400" />
                <span className="text-sm text-slate-400">Haute confiance</span>
              </div>
            </CardContent>
          </Card>

          <Card className="glass border-white/10 hud-border">
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium text-slate-400">
                {t("commandCenter.metrics.avgTokens")}
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold text-purple-400">1.2K</div>
              <div className="flex items-center gap-2 mt-2">
                <Activity className="w-4 h-4 text-purple-400" />
                <span className="text-sm text-slate-400">Par exécution</span>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Charts */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-8">
          <Card className="glass border-white/10">
            <CardHeader>
              <CardTitle className="text-white">{t("commandCenter.performance")}</CardTitle>
              <CardDescription className="text-slate-400">
                Confiance et tokens des dernières exécutions
              </CardDescription>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={300}>
                <LineChart data={executionData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#334155" />
                  <XAxis dataKey="name" stroke="#94a3b8" />
                  <YAxis stroke="#94a3b8" />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: "#1e293b",
                      border: "1px solid #334155",
                      borderRadius: "8px",
                    }}
                  />
                  <Line type="monotone" dataKey="confidence" stroke="#3b82f6" strokeWidth={2} />
                </LineChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>

          <Card className="glass border-white/10">
            <CardHeader>
              <CardTitle className="text-white">{t("commandCenter.agents")}</CardTitle>
              <CardDescription className="text-slate-400">
                Performance par agent
              </CardDescription>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={300}>
                <BarChart data={agentPerformanceData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#334155" />
                  <XAxis dataKey="name" stroke="#94a3b8" />
                  <YAxis stroke="#94a3b8" />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: "#1e293b",
                      border: "1px solid #334155",
                      borderRadius: "8px",
                    }}
                  />
                  <Bar dataKey="executions" fill="#8b5cf6" />
                  <Bar dataKey="success" fill="#10b981" />
                </BarChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        </div>

        {/* Active Agents Status */}
        <Card className="glass border-white/10 mb-8">
          <CardHeader>
            <CardTitle className="text-white">{t("commandCenter.agents")}</CardTitle>
            <CardDescription className="text-slate-400">
              État en temps réel des agents
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {agents?.map((agent) => {
                const agentEvents = telemetryEvents?.filter(e => e.agentId === agent.id) || [];
                const lastEvent = agentEvents[0];
                const isActive = agent.isActive;

                return (
                  <div
                    key={agent.id}
                    className="flex items-center justify-between p-4 rounded-lg bg-slate-800/30 hover:bg-slate-800/50 transition-colors"
                  >
                    <div className="flex items-center gap-4">
                      <div className={`w-3 h-3 rounded-full ${isActive ? "bg-green-400 animate-pulse" : "bg-slate-600"}`} />
                      <div>
                        <div className="font-medium text-white">{agent.name}</div>
                        <div className="text-sm text-slate-400">{agent.role}</div>
                      </div>
                    </div>

                    <div className="flex items-center gap-4">
                      <div className="text-right">
                        <div className="text-sm text-slate-400">Dernière exécution</div>
                        <div className="text-sm text-white">
                          {lastEvent ? new Date(lastEvent.timestamp).toLocaleTimeString() : "N/A"}
                        </div>
                      </div>
                      <Badge variant={isActive ? "default" : "secondary"}>
                        {isActive ? "Actif" : "Inactif"}
                      </Badge>
                    </div>
                  </div>
                );
              })}

              {(!agents || agents.length === 0) && (
                <div className="text-center py-8 text-slate-400">
                  Aucun agent configuré
                </div>
              )}
            </div>
          </CardContent>
        </Card>

        {/* Recent Events */}
        <Card className="glass border-white/10">
          <CardHeader>
            <CardTitle className="text-white">{t("commandCenter.telemetry.events")}</CardTitle>
            <CardDescription className="text-slate-400">
              Événements récents du système
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {telemetryEvents?.slice(0, 10).map((event) => (
                <div
                  key={event.id}
                  className="flex items-start gap-4 p-3 rounded-lg bg-slate-800/30 hover:bg-slate-800/50 transition-colors"
                >
                  <div className="flex-shrink-0 mt-1">
                    {event.severity === "info" && <CheckCircle className="w-5 h-5 text-green-400" />}
                    {event.severity === "warning" && <AlertCircle className="w-5 h-5 text-yellow-400" />}
                    {event.severity === "error" && <AlertCircle className="w-5 h-5 text-red-400" />}
                  </div>

                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-1">
                      <span className="font-medium text-white">{event.eventType}</span>
                      <Badge variant="outline" className="text-xs">
                        {event.severity}
                      </Badge>
                    </div>
                    {(event.eventData as any)?.message && (
                      <p className="text-sm text-slate-400">{(event.eventData as any)?.message}</p>
                    )}
                  </div>

                  <div className="flex-shrink-0 text-right">
                    <div className="text-xs text-slate-500">
                      {new Date(event.timestamp).toLocaleString()}
                    </div>
                  </div>
                </div>
              ))}

              {(!telemetryEvents || telemetryEvents.length === 0) && (
                <div className="text-center py-8 text-slate-400">
                  Aucun événement récent
                </div>
              )}
            </div>
          </CardContent>
        </Card>
      </main>
    </div>
  );
}

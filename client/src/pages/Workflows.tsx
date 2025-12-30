import { useState, useCallback } from "react";
import { useTranslation } from "react-i18next";
import { Link } from "wouter";
import ReactFlow, {
  Node,
  Edge,
  addEdge,
  Connection,
  useNodesState,
  useEdgesState,
  Controls,
  Background,
  BackgroundVariant,
} from "reactflow";
import "reactflow/dist/style.css";
import { Workflow, Plus, ArrowLeft, Play, Save, Trash2, Settings2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { trpc } from "@/lib/trpc";
import { toast } from "sonner";

export default function Workflows() {
  const { t } = useTranslation();
  const [isCreating, setIsCreating] = useState(false);
  const [workflowName, setWorkflowName] = useState("");
  const [workflowDescription, setWorkflowDescription] = useState("");
  const [systemPrompt, setSystemPrompt] = useState("");

  const { data: workflows, isLoading, refetch } = trpc.workflows.list.useQuery();
  const { data: agents } = trpc.agents.list.useQuery();

  const deleteMutation = trpc.workflows.delete.useMutation({
    onSuccess: () => {
      toast.success(t("common.success"));
      refetch();
    },
    onError: (error) => {
      toast.error(error.message);
    },
  });

  const createMutation = trpc.workflows.create.useMutation({
    onSuccess: () => {
      toast.success(t("common.success"));
      setIsCreating(false);
      setWorkflowName("");
      setWorkflowDescription("");
      setSystemPrompt("");
      refetch();
    },
    onError: (error) => {
      toast.error(error.message);
    },
  });

  const handleDelete = (id: number) => {
    if (confirm(t("workflows.delete") + "?")) {
      deleteMutation.mutate({ id });
    }
  };

  const handleCreate = () => {
    if (!workflowName.trim()) {
      toast.error("Le nom du workflow est requis");
      return;
    }

    createMutation.mutate({
      name: workflowName,
      description: workflowDescription,
      systemPrompt,
      nodes: [],
      edges: [],
    });
  };

  if (isCreating) {
    return <WorkflowBuilder onBack={() => setIsCreating(false)} agents={agents || []} />;
  }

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
                <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-purple-500 to-purple-600 flex items-center justify-center">
                  <Workflow className="w-6 h-6 text-white" />
                </div>
                <div>
                  <h1 className="text-2xl font-bold text-white">{t("workflows.title")}</h1>
                  <p className="text-sm text-slate-400">{t("workflows.subtitle")}</p>
                </div>
              </div>
            </div>

            <Button className="bg-purple-600 hover:bg-purple-700" onClick={() => setIsCreating(true)}>
              <Plus className="w-4 h-4 mr-2" />
              {t("workflows.create")}
            </Button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="container py-8">
        {isLoading ? (
          <div className="flex items-center justify-center h-64">
            <div className="text-slate-400">{t("common.loading")}</div>
          </div>
        ) : workflows && workflows.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {workflows.map((workflow) => (
              <Card key={workflow.id} className="glass-strong border-white/10 hover:border-purple-500/50 transition-all">
                <CardHeader>
                  <div className="flex items-start justify-between">
                    <div className="flex items-center gap-3">
                      <div className="w-12 h-12 rounded-lg bg-purple-500/20 flex items-center justify-center">
                        <Workflow className="w-6 h-6 text-purple-400" />
                      </div>
                      <div>
                        <CardTitle className="text-white">{workflow.name}</CardTitle>
                        <CardDescription className="text-slate-400">
                          {workflow.status === "draft" && t("workflows.draft")}
                          {workflow.status === "active" && t("workflows.active")}
                          {workflow.status === "paused" && t("workflows.paused")}
                          {workflow.status === "archived" && t("workflows.archived")}
                        </CardDescription>
                      </div>
                    </div>
                    <Badge variant={workflow.status === "active" ? "default" : "secondary"}>
                      {workflow.status}
                    </Badge>
                  </div>
                </CardHeader>
                <CardContent>
                  <p className="text-slate-300 text-sm mb-4 line-clamp-2">{workflow.description}</p>

                  {workflow.objective && (
                    <div className="mb-4 p-3 rounded-lg bg-slate-800/50">
                      <p className="text-xs text-slate-400 mb-1">{t("workflows.objective")}</p>
                      <p className="text-sm text-slate-300">{workflow.objective}</p>
                    </div>
                  )}

                  <div className="flex gap-2">
                    <Link href={`/workflows/${workflow.id}`} className="flex-1">
                      <Button variant="outline" size="sm" className="w-full">
                        <Settings2 className="w-4 h-4 mr-2" />
                        {t("common.edit")}
                      </Button>
                    </Link>
                    <Button variant="outline" size="sm" className="flex-1">
                      <Play className="w-4 h-4 mr-2" />
                      {t("agents.execute")}
                    </Button>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => handleDelete(workflow.id)}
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
            <Workflow className="w-16 h-16 text-slate-600 mb-4" />
            <h3 className="text-xl font-semibold text-slate-300 mb-2">{t("workflows.noWorkflows")}</h3>
            <p className="text-slate-400 mb-6">{t("workflows.createFirst")}</p>
            <Button className="bg-purple-600 hover:bg-purple-700" onClick={() => setIsCreating(true)}>
              <Plus className="w-4 h-4 mr-2" />
              {t("workflows.create")}
            </Button>
          </div>
        )}
      </main>
    </div>
  );
}

// Workflow Builder Component with Drag-and-Drop
function WorkflowBuilder({ onBack, agents }: { onBack: () => void; agents: any[] }) {
  const { t } = useTranslation();
  const [nodes, setNodes, onNodesChange] = useNodesState([]);
  const [edges, setEdges, onEdgesChange] = useEdgesState([]);
  const [workflowName, setWorkflowName] = useState("");
  const [systemPrompt, setSystemPrompt] = useState("");

  const onConnect = useCallback(
    (params: Connection) => setEdges((eds) => addEdge(params, eds)),
    [setEdges]
  );

  const onDragOver = useCallback((event: React.DragEvent) => {
    event.preventDefault();
    event.dataTransfer.dropEffect = "move";
  }, []);

  const onDrop = useCallback(
    (event: React.DragEvent) => {
      event.preventDefault();

      const agentData = event.dataTransfer.getData("application/reactflow");
      if (!agentData) return;

      const agent = JSON.parse(agentData);
      const position = {
        x: event.clientX - 250,
        y: event.clientY - 100,
      };

      const newNode: Node = {
        id: `${agent.id}-${Date.now()}`,
        type: "default",
        position,
        data: {
          label: (
            <div className="px-4 py-2">
              <div className="font-semibold">{agent.name}</div>
              <div className="text-xs text-slate-500">{agent.role}</div>
            </div>
          ),
        },
      };

      setNodes((nds) => nds.concat(newNode));
    },
    [setNodes]
  );

  const onDragStart = (event: React.DragEvent, agent: any) => {
    event.dataTransfer.setData("application/reactflow", JSON.stringify(agent));
    event.dataTransfer.effectAllowed = "move";
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900">
      {/* Header */}
      <header className="glass-strong border-b border-white/10">
        <div className="container py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <Button variant="ghost" size="icon" onClick={onBack} className="text-slate-300 hover:text-white">
                <ArrowLeft className="w-5 h-5" />
              </Button>
              <div>
                <h1 className="text-2xl font-bold text-white">{t("workflows.wizard.title")}</h1>
                <p className="text-sm text-slate-400">{t("workflows.wizard.step3")}</p>
              </div>
            </div>

            <Button className="bg-purple-600 hover:bg-purple-700">
              <Save className="w-4 h-4 mr-2" />
              {t("common.save")}
            </Button>
          </div>
        </div>
      </header>

      <div className="flex h-[calc(100vh-80px)]">
        {/* Sidebar - Available Agents */}
        <aside className="w-80 glass-strong border-r border-white/10 p-6 overflow-y-auto">
          <h2 className="text-lg font-semibold text-white mb-4">{t("workflows.wizard.availableAgents")}</h2>

          <div className="space-y-4 mb-6">
            <div>
              <label className="text-sm text-slate-400 mb-2 block">{t("workflows.name")}</label>
              <Input
                value={workflowName}
                onChange={(e) => setWorkflowName(e.target.value)}
                placeholder="Mon workflow"
                className="bg-slate-800/50 border-slate-700"
              />
            </div>

            <div>
              <label className="text-sm text-slate-400 mb-2 block">{t("workflows.systemPrompt")}</label>
              <Textarea
                value={systemPrompt}
                onChange={(e) => setSystemPrompt(e.target.value)}
                placeholder="Décrivez le rôle, la mission et la recherche du workflow..."
                className="bg-slate-800/50 border-slate-700 min-h-[100px]"
              />
            </div>
          </div>

          <div className="space-y-3">
            {agents.map((agent) => (
              <div
                key={agent.id}
                draggable
                onDragStart={(e) => onDragStart(e, agent)}
                className="glass p-4 rounded-lg cursor-move hover:border-purple-500/50 transition-all"
              >
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded bg-blue-500/20 flex items-center justify-center flex-shrink-0">
                    <span className="text-blue-400 text-xs font-bold">{agent.name[0]}</span>
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="font-medium text-white text-sm truncate">{agent.name}</div>
                    <div className="text-xs text-slate-400 truncate">{agent.role}</div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </aside>

        {/* Main Canvas */}
        <main className="flex-1 relative">
          <div className="absolute inset-0">
            <ReactFlow
              nodes={nodes}
              edges={edges}
              onNodesChange={onNodesChange}
              onEdgesChange={onEdgesChange}
              onConnect={onConnect}
              onDrop={onDrop}
              onDragOver={onDragOver}
              fitView
              className="bg-slate-900/50"
            >
              <Controls className="bg-slate-800 border-slate-700" />
              <Background variant={BackgroundVariant.Dots} gap={12} size={1} color="#475569" />
            </ReactFlow>
          </div>

          {nodes.length === 0 && (
            <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
              <div className="text-center">
                <Workflow className="w-16 h-16 text-slate-600 mx-auto mb-4" />
                <p className="text-slate-400 text-lg">{t("workflows.wizard.dragAgent")}</p>
              </div>
            </div>
          )}
        </main>
      </div>
    </div>
  );
}

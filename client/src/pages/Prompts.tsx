import { useState } from "react";
import { useTranslation } from "react-i18next";
import { Link } from "wouter";
import { FileText, ArrowLeft, Plus, Copy, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { trpc } from "@/lib/trpc";
import { toast } from "sonner";

export default function Prompts() {
  const { t } = useTranslation();

  const { data: prompts, isLoading } = trpc.prompts.list.useQuery();
  const { data: publicPrompts } = trpc.prompts.public.useQuery();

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
                <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-yellow-500 to-yellow-600 flex items-center justify-center">
                  <FileText className="w-6 h-6 text-white" />
                </div>
                <div>
                  <h1 className="text-2xl font-bold text-white">{t("prompts.title")}</h1>
                  <p className="text-sm text-slate-400">{t("prompts.subtitle")}</p>
                </div>
              </div>
            </div>

            <Button className="bg-yellow-600 hover:bg-yellow-700">
              <Plus className="w-4 h-4 mr-2" />
              {t("prompts.create")}
            </Button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="container py-8">
        {/* My Prompts */}
        <section className="mb-12">
          <h2 className="text-xl font-bold text-white mb-6">Mes templates</h2>
          {isLoading ? (
            <div className="text-slate-400">{t("common.loading")}</div>
          ) : prompts && prompts.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {prompts.map((prompt) => (
                <Card key={prompt.id} className="glass border-white/10 hover:border-yellow-500/50 transition-all">
                  <CardHeader>
                    <div className="flex items-start justify-between">
                      <div>
                        <CardTitle className="text-white">{prompt.name}</CardTitle>
                        <CardDescription className="text-slate-400">{prompt.category}</CardDescription>
                      </div>
                      {prompt.isPublic && (
                        <Badge variant="outline">Public</Badge>
                      )}
                    </div>
                  </CardHeader>
                  <CardContent>
                    <p className="text-slate-300 text-sm mb-4 line-clamp-3">{prompt.description}</p>
                    
                    <div className="flex items-center gap-2 mb-4 text-xs text-slate-400">
                      <span>{t("prompts.usageCount")}: {prompt.usageCount || 0}</span>
                      {prompt.variables && prompt.variables.length > 0 && (
                        <>
                          <span>•</span>
                          <span>{prompt.variables.length} variables</span>
                        </>
                      )}
                    </div>

                    <div className="flex gap-2">
                      <Button variant="outline" size="sm" className="flex-1">
                        <Copy className="w-4 h-4 mr-2" />
                        Utiliser
                      </Button>
                      <Button variant="outline" size="sm">
                        <Trash2 className="w-4 h-4" />
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          ) : (
            <div className="flex flex-col items-center justify-center h-48 glass rounded-xl">
              <FileText className="w-12 h-12 text-slate-600 mb-3" />
              <p className="text-slate-400">{t("prompts.noPrompts")}</p>
            </div>
          )}
        </section>

        {/* Public Templates */}
        <section>
          <h2 className="text-xl font-bold text-white mb-6">Templates publics</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {publicPrompts?.slice(0, 6).map((prompt) => (
              <Card key={prompt.id} className="glass border-white/10">
                <CardHeader>
                  <CardTitle className="text-white">{prompt.name}</CardTitle>
                  <CardDescription className="text-slate-400">{prompt.category}</CardDescription>
                </CardHeader>
                <CardContent>
                  <p className="text-slate-300 text-sm mb-4 line-clamp-3">{prompt.description}</p>
                  <Button variant="outline" size="sm" className="w-full">
                    <Copy className="w-4 h-4 mr-2" />
                    Copier
                  </Button>
                </CardContent>
              </Card>
            ))}
          </div>
        </section>
      </main>
    </div>
  );
}

import { useTranslation } from "react-i18next";
import { Link } from "wouter";
import { Shield, ArrowLeft, AlertTriangle, CheckCircle, XCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { trpc } from "@/lib/trpc";

export default function BrandSafety() {
  const { t } = useTranslation();

  const { data: rules, isLoading } = trpc.brandSafety.listRules.useQuery();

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
              <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-red-500 to-red-600 flex items-center justify-center">
                <Shield className="w-6 h-6 text-white" />
              </div>
              <div>
                <h1 className="text-2xl font-bold text-white">{t("brandSafety.title")}</h1>
                <p className="text-sm text-slate-400">{t("brandSafety.subtitle")}</p>
              </div>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="container py-8">
        {/* Overview Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          <Card className="glass border-white/10">
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium text-slate-400">
                {t("brandSafety.metrics.totalValidations")}
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold text-white">1,247</div>
              <div className="flex items-center gap-2 mt-2">
                <CheckCircle className="w-4 h-4 text-green-400" />
                <span className="text-sm text-green-400">+8% vs hier</span>
              </div>
            </CardContent>
          </Card>

          <Card className="glass border-white/10">
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium text-slate-400">
                {t("brandSafety.metrics.blocked")}
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold text-red-400">23</div>
              <div className="flex items-center gap-2 mt-2">
                <XCircle className="w-4 h-4 text-red-400" />
                <span className="text-sm text-slate-400">1.8% du total</span>
              </div>
            </CardContent>
          </Card>

          <Card className="glass border-white/10">
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium text-slate-400">
                {t("brandSafety.metrics.avgScore")}
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold text-green-400">0.94</div>
              <div className="flex items-center gap-2 mt-2">
                <CheckCircle className="w-4 h-4 text-green-400" />
                <span className="text-sm text-slate-400">Excellent</span>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Active Rules */}
        <Card className="glass border-white/10 mb-8">
          <CardHeader>
            <CardTitle className="text-white">{t("brandSafety.rules.title")}</CardTitle>
            <CardDescription className="text-slate-400">
              {t("brandSafety.rules.subtitle")}
            </CardDescription>
          </CardHeader>
          <CardContent>
            {isLoading ? (
              <div className="text-slate-400">{t("common.loading")}</div>
            ) : rules && rules.length > 0 ? (
              <div className="space-y-4">
                {rules.map((rule: any) => (
                  <div
                    key={rule.id}
                    className="flex items-center justify-between p-4 rounded-lg bg-slate-800/30"
                  >
                    <div className="flex-1">
                      <div className="flex items-center gap-3 mb-2">
                        <h3 className="font-medium text-white">{rule.name}</h3>
                        <Badge variant={rule.isActive ? "default" : "secondary"}>
                          {rule.isActive ? "Actif" : "Inactif"}
                        </Badge>
                        <Badge variant="outline" className="text-xs">
                          {rule.category}
                        </Badge>
                      </div>
                      {rule.description && (
                        <p className="text-sm text-slate-400 mb-3">{rule.description}</p>
                      )}
                      <div className="flex items-center gap-4 text-sm">
                        <div>
                          <span className="text-slate-400">Seuil: </span>
                          <span className="text-white">{rule.threshold}</span>
                        </div>
                        <div>
                          <span className="text-slate-400">Action: </span>
                          <span className="text-white">{rule.action}</span>
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center py-8 text-slate-400">
                {t("brandSafety.rules.noRules")}
              </div>
            )}
          </CardContent>
        </Card>

        {/* Validation Categories */}
        <Card className="glass border-white/10">
          <CardHeader>
            <CardTitle className="text-white">{t("brandSafety.categories.title")}</CardTitle>
            <CardDescription className="text-slate-400">
              Performance par catégorie de validation
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-6">
              <div>
                <div className="flex items-center justify-between mb-2">
                  <span className="text-sm text-white">Ton et image de marque</span>
                  <span className="text-sm text-slate-400">96%</span>
                </div>
                <Progress value={96} className="h-2" />
              </div>

              <div>
                <div className="flex items-center justify-between mb-2">
                  <span className="text-sm text-white">Conformité légale</span>
                  <span className="text-sm text-slate-400">98%</span>
                </div>
                <Progress value={98} className="h-2" />
              </div>

              <div>
                <div className="flex items-center justify-between mb-2">
                  <span className="text-sm text-white">Sensibilité culturelle</span>
                  <span className="text-sm text-slate-400">92%</span>
                </div>
                <Progress value={92} className="h-2" />
              </div>

              <div>
                <div className="flex items-center justify-between mb-2">
                  <span className="text-sm text-white">Risque réputationnel</span>
                  <span className="text-sm text-slate-400">89%</span>
                </div>
                <Progress value={89} className="h-2" />
              </div>
            </div>
          </CardContent>
        </Card>
      </main>
    </div>
  );
}

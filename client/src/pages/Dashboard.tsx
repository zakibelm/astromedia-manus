import { useTranslation } from "react-i18next";
import { useAuth } from "@/_core/hooks/useAuth";
import { Link } from "wouter";
import {
  Bot,
  Workflow,
  Palette,
  MonitorDot,
  FileText,
  Shield,
  Settings,
  LogOut,
  Languages,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { trpc } from "@/lib/trpc";

export default function Dashboard() {
  const { t, i18n } = useTranslation();
  const { user, logout } = useAuth();

  const toggleLanguage = () => {
    const newLang = i18n.language === "fr" ? "en" : "fr";
    i18n.changeLanguage(newLang);
  };

  // Fetch stats
  const { data: agents } = trpc.agents.list.useQuery();
  const { data: workflows } = trpc.workflows.list.useQuery();

  const navItems = [
    { icon: Bot, label: t("nav.agents"), href: "/agents", color: "text-blue-400" },
    { icon: Workflow, label: t("nav.workflows"), href: "/workflows", color: "text-purple-400" },
    { icon: Palette, label: t("nav.creativeLab"), href: "/creative-lab", color: "text-pink-400" },
    { icon: MonitorDot, label: t("nav.commandCenter"), href: "/command-center", color: "text-green-400" },
    { icon: FileText, label: t("nav.prompts"), href: "/prompts", color: "text-yellow-400" },
    { icon: Shield, label: t("nav.brandSafety"), href: "/brand-safety", color: "text-red-400" },
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900">
      {/* Header */}
      <header className="glass-strong border-b border-white/10">
        <div className="container py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center">
                <Bot className="w-6 h-6 text-white" />
              </div>
              <div>
                <h1 className="text-xl font-bold text-white">{t("common.appName")}</h1>
                <p className="text-sm text-slate-400">{t("auth.welcome")}, {user?.name}</p>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <Button
                variant="ghost"
                size="icon"
                onClick={toggleLanguage}
                className="text-slate-300 hover:text-white"
              >
                <Languages className="w-5 h-5" />
              </Button>
              <Link href="/settings">
                <Button variant="ghost" size="icon" className="text-slate-300 hover:text-white">
                  <Settings className="w-5 h-5" />
                </Button>
              </Link>
              <Button
                variant="ghost"
                size="icon"
                onClick={() => logout()}
                className="text-slate-300 hover:text-white"
              >
                <LogOut className="w-5 h-5" />
              </Button>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="container py-8">
        {/* Stats Overview */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <div className="glass rounded-xl p-6 hud-border">
            <div className="flex items-center justify-between mb-2">
              <Bot className="w-8 h-8 text-blue-400" />
              <span className="text-3xl font-bold hud-text">{agents?.length || 0}</span>
            </div>
            <p className="text-slate-300 font-medium">{t("nav.agents")}</p>
            <p className="text-slate-500 text-sm">{t("agents.subtitle")}</p>
          </div>

          <div className="glass rounded-xl p-6 hud-border">
            <div className="flex items-center justify-between mb-2">
              <Workflow className="w-8 h-8 text-purple-400" />
              <span className="text-3xl font-bold text-purple-400">{workflows?.length || 0}</span>
            </div>
            <p className="text-slate-300 font-medium">{t("nav.workflows")}</p>
            <p className="text-slate-500 text-sm">{t("workflows.subtitle")}</p>
          </div>

          <div className="glass rounded-xl p-6 hud-border">
            <div className="flex items-center justify-between mb-2">
              <Palette className="w-8 h-8 text-pink-400" />
              <span className="text-3xl font-bold text-pink-400">0</span>
            </div>
            <p className="text-slate-300 font-medium">{t("creativeLab.assets.title")}</p>
            <p className="text-slate-500 text-sm">{t("creativeLab.subtitle")}</p>
          </div>

          <div className="glass rounded-xl p-6 hud-border">
            <div className="flex items-center justify-between mb-2">
              <MonitorDot className="w-8 h-8 text-green-400" />
              <span className="text-3xl font-bold text-green-400">100%</span>
            </div>
            <p className="text-slate-300 font-medium">{t("commandCenter.title")}</p>
            <p className="text-slate-500 text-sm">{t("commandCenter.subtitle")}</p>
          </div>
        </div>

        {/* Navigation Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {navItems.map((item) => (
            <Link key={item.href} href={item.href}>
              <div className="glass-strong rounded-xl p-8 hover:scale-105 transition-transform cursor-pointer group">
                <div className="flex items-center gap-4 mb-4">
                  <div className={`w-12 h-12 rounded-lg bg-slate-800/50 flex items-center justify-center group-hover:bg-slate-700/50 transition-colors`}>
                    <item.icon className={`w-6 h-6 ${item.color}`} />
                  </div>
                  <h3 className="text-xl font-semibold text-white">{item.label}</h3>
                </div>
                <p className="text-slate-400 text-sm">
                  {t(`${item.label.toLowerCase()}.subtitle`)}
                </p>
              </div>
            </Link>
          ))}
        </div>

        {/* Quick Actions */}
        <div className="mt-8 glass rounded-xl p-6">
          <h2 className="text-2xl font-bold text-white mb-4">{t("common.create")}</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <Link href="/agents/new">
              <Button className="w-full h-16 text-lg bg-blue-600 hover:bg-blue-700">
                <Bot className="w-5 h-5 mr-2" />
                {t("agents.create")}
              </Button>
            </Link>
            <Link href="/workflows/new">
              <Button className="w-full h-16 text-lg bg-purple-600 hover:bg-purple-700">
                <Workflow className="w-5 h-5 mr-2" />
                {t("workflows.create")}
              </Button>
            </Link>
            <Link href="/creative-lab">
              <Button className="w-full h-16 text-lg bg-pink-600 hover:bg-pink-700">
                <Palette className="w-5 h-5 mr-2" />
                {t("creativeLab.studio.generate")}
              </Button>
            </Link>
          </div>
        </div>
      </main>
    </div>
  );
}

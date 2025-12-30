import { useState } from "react";
import { useTranslation } from "react-i18next";
import { Link } from "wouter";
import { Palette, ArrowLeft, Wand2, Image as ImageIcon, Download, Check, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { trpc } from "@/lib/trpc";
import { toast } from "sonner";

export default function CreativeLab() {
  const { t } = useTranslation();
  const [activeTab, setActiveTab] = useState("studio");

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
                <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-pink-500 to-pink-600 flex items-center justify-center">
                  <Palette className="w-6 h-6 text-white" />
                </div>
                <div>
                  <h1 className="text-2xl font-bold text-white">{t("creativeLab.title")}</h1>
                  <p className="text-sm text-slate-400">{t("creativeLab.subtitle")}</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="container py-8">
        <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
          <TabsList className="glass mb-8">
            <TabsTrigger value="studio">{t("creativeLab.studio.title")}</TabsTrigger>
            <TabsTrigger value="nanoBanana">{t("creativeLab.nanoBanana.title")}</TabsTrigger>
            <TabsTrigger value="assets">{t("creativeLab.assets.title")}</TabsTrigger>
          </TabsList>

          <TabsContent value="studio">
            <StudioTab />
          </TabsContent>

          <TabsContent value="nanoBanana">
            <NanoBananaTab />
          </TabsContent>

          <TabsContent value="assets">
            <AssetsTab />
          </TabsContent>
        </Tabs>
      </main>
    </div>
  );
}

// Studio Tab - Image/Video Generation
function StudioTab() {
  const { t } = useTranslation();
  const [prompt, setPrompt] = useState("");
  const [model, setModel] = useState("stability-ai/stable-diffusion-xl");
  const [generatedImage, setGeneratedImage] = useState<string | null>(null);
  const [isGenerating, setIsGenerating] = useState(false);

  const generateMutation = trpc.creative.generateImage.useMutation({
    onSuccess: (data) => {
      setGeneratedImage(data.url);
      setIsGenerating(false);
      toast.success(t("common.success"));
    },
    onError: (error) => {
      setIsGenerating(false);
      toast.error(error.message);
    },
  });

  const handleGenerate = () => {
    if (!prompt.trim()) {
      toast.error("Le prompt est requis");
      return;
    }

    setIsGenerating(true);
    generateMutation.mutate({
      prompt,
      model,
    });
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
      {/* Left Panel - Controls */}
      <div className="space-y-6">
        <Card className="glass border-white/10">
          <CardHeader>
            <CardTitle className="text-white">{t("creativeLab.studio.generateImage")}</CardTitle>
            <CardDescription className="text-slate-400">
              Utilisez l'IA pour générer des images créatives
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <label className="text-sm text-slate-300 mb-2 block">{t("creativeLab.studio.prompt")}</label>
              <Textarea
                value={prompt}
                onChange={(e) => setPrompt(e.target.value)}
                placeholder="Décrivez l'image que vous souhaitez générer..."
                className="bg-slate-800/50 border-slate-700 min-h-[120px]"
              />
            </div>

            <div>
              <label className="text-sm text-slate-300 mb-2 block">{t("creativeLab.studio.model")}</label>
              <Select value={model} onValueChange={setModel}>
                <SelectTrigger className="bg-slate-800/50 border-slate-700">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="stability-ai/stable-diffusion-xl">Stable Diffusion XL</SelectItem>
                  <SelectItem value="stability-ai/sdxl-turbo">SDXL Turbo (Fast)</SelectItem>
                  <SelectItem value="openai/dall-e-3">DALL-E 3</SelectItem>
                  <SelectItem value="midjourney/v6">Midjourney v6</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="text-sm text-slate-300 mb-2 block">{t("creativeLab.studio.width")}</label>
                <Input
                  type="number"
                  defaultValue={1024}
                  className="bg-slate-800/50 border-slate-700"
                />
              </div>
              <div>
                <label className="text-sm text-slate-300 mb-2 block">{t("creativeLab.studio.height")}</label>
                <Input
                  type="number"
                  defaultValue={1024}
                  className="bg-slate-800/50 border-slate-700"
                />
              </div>
            </div>

            <Button
              onClick={handleGenerate}
              disabled={isGenerating}
              className="w-full bg-pink-600 hover:bg-pink-700"
            >
              <Wand2 className="w-4 h-4 mr-2" />
              {isGenerating ? t("common.loading") : t("creativeLab.studio.generate")}
            </Button>
          </CardContent>
        </Card>
      </div>

      {/* Right Panel - Preview */}
      <div>
        <Card className="glass border-white/10 h-full">
          <CardHeader>
            <CardTitle className="text-white">Aperçu</CardTitle>
          </CardHeader>
          <CardContent>
            {generatedImage ? (
              <div className="space-y-4">
                <div className="relative aspect-square rounded-lg overflow-hidden bg-slate-800/50">
                  <img
                    src={generatedImage}
                    alt="Generated"
                    className="w-full h-full object-contain"
                  />
                </div>
                <div className="flex gap-2">
                  <Button variant="outline" className="flex-1">
                    <Download className="w-4 h-4 mr-2" />
                    {t("creativeLab.assets.download")}
                  </Button>
                  <Button variant="outline" className="flex-1">
                    <Check className="w-4 h-4 mr-2" />
                    {t("creativeLab.assets.validate")}
                  </Button>
                </div>
              </div>
            ) : (
              <div className="flex flex-col items-center justify-center h-96 text-slate-500">
                <ImageIcon className="w-16 h-16 mb-4" />
                <p>Aucune image générée</p>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

// NanoBanana Tab - Image-to-Image Morphing
function NanoBananaTab() {
  const { t } = useTranslation();
  const [sourceImage, setSourceImage] = useState<string | null>(null);
  const [transformPrompt, setTransformPrompt] = useState("");
  const [iterations, setIterations] = useState(3);

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
      <Card className="glass border-white/10">
        <CardHeader>
          <CardTitle className="text-white">{t("creativeLab.nanoBanana.title")}</CardTitle>
          <CardDescription className="text-slate-400">
            {t("creativeLab.nanoBanana.subtitle")}
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div>
            <label className="text-sm text-slate-300 mb-2 block">
              {t("creativeLab.nanoBanana.uploadImage")}
            </label>
            <div className="border-2 border-dashed border-slate-700 rounded-lg p-8 text-center hover:border-pink-500/50 transition-colors cursor-pointer">
              <ImageIcon className="w-12 h-12 text-slate-500 mx-auto mb-2" />
              <p className="text-slate-400 text-sm">Cliquez ou glissez une image</p>
            </div>
          </div>

          <div>
            <label className="text-sm text-slate-300 mb-2 block">
              {t("creativeLab.nanoBanana.transform")}
            </label>
            <Textarea
              value={transformPrompt}
              onChange={(e) => setTransformPrompt(e.target.value)}
              placeholder="Décrivez la transformation souhaitée..."
              className="bg-slate-800/50 border-slate-700"
            />
          </div>

          <div>
            <label className="text-sm text-slate-300 mb-2 block">
              {t("creativeLab.nanoBanana.iterations")}
            </label>
            <Input
              type="number"
              value={iterations}
              onChange={(e) => setIterations(Number(e.target.value))}
              min={1}
              max={10}
              className="bg-slate-800/50 border-slate-700"
            />
          </div>

          <Button className="w-full bg-pink-600 hover:bg-pink-700">
            <Wand2 className="w-4 h-4 mr-2" />
            {t("creativeLab.nanoBanana.transform")}
          </Button>
        </CardContent>
      </Card>

      <Card className="glass border-white/10">
        <CardHeader>
          <CardTitle className="text-white">Résultat</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex flex-col items-center justify-center h-96 text-slate-500">
            <ImageIcon className="w-16 h-16 mb-4" />
            <p>Téléchargez une image pour commencer</p>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

// Assets Tab - Gallery
function AssetsTab() {
  const { t } = useTranslation();
  const { data: assets, isLoading } = trpc.creative.listAssets.useQuery({ limit: 50 });

  return (
    <div>
      {isLoading ? (
        <div className="flex items-center justify-center h-64">
          <div className="text-slate-400">{t("common.loading")}</div>
        </div>
      ) : assets && assets.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {assets.map((asset) => (
            <Card key={asset.id} className="glass border-white/10 hover:border-pink-500/50 transition-all">
              <CardContent className="p-4">
                <div className="aspect-square rounded-lg overflow-hidden bg-slate-800/50 mb-3">
                  {asset.url && (
                    <img
                      src={asset.url as string}
                      alt={asset.name || "Asset"}
                      className="w-full h-full object-cover"
                    />
                  )}
                </div>
                <div className="space-y-2">
                  <h3 className="text-white font-medium text-sm truncate">{asset.name}</h3>
                  {asset.modelUsed && (
                    <Badge variant="outline" className="text-xs">
                      {asset.modelUsed}
                    </Badge>
                  )}
                  <div className="flex gap-2">
                    <Button variant="outline" size="sm" className="flex-1">
                      <Download className="w-3 h-3 mr-1" />
                      {t("creativeLab.assets.download")}
                    </Button>
                    <Button variant="outline" size="sm">
                      <X className="w-3 h-3" />
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      ) : (
        <div className="flex flex-col items-center justify-center h-64 glass rounded-xl">
          <Palette className="w-16 h-16 text-slate-600 mb-4" />
          <h3 className="text-xl font-semibold text-slate-300 mb-2">{t("creativeLab.assets.noAssets")}</h3>
          <p className="text-slate-400">Générez votre première image dans le Studio</p>
        </div>
      )}
    </div>
  );
}

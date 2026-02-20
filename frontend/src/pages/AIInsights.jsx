import React, { useState } from "react";
import { Sparkles, Send, RefreshCw, Lightbulb, AlertCircle } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { fetchAIInsights } from "@/lib/api";
import { toast } from "sonner";

const suggestedQueries = [
  "What are the key risk factors for dengue in Quezon City?",
  "How effective are current prevention measures?",
  "Predict the dengue trend for the next month",
  "Which barangays need immediate intervention?",
  "What is the correlation between weather and cases?"
];

export default function AIInsights() {
  const [query, setQuery] = useState("");
  const [insight, setInsight] = useState(null);
  const [loading, setLoading] = useState(false);

  const handleGetInsight = async (customQuery = null) => {
    setLoading(true);
    try {
      const response = await fetchAIInsights(customQuery || query || null);
      setInsight(response);
      setQuery("");
    } catch (error) {
      toast.error("Failed to generate AI insight");
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  const formatInsight = (text) => {
    // Convert markdown-style formatting to HTML
    return text
      .split('\n')
      .map((line, i) => {
        if (line.startsWith('## ')) {
          return <h2 key={i} className="text-lg font-heading font-semibold text-slate-900 mt-4 mb-2">{line.replace('## ', '')}</h2>;
        }
        if (line.startsWith('**') && line.endsWith('**')) {
          return <p key={i} className="font-semibold text-sky-700 mt-3">{line.replace(/\*\*/g, '')}</p>;
        }
        if (line.startsWith('- ')) {
          return <li key={i} className="ml-4 text-slate-700">{line.replace('- ', '')}</li>;
        }
        if (line.match(/^\d+\./)) {
          return <li key={i} className="ml-4 text-slate-700 list-decimal">{line.replace(/^\d+\.\s*/, '')}</li>;
        }
        if (line.trim() === '') {
          return <br key={i} />;
        }
        return <p key={i} className="text-slate-700">{line}</p>;
      });
  };

  return (
    <div className="p-6 md:p-8 animate-fade-in" data-testid="ai-insights-page">
      {/* Header */}
      <div className="mb-8">
        <div className="flex items-center gap-3 mb-2">
          <div className="w-10 h-10 bg-gradient-to-br from-sky-500 to-cyan-500 rounded-lg flex items-center justify-center">
            <Sparkles className="w-5 h-5 text-white" />
          </div>
          <div>
            <h1 className="font-heading text-3xl font-bold text-slate-900">
              AI-Powered Insights
            </h1>
            <p className="text-slate-500">
              Get intelligent analysis powered by GPT-5.2
            </p>
          </div>
        </div>
      </div>

      {/* Query Input */}
      <Card className="mb-6" data-testid="query-input-card">
        <CardContent className="p-5">
          <div className="flex gap-3">
            <Input
              placeholder="Ask a question about dengue data, trends, or recommendations..."
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && handleGetInsight()}
              className="flex-1"
              data-testid="ai-query-input"
            />
            <Button 
              onClick={() => handleGetInsight()}
              disabled={loading}
              className="bg-slate-900 hover:bg-slate-800"
              data-testid="generate-insight-btn"
            >
              {loading ? (
                <RefreshCw className="w-4 h-4 animate-spin" />
              ) : (
                <>
                  <Send className="w-4 h-4 mr-2" />
                  Analyze
                </>
              )}
            </Button>
          </div>

          {/* Suggested Queries */}
          <div className="mt-4">
            <p className="text-sm text-slate-500 mb-2">Suggested questions:</p>
            <div className="flex flex-wrap gap-2">
              {suggestedQueries.map((q, idx) => (
                <button
                  key={idx}
                  onClick={() => {
                    setQuery(q);
                    handleGetInsight(q);
                  }}
                  className="text-xs px-3 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-full transition-colors"
                  data-testid={`suggested-query-${idx}`}
                >
                  {q}
                </button>
              ))}
            </div>
          </div>
        </CardContent>
      </Card>

      {/* AI Response */}
      {insight ? (
        <Card className="ai-insight-panel" data-testid="ai-response-card">
          <CardHeader className="pb-2">
            <div className="flex items-center justify-between">
              <CardTitle className="font-heading text-lg flex items-center gap-2">
                <Lightbulb className="w-5 h-5 text-amber-500" />
                AI Analysis
              </CardTitle>
              <div className="flex items-center gap-2">
                <Badge variant="outline" className="text-xs">
                  GPT-5.2
                </Badge>
                <span className="text-xs text-slate-400">
                  {new Date(insight.generated_at).toLocaleTimeString()}
                </span>
              </div>
            </div>
          </CardHeader>
          <CardContent>
            <div className="ai-insight-content" data-testid="ai-insight-content">
              {formatInsight(insight.insight)}
            </div>

            <div className="mt-4 pt-4 border-t border-sky-200 flex items-center justify-between">
              <p className="text-xs text-sky-600">
                Based on current surveillance data and historical patterns
              </p>
              <Button 
                variant="outline" 
                size="sm" 
                onClick={() => handleGetInsight()}
                className="text-sky-600 border-sky-300 hover:bg-sky-100"
                data-testid="regenerate-btn"
              >
                <RefreshCw className="w-4 h-4 mr-2" />
                Regenerate
              </Button>
            </div>
          </CardContent>
        </Card>
      ) : (
        <Card className="flex flex-col items-center justify-center min-h-[400px] bg-slate-50 border-dashed" data-testid="empty-state">
          <Sparkles className="w-16 h-16 text-slate-300 mb-4" />
          <h3 className="font-heading text-lg font-semibold text-slate-600">No Insights Yet</h3>
          <p className="text-slate-400 mt-1 text-center max-w-md">
            Ask a question or click "Analyze" to get AI-powered insights about dengue trends, 
            risk factors, and recommendations.
          </p>
          <Button 
            onClick={() => handleGetInsight()}
            className="mt-6 bg-slate-900 hover:bg-slate-800"
            disabled={loading}
            data-testid="initial-analyze-btn"
          >
            {loading ? (
              <RefreshCw className="w-4 h-4 animate-spin mr-2" />
            ) : (
              <Sparkles className="w-4 h-4 mr-2" />
            )}
            Generate Comprehensive Analysis
          </Button>
        </Card>
      )}

      {/* Disclaimer */}
      <Card className="mt-6 bg-amber-50 border-amber-200" data-testid="disclaimer">
        <CardContent className="p-4">
          <div className="flex items-start gap-3">
            <AlertCircle className="w-5 h-5 text-amber-600 mt-0.5" />
            <div>
              <p className="font-medium text-amber-800">Important Note</p>
              <p className="text-sm text-amber-700 mt-1">
                AI-generated insights are based on available data and should be used as supplementary 
                information only. Always consult with public health experts for critical decisions.
              </p>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

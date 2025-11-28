import type { SEOResultsProps } from '../types';

function SEOResults({ analysis }: SEOResultsProps) {
  const getScoreColor = (score: number) => {
    if (score >= 80) return 'text-emerald-600';
    if (score >= 60) return 'text-amber-600';
    return 'text-rose-600';
  };

  const getScoreBg = (score: number) => {
    if (score >= 80)
      return 'bg-emerald-50/80 border-emerald-300/60 text-emerald-800';
    if (score >= 60) return 'bg-amber-50/80 border-amber-300/60 text-amber-800';
    return 'bg-rose-50/80 border-rose-300/60 text-rose-800';
  };

  const getScoreLabel = (score: number) => {
    if (score >= 80) return 'Excellent';
    if (score >= 60) return 'Good';
    return 'Needs Work';
  };

  return (
    <div className="mt-6 pt-6 border-t border-gray-200 space-y-6">
      {/* SEO Score */}
      <div className="text-center">
        <h3 className="text-xs font-bold text-gray-400 uppercase tracking-widest mb-4">
          SEO Score
        </h3>
        <div className="inline-flex flex-col items-center gap-2.5">
          <div
            className={`inline-flex items-baseline justify-center gap-2 ${getScoreColor(
              analysis.score
            )}`}
          >
            <span className="text-6xl font-black tracking-tight">
              {analysis.score}
            </span>
            <span className="text-2xl font-bold text-gray-400">/100</span>
          </div>
          <div
            className={`px-4 py-1.5 rounded-md text-xs font-bold border ${getScoreBg(
              analysis.score
            )}`}
          >
            {getScoreLabel(analysis.score)}
          </div>
        </div>
      </div>

      {/* Improvements */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="text-xs font-bold text-gray-400 uppercase tracking-widest">
            Improvements
          </h3>
          {analysis.improvements.length > 0 && (
            <span className="text-xs font-bold text-gray-500 bg-gray-100 px-2.5 py-1 rounded-md">
              {analysis.improvements.length}
            </span>
          )}
        </div>
        {analysis.improvements.length === 0 ? (
          <div className="p-5 rounded-lg bg-emerald-50/80 border border-emerald-200/60 text-center shadow-sm">
            <div className="flex items-center justify-center gap-2 mb-2">
              <span className="material-symbols-outlined text-emerald-600">
                auto_awesome
              </span>
            </div>
            <p className="text-sm font-semibold text-emerald-900">
              No improvements needed. Your content is excellent!
            </p>
          </div>
        ) : (
          <div className="space-y-3">
            {analysis.improvements.map((improvement, index) => (
              <div
                key={index}
                className="bg-white border border-gray-300 border-l-4 border-l-primary-500 p-5 rounded-lg shadow-sm hover:shadow-md hover:border-gray-400 transition-all duration-200"
              >
                <div className="flex items-start gap-3 mb-3">
                  <div className="w-7 h-7 rounded-md bg-primary-500/10 flex items-center justify-center flex-shrink-0 mt-0.5 border border-primary-200/40">
                    <span className="text-xs font-black text-primary-700">
                      {index + 1}
                    </span>
                  </div>
                  <div className="flex-1 min-w-0">
                    <h4 className="text-sm font-bold text-gray-900 mb-2.5 tracking-tight">
                      {improvement.category || 'General'}
                    </h4>
                    <div className="space-y-2.5">
                      <div>
                        <p className="text-xs font-bold text-gray-500 mb-1 uppercase tracking-wider">
                          Issue
                        </p>
                        <p className="text-sm text-gray-800 leading-relaxed font-medium">
                          {improvement.issue || 'N/A'}
                        </p>
                      </div>
                      <div>
                        <p className="text-xs font-bold text-gray-500 mb-1 uppercase tracking-wider">
                          Recommendation
                        </p>
                        <p className="text-sm text-gray-800 leading-relaxed font-medium">
                          {improvement.recommendation || 'N/A'}
                        </p>
                      </div>
                    </div>
                  </div>
                </div>
                {(improvement.before || improvement.after) && (
                  <div className="grid grid-cols-2 gap-3 mt-4 pt-4 border-t border-gray-200">
                    {improvement.before && (
                      <div className="p-3 rounded-lg bg-amber-50/80 border border-amber-200/60">
                        <strong className="block mb-1.5 text-[10px] font-black uppercase tracking-widest text-amber-900">
                          Before
                        </strong>
                        <div className="text-xs text-amber-900 leading-relaxed font-medium">
                          {improvement.before}
                        </div>
                      </div>
                    )}
                    {improvement.after && (
                      <div className="p-3 rounded-lg bg-emerald-50/80 border border-emerald-200/60">
                        <strong className="block mb-1.5 text-[10px] font-black uppercase tracking-widest text-emerald-900">
                          After
                        </strong>
                        <div className="text-xs text-emerald-900 leading-relaxed font-medium">
                          {improvement.after}
                        </div>
                      </div>
                    )}
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

export default SEOResults;

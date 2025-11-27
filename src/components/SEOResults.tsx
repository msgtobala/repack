import type { SEOResultsProps } from '../types';

function SEOResults({ analysis }: SEOResultsProps) {
  const getScoreColor = (score: number) => {
    if (score >= 80) return 'text-green-600';
    if (score >= 60) return 'text-yellow-600';
    return 'text-red-600';
  };

  return (
    <div className="mt-5 pt-5 border-t border-gray-200">
      {/* SEO Score */}
      <div className="text-center mb-6">
        <h3 className="text-base font-medium mb-4 text-gray-800">
          Current SEO Score
        </h3>
        <div
          className={`inline-flex items-baseline justify-center gap-1 text-5xl font-bold ${getScoreColor(
            analysis.score
          )}`}
        >
          <span>{analysis.score}</span>
          <span className="text-2xl text-gray-600">/100</span>
        </div>
      </div>

      {/* Improvements */}
      <div>
        <h3 className="text-base font-medium mb-4 text-gray-800">
          SEO Improvements
        </h3>
        {analysis.improvements.length === 0 ? (
          <p className="text-sm text-gray-600">
            No specific improvements found. Your content looks good!
          </p>
        ) : (
          <div className="space-y-3">
            {analysis.improvements.map((improvement, index) => (
              <div
                key={index}
                className="bg-gray-50 border-l-4 border-primary-500 p-4 rounded"
              >
                <h4 className="text-sm font-medium mb-2 text-gray-800">
                  {improvement.category || 'General'}
                </h4>
                <p className="text-xs text-gray-700 mb-2">
                  <strong>Issue:</strong> {improvement.issue || 'N/A'}
                </p>
                <p className="text-xs text-gray-700 mb-3">
                  <strong>Recommendation:</strong>{' '}
                  {improvement.recommendation || 'N/A'}
                </p>
                {(improvement.before || improvement.after) && (
                  <div className="grid grid-cols-2 gap-3 mt-3">
                    {improvement.before && (
                      <div className="p-3 rounded bg-yellow-50 border border-yellow-200">
                        <strong className="block mb-1.5 text-[10px] uppercase tracking-wide text-yellow-800">
                          Before
                        </strong>
                        <div className="text-xs text-yellow-900">
                          {improvement.before}
                        </div>
                      </div>
                    )}
                    {improvement.after && (
                      <div className="p-3 rounded bg-green-50 border border-green-200">
                        <strong className="block mb-1.5 text-[10px] uppercase tracking-wide text-green-800">
                          After
                        </strong>
                        <div className="text-xs text-green-900">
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

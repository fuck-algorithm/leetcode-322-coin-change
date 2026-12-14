import type { SolutionDefinition } from '../../types';

type Props = {
  open: boolean;
  solutions: Pick<SolutionDefinition, 'id' | 'name' | 'nameEn' | 'thought' | 'thoughtEn'>[];
  activeSolutionId: string;
  locale: 'en' | 'zh-CN';
  onClose: () => void;
};

export function AlgorithmThoughtModal({ open, solutions, activeSolutionId, locale, onClose }: Props) {
  if (!open) return null;
  const english = locale === 'en';
  return (
    <div className="modal-mask" data-testid="thought-modal-mask" onClick={onClose}>
      <section className="thought-modal" data-testid="thought-modal" role="dialog" aria-modal="true"
        aria-labelledby="thought-heading" onClick={event => event.stopPropagation()}>
        <header className="thought-header">
          <h3 id="thought-heading">{english ? 'Algorithm approaches' : '算法思路'}</h3>
          <button type="button" data-testid="thought-modal-close" className="close-btn" onClick={onClose}>
            {english ? 'Close' : '关闭'}
          </button>
        </header>
        {solutions.map(solution => (
          <section key={solution.id} className="thought-approach" data-testid={`approach-${solution.id}`}>
            <h4>{english ? solution.nameEn ?? solution.name : solution.name}
              {solution.id === activeSolutionId ? <span className="approach-current">
                {english ? ' — Current animation' : ' — 当前演示'}
              </span> : null}
            </h4>
            <p className="thought-content">{english ? solution.thoughtEn ?? solution.thought : solution.thought}</p>
          </section>
        ))}
      </section>
    </div>
  );
}

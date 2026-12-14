import type { CodeArtifact, Language } from '../../types';

/**
 * 生成四语言代码工件。每行末尾的 `//$anchor` 或 `#$anchor` 是锚点标记：
 * 它把教学事件绑定到真实源码行，显示前会被剔除。屏幕上看到的就是可运行代码本身。
 */
export function buildCode(language: Language, source: string): CodeArtifact {
  const anchorLineMap: Record<string, number[]> = {};
  const lines = source.split('\n').map((raw, index) => {
    const marker = raw.match(/\s+(?:\/\/|#)\$([a-zA-Z0-9_,]+)\s*$/);
    if (!marker) {
      return raw;
    }
    for (const anchor of marker[1].split(',')) {
      const name = anchor.trim();
      if (!name) continue;
      if (!anchorLineMap[name]) {
        anchorLineMap[name] = [];
      }
      anchorLineMap[name].push(index + 1);
    }
    return raw.slice(0, marker.index).trimEnd();
  });
  if (Object.keys(anchorLineMap).length === 0) {
    throw new Error(`[code] ${language} 代码没有任何锚点`);
  }
  return { language, code: lines.join('\n'), anchorLineMap };
}

export function buildCodes(sources: Record<Language, string>): Record<Language, CodeArtifact> {
  return {
    java: buildCode('java', sources.java),
    python: buildCode('python', sources.python),
    go: buildCode('go', sources.go),
    javascript: buildCode('javascript', sources.javascript)
  };
}

/** 锚点审查共用：取锚点对应的真实源码行。 */
export function linesForAnchor(artifact: CodeArtifact, anchor: string): string[] {
  return (artifact.anchorLineMap[anchor] ?? []).map((line) => artifact.code.split('\n')[line - 1]);
}

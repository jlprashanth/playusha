import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import './theme/global.css';
import './ui/ui.css';
import { Button } from './ui/Button';
import { Card } from './ui/Card';
import { CodeBlock } from './ui/CodeBlock';
import { Shape } from './ui/Shape';

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <main className="page">
      <h1 className="t-display">Playusha</h1>
      <Card accent="tertiary">
        <Shape name="cookie" size={56} fill="var(--card-strong)" color="var(--md-sys-color-on-tertiary)">
          1
        </Shape>
      </Card>
      <CodeBlock code={"npx playwright test"} lang="bash" copyable />
      <Button>Next</Button>
    </main>
  </StrictMode>,
);

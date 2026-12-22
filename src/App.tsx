import { lazy, Suspense, useEffect, useState } from 'react';
import { curriculum, findLesson } from './content';
import { useLang } from './i18n/LanguageContext';
import { strings } from './i18n/strings';
import type { Name } from './name';
import { navigate, useRoute } from './router';
import { HomeScreen } from './screens/HomeScreen';
import { ModuleScreen } from './screens/ModuleScreen';
import { WelcomeScreen } from './screens/WelcomeScreen';
import { moduleAccess } from './screens/unlock';
import { useProgress } from './storage/ProgressContext';
import { setSetting } from './storage/db';
import { Loading } from './ui/Loading';

// Home and the module list stay in the main bundle. Lesson steps and the
// locator gym are fetched when she opens them (and precached by the service worker).
const LessonPlayer = lazy(() => import('./lesson/LessonPlayer').then((m) => ({ default: m.LessonPlayer })));
const PracticeScreen = lazy(() => import('./screens/PracticeScreen').then((m) => ({ default: m.PracticeScreen })));

export function App({ welcomed: seen, name }: { welcomed: boolean; name: Name }) {
  const route = useRoute();
  const [welcomed, setWelcomed] = useState(seen);
  const { t } = useLang();
  const { progress, ready } = useProgress();

  const access = moduleAccess(curriculum, progress);
  let page: React.ReactNode = null;
  let title = 'Playusha';
  let redirectHome = false;

  // The welcome shows once, in place of home. Deep links to a lesson or Practice are never interrupted.
  const finishWelcome = () => {
    setWelcomed(true);
    void setSetting('welcomed', true);
    navigate({ name: 'home' });
    window.scrollTo(0, 0);
  };
  if (route.name === 'welcome' || (route.name === 'home' && !welcomed)) {
    page = <WelcomeScreen name={name} onStart={finishWelcome} />;
    title = `${t(strings.howTitle)} · Playusha`;
  } else if (route.name === 'home') {
    page = <HomeScreen name={name.en} />;
  } else if (route.name === 'practice') {
    // Practice is open from day one and keeps no progress.
    page = <PracticeScreen key={route.id ?? 'list'} id={route.id} />;
    title = `${t(strings.practiceTitle)} · Playusha`;
  } else if (route.name === 'module') {
    const module = curriculum.find((m) => m.id === route.id);
    if (module && access[module.id]?.state === 'open') {
      page = <ModuleScreen module={module} />;
      title = `${t(module.title)} · Playusha`;
    } else redirectHome = ready;
  } else {
    const found = findLesson(curriculum, route.id);
    if (found && access[found.module.id]?.state === 'open') {
      page = (
        <LessonPlayer
          key={found.lesson.id}
          module={found.module}
          lesson={found.lesson}
          lessonIndex={found.index}
          onExit={() => navigate({ name: 'module', id: found.module.id })}
          onOpenLesson={(id) => navigate({ name: 'lesson', id })}
        />
      );
      title = `${t(found.lesson.title)} · Playusha`;
    } else redirectHome = ready;
  }

  useEffect(() => {
    document.title = title;
  }, [title]);

  useEffect(() => {
    if (redirectHome) navigate({ name: 'home' });
  }, [redirectHome]);

  // Wait for progress before deciding what's locked, to avoid a flash of locked content.
  if (!ready && route.name !== 'home' && route.name !== 'practice' && route.name !== 'welcome') return null;
  return (
    <div className="app">
      <Suspense fallback={<Loading />}>{page}</Suspense>
    </div>
  );
}

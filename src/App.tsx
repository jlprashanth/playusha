import { useEffect } from 'react';
import { curriculum, findLesson } from './content';
import { useLang } from './i18n/LanguageContext';
import { LessonPlayer } from './lesson/LessonPlayer';
import { navigate, useRoute } from './router';
import { HomeScreen } from './screens/HomeScreen';
import { ModuleScreen } from './screens/ModuleScreen';
import { moduleAccess } from './screens/unlock';
import { useProgress } from './storage/ProgressContext';

export function App() {
  const route = useRoute();
  const { t } = useLang();
  const { progress, ready } = useProgress();

  const access = moduleAccess(curriculum, progress);
  let page: React.ReactNode = null;
  let title = 'Playusha';
  let redirectHome = false;

  if (route.name === 'home') {
    page = <HomeScreen />;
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
  if (!ready && route.name !== 'home') return null;
  return <div className="app">{page}</div>;
}

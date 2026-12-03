import { lazy, Suspense, type ComponentType } from 'react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { Layout } from './components/Layout';
import { Spinner, ToastProvider } from './components/ui';
import { backendMisconfigured } from './lib/backend';
import { isNewVersionError, reloadForNewVersion } from './lib/newVersion';
import { StoreProvider, useStore } from './lib/store';
import { AccessPending, LoginPage, SetupRequired } from './pages/Auth';
import { DashboardPage } from './pages/Dashboard';

/**
 * A page loaded when first opened. If it cannot be fetched (a tab left open across a deploy asks for the old
 * build's file, or the connection dropped), the app reloads instead, and the spinner shows until it has.
 */
function lazyPage<Props>(load: () => Promise<ComponentType<Props>>) {
  return lazy(() =>
    load().then(
      (page) => ({ default: page }),
      (error) => {
        if (isNewVersionError(error) && reloadForNewVersion()) return new Promise<never>(() => {});
        throw error;
      },
    ),
  );
}

const RequisitionsPage = lazyPage(() => import('./pages/Requisitions').then((m) => m.RequisitionsPage));
const BucketsPage = lazyPage(() => import('./pages/Buckets').then((m) => m.BucketsPage));
const BucketDetailPage = lazyPage(() => import('./pages/BucketDetail').then((m) => m.BucketDetailPage));
const SelectedPage = lazyPage(() => import('./pages/Selected').then((m) => m.SelectedPage));
const DocumentsPage = lazyPage(() => import('./pages/Documents').then((m) => m.DocumentsPage));
const ReviewsPage = lazyPage(() => import('./pages/Reviews').then((m) => m.ReviewsPage));
const SettingsPage = lazyPage(() => import('./pages/Settings').then((m) => m.SettingsPage));
const QuestionsPage = lazyPage(() => import('./pages/Questions').then((m) => m.QuestionsPage));
const QuestionPaperPage = lazyPage(() => import('./pages/Questions').then((m) => m.QuestionPaperPage));
const ActivityPage = lazyPage(() => import('./pages/Activity').then((m) => m.ActivityPage));
const ApplyPage = lazyPage(() => import('./pages/PublicForms').then((m) => m.ApplyPage));
const ReviewFormPage = lazyPage(() => import('./pages/PublicForms').then((m) => m.ReviewFormPage));
const MyInterviewsPage = lazyPage(() => import('./pages/MyInterviews').then((m) => m.MyInterviewsPage));
const InterviewersPage = lazyPage(() => import('./pages/Interviewers').then((m) => m.InterviewersPage));
const GuestInterviewPage = lazyPage(() => import('./pages/GuestInterview').then((m) => m.GuestInterviewPage));

function Staff() {
  const { user, loadingUser, loadingData, loadError } = useStore();
  if (loadingUser) return <Spinner />;
  if (!user) return <LoginPage />;
  if (user.role === 'pending') return <AccessPending />;
  // An interviewer account sees only its own interviews, nothing else of the app.
  if (user.role === 'interviewer') return <Suspense fallback={<Spinner />}><MyInterviewsPage standalone /></Suspense>;

  return (
    <Routes>
      <Route path="/selected/:id/documents" element={<Suspense fallback={<Spinner />}><DocumentsPage /></Suspense>} />
      <Route path="/questions/paper" element={<Suspense fallback={<Spinner />}><QuestionPaperPage /></Suspense>} />
      <Route element={<Layout />}>
        <Route
          path="*"
          element={
            loadError ? (
              <div role="alert" className="m-6 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-900">
                The data could not be loaded: {loadError}. If the database was just created, check that
                supabase/schema.sql has been run in the SQL Editor.
              </div>
            ) : loadingData ? (
              <Spinner label="Loading data" />
            ) : (
              <Suspense fallback={<Spinner />}>
                <Routes>
                  <Route index element={<DashboardPage />} />
                  <Route path="requisitions" element={<RequisitionsPage />} />
                  <Route path="buckets" element={<BucketsPage />} />
                  <Route path="buckets/:id" element={<BucketDetailPage />} />
                  <Route path="selected" element={<SelectedPage />} />
                  <Route path="reviews" element={<ReviewsPage />} />
                  <Route path="questions" element={<QuestionsPage />} />
                  <Route path="activity" element={<ActivityPage />} />
                  <Route path="my-interviews" element={<MyInterviewsPage />} />
                  <Route path="interviewers" element={<InterviewersPage />} />
                  <Route path="settings" element={<SettingsPage />} />
                  <Route path="*" element={<Navigate to="/" replace />} />
                </Routes>
              </Suspense>
            )
          }
        />
      </Route>
    </Routes>
  );
}

export default function App() {
  if (backendMisconfigured) return <SetupRequired />;
  return (
    <ToastProvider>
      <BrowserRouter>
        <Routes>
          {/* Public pages: candidates reach these from a link, with no account. */}
          <Route path="/apply/:code" element={<Suspense fallback={<Spinner />}><ApplyPage /></Suspense>} />
          <Route path="/review/:token" element={<Suspense fallback={<Spinner />}><ReviewFormPage /></Suspense>} />
          <Route path="/interview/:token" element={<Suspense fallback={<Spinner />}><GuestInterviewPage /></Suspense>} />
          <Route
            path="*"
            element={
              <StoreProvider>
                <Staff />
              </StoreProvider>
            }
          />
        </Routes>
      </BrowserRouter>
    </ToastProvider>
  );
}

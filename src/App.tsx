import { lazy, Suspense } from "react";
import {
  BrowserRouter as Router,
  Routes,
  Route,
  Navigate,
} from "react-router-dom";
import { Provider } from "react-redux";
import { store } from "@/store";
import {
  AuthProvider,
  useAuth,
  DialogProvider,
  ToastProvider,
} from "@/context";
import { Toast, Dialog, ErrorBoundary } from "@/components";

// Lazy load pages and features for better performance
const Login = lazy(() => import("@/pages/Login"));
const ChatInterface = lazy(() =>
  import("@/features/chat").then((module) => ({
    default: module.ChatInterface,
  })),
);

const LoadingFallback = () => (
  <div className="flex items-center justify-center min-h-screen bg-slate-50 dark:bg-slate-900">
    <div className="text-center">
      <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto mb-4" />
      <p className="text-slate-600 dark:text-slate-400">Loading...</p>
    </div>
  </div>
);

const PrivateRoute = ({ children }: { children: React.ReactNode }) => {
  const { isAuthenticated, isLoading } = useAuth();

  if (isLoading) {
    return <LoadingFallback />;
  }

  return isAuthenticated ? children : <Navigate to="/login" />;
};

function App() {
  return (
    <ErrorBoundary>
      <Provider store={store}>
        <Router>
          <AuthProvider>
            <DialogProvider>
              <ToastProvider>
                <Suspense fallback={<LoadingFallback />}>
                  <Routes>
                    <Route path="/login" element={<Login />} />
                    <Route
                      path="/"
                      element={
                        <PrivateRoute>
                          <ChatInterface />
                        </PrivateRoute>
                      }
                    />
                  </Routes>
                </Suspense>
                <Dialog />
                <Toast />
              </ToastProvider>
            </DialogProvider>
          </AuthProvider>
        </Router>
      </Provider>
    </ErrorBoundary>
  );
}

export default App;

import { Routes, Route, Link } from "react-router-dom";
import { AuthProvider } from "./context/AuthContext";
import { FavoritesProvider } from "./context/FavoritesContext";
import ProtectedRoute from "./components/ProtectedRoute";
import Login from "./pages/Login";
import Signup from "./pages/Signup";
import Home from "./pages/Home";
import MovieDetail from "./pages/MovieDetail";
import FreeMovieDetail from "./pages/FreeMovieDetail";
import VerifyEmail from "./pages/VerifyEmail";
import ForgotPassword from "./pages/ForgotPassword";
import Account from "./pages/Account";

function App() {
  return (
    <AuthProvider>
      <FavoritesProvider>
        <Routes>
           <Route
            path="/"
            element={
             
            <Home />
              
            }
          />
          
          <Route path="/login" element={<Login />} />
          <Route path="/signup" element={<Signup />} />
          <Route path="/verify-email" element={<VerifyEmail />} />
          <Route path="/forgot-password" element={<ForgotPassword />} />
         
          <Route path="/movie/:id" element={<MovieDetail />} />
          <Route path="/free-movie/:id" element={<FreeMovieDetail />} />
          <Route
            path="/account"
            element={
              <ProtectedRoute>
                <Account />
              </ProtectedRoute>
            }
          />
          <Route
            path="*"
            element={
              <div className="min-h-screen bg-zinc-950 flex flex-col items-center justify-center gap-4 px-4 text-center">
                <h1 className="text-5xl font-extrabold text-white">404</h1>
                <p className="text-zinc-400">That page doesn't exist.</p>
                <Link
                  to="/"
                  className="bg-red-600 hover:bg-red-500 text-white text-sm font-semibold px-5 py-2.5 rounded-xl transition"
                >
                  Back to Home
                </Link>
              </div>
            }
          />
        </Routes>
      </FavoritesProvider>
    </AuthProvider>
  );
}

export default App;
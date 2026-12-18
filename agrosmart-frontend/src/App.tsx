import { Outlet, Route, Routes } from "react-router-dom";
import Layout from "./components/layout/Layout";
import ProtectedRoute from "./components/layout/ProtectedRoute";
import { useAuth } from "./context/AuthContext";
import About from "./pages/About";
import ArticleDetail from "./pages/ArticleDetail";
import Community from "./pages/Community";
import CreateDiscussion from "./pages/CreateDiscussion";
import Diagnosis from "./pages/Diagnosis";
import DiagnosisResultPage from "./pages/DiagnosisResult";
import DiscussionDetail from "./pages/DiscussionDetail";
import EditProfile from "./pages/EditProfile";
import Education from "./pages/Education";
import Favorites from "./pages/Favorites";
import Help from "./pages/Help";
import Home from "./pages/Home";
import Landing from "./pages/Landing";
import Login from "./pages/Login";
import MyPlants from "./pages/MyPlants";
import Notifications from "./pages/Notifications";
import PlantCare from "./pages/PlantCare";
import Profile from "./pages/Profile";
import Register from "./pages/Register";
import Splash from "./pages/Splash";
import Weather from "./pages/Weather";

function RootGate() {
  const { user } = useAuth();
  return user ? <Outlet /> : <Landing />;
}

export default function App() {
  return (
    <Routes>
      {/* Halaman terbuka */}
      <Route path="/splash" element={<Splash />} />
      <Route path="/masuk" element={<Login />} />
      <Route path="/daftar" element={<Register />} />

      {/* "/" menampilkan Landing Page saat belum login, dan Beranda setelah login */}
      <Route element={<RootGate />}>
        <Route element={<Layout />}>
          <Route path="/" element={<Home />} />
        </Route>
      </Route>

      {/* Halaman lain yang butuh login */}
      <Route element={<ProtectedRoute />}>
        <Route element={<Layout />}>
          <Route path="/komunitas" element={<Community />} />
          <Route path="/edukasi" element={<Education />} />
          <Route path="/akun" element={<Profile />} />
          <Route path="/akun/edit" element={<EditProfile />} />
          <Route path="/diagnosis" element={<Diagnosis />} />
          <Route path="/diagnosis/hasil" element={<DiagnosisResultPage />} />
          <Route path="/cuaca" element={<Weather />} />
          <Route path="/diskusi/baru" element={<CreateDiscussion />} />
          <Route path="/diskusi/:id" element={<DiscussionDetail />} />
          <Route path="/artikel/:id" element={<ArticleDetail />} />
          <Route path="/perawatan" element={<PlantCare />} />
          <Route path="/tanaman" element={<MyPlants />} />
          <Route path="/bantuan" element={<Help />} />
          <Route path="/tentang" element={<About />} />
          <Route path="/favorit" element={<Favorites />} />
          <Route path="/notifikasi" element={<Notifications />} />
        </Route>
      </Route>
    </Routes>
  );
}
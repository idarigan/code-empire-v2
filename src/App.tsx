/**
 * Code Empire - Root App
 *
 * Providers + router.
 */

import { BrowserRouter, Route, Routes } from "react-router-dom";
import { AppProviders } from "@/providers/AppProviders";
import { RootLayout } from "@/layouts/RootLayout";
import AboutPage from "@/pages/AboutPage";
import ArticlePage from "@/pages/ArticlePage";
import BlogPage from "@/pages/BlogPage";
import ContactPage from "@/pages/ContactPage";
import CoursePage from "@/pages/CoursePage";
import CoursesPage from "@/pages/CoursesPage";
import GuidePage from "@/pages/GuidePage";
import HomePage from "@/pages/HomePage";
import PolicyPage from "@/pages/PolicyPage";
import RegisterPage from "@/pages/RegisterPage";
import LoginPage from "@/pages/panel/LoginPage";
import PanelPage from "@/pages/panel/PanelPage";

function App() {
  return (
    <AppProviders>
      <BrowserRouter>
        <Routes>
          <Route path="panel" element={<PanelPage />} />
          <Route path="panel/login" element={<LoginPage />} />
          <Route element={<RootLayout />}>
            <Route index element={<HomePage />} />
            <Route path="about" element={<AboutPage />} />
            <Route path="contact" element={<ContactPage />} />
            <Route path="guide" element={<GuidePage />} />
            <Route path="policy" element={<PolicyPage />} />
            <Route path="blog" element={<BlogPage />} />
            <Route path="blog/:slug" element={<ArticlePage />} />
            <Route path="courses" element={<CoursesPage />} />
            <Route path="courses/:slug" element={<CoursePage />} />
            <Route path="register" element={<RegisterPage />} />
          </Route>
        </Routes>
      </BrowserRouter>
    </AppProviders>
  );
}

export default App;

import { BrowserRouter as Router, Routes, Route } from "react-router-dom"
import { ThemeProvider } from "@/components/theme-provider"
import { Navbar } from "@/components/navbar"
import { AnimatedBackground } from "@/components/animated-background"
import { CursorFollower } from "@/components/cursor-follower"
import { Footer } from "@/components/footer"
import Home from "@/pages/Home"
import UploadPage from "@/pages/Upload"
import ProfilePage from "@/pages/Profile"
import AdvisorPage from "@/pages/Advisor"
import ResultsPage from "@/pages/Results"
import CourseList from "@/pages/CourseList"
import UniversityList from "@/pages/UniversityList"
import CourseDetail from "@/pages/CourseDetail"
import UniversityDetail from "@/pages/UniversityDetail"

export default function App() {
  return (
    <ThemeProvider attribute="class" defaultTheme="system" enableSystem disableTransitionOnChange>
      <Router>
        <div className="flex flex-col min-h-screen">
          <CursorFollower />
          <AnimatedBackground />
          <Navbar />
          <main className="flex-1">
            <Routes>
              <Route path="/" element={<Home />} />
              <Route path="/upload" element={<UploadPage />} />
              <Route path="/profile" element={<ProfilePage />} />
              <Route path="/advisor" element={<AdvisorPage />} />
              <Route path="/results" element={<ResultsPage />} />
              <Route path="/universities" element={<UniversityList />} />
              <Route path="/courses" element={<CourseList />} />
              <Route path="/course/:id" element={<CourseDetail />} />
              <Route path="/university/:id" element={<UniversityDetail />} />
            </Routes>
          </main>
          <Footer />
        </div>
      </Router>
    </ThemeProvider>
  )
}

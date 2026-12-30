import { ThemeProvider } from './context/ThemeContext';
import { AuthProvider } from './context/AuthContext';
import Navbar from './components/Navbar';
import LibroAlabanzas from './pages/LibroAlabanzas';
import InstallAppBanner from './components/InstallAppBanner';

function App() {
  return (
    <ThemeProvider>
      <AuthProvider>
        <Navbar />
        <LibroAlabanzas />
        <InstallAppBanner />
      </AuthProvider>
    </ThemeProvider>
  );
}

export default App;

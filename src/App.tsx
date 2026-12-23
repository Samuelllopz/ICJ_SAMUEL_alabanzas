import { ThemeProvider } from './context/ThemeContext';
import { AuthProvider } from './context/AuthContext';
import Navbar from './components/Navbar';
import LibroAlabanzas from './pages/LibroAlabanzas';

function App() {
  return (
    <ThemeProvider>
      <AuthProvider>
        <Navbar />
        <LibroAlabanzas />
      </AuthProvider>
    </ThemeProvider>
  );
}

export default App;

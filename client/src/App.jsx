import { BrowserRouter } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import AppRoutes from './routes/AppRoutes';
// import { ThemeProvider } from './context/ThemeContext';

export default function App() {
  return (
    <BrowserRouter>
    {/* <ThemeProvider> */}
      <AuthProvider>
        <AppRoutes />
      </AuthProvider>
      {/* </ThemeProvider> */}
    </BrowserRouter>
  );
}
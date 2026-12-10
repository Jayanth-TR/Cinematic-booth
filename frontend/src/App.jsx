import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { ThemeProvider, createTheme } from '@mui/material/styles';
import CssBaseline from '@mui/material/CssBaseline';
import UsersGallery from './components/UsersGallery';
import GenderSelection from './components/GenderSelection';
import CameraScanner from './components/CameraScanner';
import TemplateSelection from './components/TemplateSelection';
import LoadingSequence from './components/LoadingSequence';
import ResultScreen from './components/ResultScreen';
import PrintGallery from './components/PrintGallery';
import KioskWrapper from './components/KioskWrapper';
import './index.css';

const theme = createTheme({
  palette: {
    mode: 'dark',
    primary: {
      main: '#C89B3C',
      light: '#DFB75B',
      dark: '#9E7827',
    },
    secondary: {
      main: '#FFFFFF',
      light: '#FFFFFF',
      dark: '#E5E5E5',
    },
    background: {
      default: '#18110D',
      paper: '#241A14',
    },
    text: {
      primary: '#F7EFE6',
      secondary: '#B8A394',
    },
  },
  typography: {
    fontFamily: 'Arial, Helvetica, sans-serif',
    fontSize: 14,
    h1: { fontFamily: 'Arial, Helvetica, sans-serif', fontWeight: 700 },
    h2: { fontFamily: 'Arial, Helvetica, sans-serif', fontWeight: 700, fontSize: '2.25rem' },
    h3: { fontFamily: 'Arial, Helvetica, sans-serif', fontWeight: 700, fontSize: '1.75rem' },
    h4: { fontFamily: 'Arial, Helvetica, sans-serif', fontWeight: 700, fontSize: '1.35rem' },
    h5: { fontFamily: 'Arial, Helvetica, sans-serif', fontWeight: 700, fontSize: '1.05rem' },
    h6: { fontFamily: 'Arial, Helvetica, sans-serif', fontWeight: 700, fontSize: '0.95rem' },
    body1: { fontFamily: 'Arial, Helvetica, sans-serif', fontSize: '0.95rem' },
    body2: { fontFamily: 'Arial, Helvetica, sans-serif', fontSize: '0.85rem' },
    subtitle1: { fontFamily: 'Arial, Helvetica, sans-serif', fontSize: '0.95rem' },
  },
  spacing: 8,
  components: {
    MuiButton: {
      styleOverrides: {
        root: {
          fontFamily: 'Arial, Helvetica, sans-serif',
          textTransform: 'none',
          letterSpacing: '0.2px',
          borderRadius: 6,
          fontWeight: 700,
        },
        contained: {
          backgroundColor: '#FFFFFF',
          color: '#18110D',
          boxShadow: 'none',
          '&:hover': {
            backgroundColor: '#EDE6DF',
            boxShadow: 'none',
          },
        },
        outlined: {
          borderColor: 'rgba(255, 255, 255, 0.45)',
          color: '#FFFFFF',
          '&:hover': {
            borderColor: '#FFFFFF',
            backgroundColor: 'rgba(255, 255, 255, 0.08)',
          },
        },
      },
    },
  },
});

function App() {
  return (
    <ThemeProvider theme={theme}>
      <CssBaseline />
      <Router>
        <KioskWrapper>
          <Routes>
            <Route path="/" element={<UsersGallery />} />
            <Route path="/users" element={<UsersGallery />} />
            <Route path="/select-gender" element={<GenderSelection />} />
            <Route path="/select-template" element={<TemplateSelection />} />
            <Route path="/scan" element={<CameraScanner />} />
            <Route path="/loading" element={<LoadingSequence />} />
            <Route path="/result" element={<ResultScreen />} />
            <Route path="/print" element={<PrintGallery />} />
            <Route path="/dashboard" element={<PrintGallery />} />
          </Routes>
        </KioskWrapper>
      </Router>
    </ThemeProvider>
  );
}

export default App;

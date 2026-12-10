import React, { useRef, useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Box, Typography, Button } from '@mui/material';
import { ArrowLeft, Camera, RefreshCw, Upload } from 'lucide-react';
import { fetchLatestDslrImage } from '../services/apiService';

const compressImage = (base64Str, maxWidth = 1024, maxHeight = 1024, quality = 0.92) => {
  return new Promise((resolve) => {
    const img = new Image();
    img.src = base64Str;
    img.onload = () => {
      let width = img.width;
      let height = img.height;

      if (width > height) {
        if (width > maxWidth) {
          height = Math.round((height * maxWidth) / width);
          width = maxWidth;
        }
      } else {
        if (height > maxHeight) {
          width = Math.round((width * maxHeight) / height);
          height = maxHeight;
        }
      }

      const canvas = document.createElement('canvas');
      canvas.width = width;
      canvas.height = height;
      const ctx = canvas.getContext('2d');
      ctx.drawImage(img, 0, 0, width, height);
      resolve(canvas.toDataURL('image/jpeg', quality));
    };
  });
};

export default function CameraScanner() {
  const navigate = useNavigate();
  const fileInputRef = useRef(null);
  const baselineRef = useRef(null);
  const [image, setImage] = useState(null);
  const [dslrFilename, setDslrFilename] = useState('');
  const [statusText, setStatusText] = useState('Waiting for new DSLR photo in dslr/ folder...');
  const [hasExistingDslr, setHasExistingDslr] = useState(false);

  useEffect(() => {
    let active = true;

    const initAndPoll = async () => {
      try {
        const initial = await fetchLatestDslrImage(false);
        if (!active) return;
        if (initial?.found) {
          baselineRef.current = `${initial.filename}:${initial.mtime}`;
          setHasExistingDslr(true);
        } else {
          baselineRef.current = null;
          setHasExistingDslr(false);
        }
      } catch (err) {
        console.warn('DSLR initial check failed:', err);
      }
    };

    initAndPoll();

    const timer = setInterval(async () => {
      if (!active || image) return;
      try {
        const latest = await fetchLatestDslrImage(false);
        if (!active || !latest?.found) return;
        setHasExistingDslr(true);
        const sig = `${latest.filename}:${latest.mtime}`;
        if (sig !== baselineRef.current) {
          const full = await fetchLatestDslrImage(true);
          if (!active || !full?.found || !full.base64Image) return;
          baselineRef.current = sig;
          setImage(full.base64Image);
          setDslrFilename(full.filename);
          setStatusText(`Loaded DSLR capture: ${full.filename}`);
        }
      } catch {
        // Ignore transient polling errors
      }
    }, 1500);

    return () => {
      active = false;
      clearInterval(timer);
    };
  }, [image]);

  const handleUseLatestDslr = async () => {
    try {
      const latest = await fetchLatestDslrImage(true);
      if (latest?.found && latest.base64Image) {
        baselineRef.current = `${latest.filename}:${latest.mtime}`;
        setImage(latest.base64Image);
        setDslrFilename(latest.filename);
        setStatusText(`Loaded DSLR capture: ${latest.filename}`);
      } else {
        setStatusText('No photo found in dslr/ folder yet.');
      }
    } catch (err) {
      console.error('Failed to fetch latest DSLR photo:', err);
      setStatusText('Could not reach backend to read dslr/ folder.');
    }
  };

  const handleFileUpload = (event) => {
    const file = event.target.files[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = async () => {
        const originalBase64 = reader.result;
        const compressed = await compressImage(originalBase64);
        setImage(compressed);
        setDslrFilename(file.name);
        setStatusText(`Uploaded: ${file.name}`);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleRetake = async () => {
    setImage(null);
    setDslrFilename('');
    setStatusText('Waiting for new DSLR photo in dslr/ folder...');
    try {
      const latest = await fetchLatestDslrImage(false);
      if (latest?.found) {
        baselineRef.current = `${latest.filename}:${latest.mtime}`;
      }
    } catch {
      // ignore
    }
  };

  const handleConfirm = () => {
    sessionStorage.setItem('scannedImage', image);
    navigate('/loading');
  };

  const selectedTheme = JSON.parse(sessionStorage.getItem('selectedTheme') || '{}');

  return (
    <Box
      sx={{
        width: '100%',
        minHeight: '100dvh',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        position: 'relative',
        px: { xs: 2, sm: 3 },
        py: { xs: 2, sm: 3 },
        boxSizing: 'border-box',
        overflowX: 'hidden',
        overflowY: 'auto',
      }}
    >
      <div className="cinema-bg" />

      <Box sx={{ width: '100%', maxWidth: 960, display: 'flex', justifyContent: 'flex-start', zIndex: 10, mb: 1 }}>
        <Button
          startIcon={<ArrowLeft size={16} />}
          onClick={() => navigate('/select-template')}
          sx={{ color: '#FFFFFF', '&:hover': { bgcolor: 'rgba(255, 255, 255, 0.08)' } }}
        >
          Change Theme
        </Button>
      </Box>

      <Box sx={{ flex: 1, width: '100%', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', zIndex: 10 }}>
        <Box sx={{ textAlign: 'center', mb: { xs: 2, sm: 3 } }}>
          <Typography
            variant="h3"
            sx={{
              color: '#F7EFE6',
              fontWeight: 700,
              fontSize: { xs: '1.45rem', sm: '1.9rem' },
            }}
          >
            DSLR Camera Capture
          </Typography>
          <Typography variant="subtitle1" sx={{ color: '#B8A394', mt: 0.6, fontSize: { xs: '0.85rem', sm: '0.95rem' } }}>
            {selectedTheme?.title ? `Theme: ${selectedTheme.title}` : 'Take a photo on the DSLR camera.'}
          </Typography>
        </Box>

        <Box
          sx={{
            position: 'relative',
            width: '100%',
            maxWidth: { xs: 360, sm: 460 },
            aspectRatio: '2 / 3',
            maxHeight: '55dvh',
            border: '2px solid #C89B3C',
            borderRadius: 2,
            overflow: 'hidden',
            bgcolor: 'rgba(36, 26, 20, 0.88)',
            backdropFilter: 'blur(8px)',
            boxShadow: '0 12px 32px rgba(0, 0, 0, 0.45)',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            p: image ? 0 : 3,
            textAlign: 'center',
            boxSizing: 'border-box',
          }}
        >
          {!image ? (
            <>
              <Box
                sx={{
                  width: 64,
                  height: 64,
                  borderRadius: '50%',
                  bgcolor: '#18110D',
                  border: '1px solid #C89B3C',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  color: '#C89B3C',
                  mb: 2,
                }}
              >
                <Camera size={28} />
              </Box>
              <Typography variant="h6" sx={{ color: '#F7EFE6', fontWeight: 700, mb: 1 }}>
                Ready for DSLR Shot
              </Typography>
              <Typography variant="body2" sx={{ color: '#B8A394', maxWidth: 280, lineHeight: 1.5 }}>
                {statusText}
              </Typography>
              <Typography variant="caption" sx={{ color: '#C89B3C', mt: 1.5, display: 'block' }}>
                Watching folder: dslr/
              </Typography>
            </>
          ) : (
            <img
              src={image}
              alt={dslrFilename || 'DSLR Capture'}
              style={{ width: '100%', height: '100%', objectFit: 'contain', backgroundColor: '#18110D' }}
            />
          )}
        </Box>

        <Box sx={{ mt: { xs: 3, sm: 4 }, display: 'flex', gap: 2, flexWrap: 'wrap', justifyContent: 'center', width: '100%', maxWidth: 520 }}>
          {!image ? (
            <>
              {hasExistingDslr && (
                <Button
                  variant="contained"
                  startIcon={<RefreshCw size={17} />}
                  onClick={handleUseLatestDslr}
                  sx={{
                    bgcolor: '#FFFFFF',
                    color: '#18110D',
                    fontWeight: 700,
                    px: 3,
                    py: 1.15,
                    '&:hover': { bgcolor: '#EDE6DF' },
                  }}
                >
                  Use Latest DSLR Photo
                </Button>
              )}
              <input
                type="file"
                accept="image/*"
                ref={fileInputRef}
                style={{ display: 'none' }}
                onChange={handleFileUpload}
              />
              <Button
                variant="outlined"
                startIcon={<Upload size={17} />}
                onClick={() => fileInputRef.current.click()}
                sx={{
                  borderColor: 'rgba(255, 255, 255, 0.45)',
                  color: '#FFFFFF',
                  px: 3,
                  py: 1.15,
                  '&:hover': { borderColor: '#FFFFFF', bgcolor: 'rgba(255, 255, 255, 0.08)' },
                }}
              >
                Upload Photo
              </Button>
            </>
          ) : (
            <>
              <Button
                variant="outlined"
                onClick={handleRetake}
                sx={{
                  borderColor: 'rgba(255, 255, 255, 0.45)',
                  color: '#FFFFFF',
                  px: 3,
                  py: 1.15,
                  '&:hover': { borderColor: '#FFFFFF', bgcolor: 'rgba(255, 255, 255, 0.08)' },
                }}
              >
                Retake
              </Button>
              <Button
                variant="contained"
                onClick={handleConfirm}
                sx={{
                  bgcolor: '#FFFFFF',
                  color: '#18110D',
                  fontWeight: 700,
                  px: 3.5,
                  py: 1.15,
                  '&:hover': { bgcolor: '#EDE6DF' },
                }}
              >
                Create Portrait
              </Button>
            </>
          )}
        </Box>
      </Box>
    </Box>
  );
}

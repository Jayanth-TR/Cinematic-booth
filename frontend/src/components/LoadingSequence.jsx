import React, { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { Box, Typography } from '@mui/material';
import { Check } from 'lucide-react';
import { generateFinalImage } from '../services/apiService';

const PROCESS_STEPS = [
  'Removing background...',
  'Preserving facial features...',
  'Adding style...',
  'Adding theme...',
  'Finalizing portrait...',
];

export default function LoadingSequence() {
  const navigate = useNavigate();
  const [stepIndex, setStepIndex] = useState(0);
  const hasRun = useRef(false);
  const selectedTheme = JSON.parse(sessionStorage.getItem('selectedTheme') || '{}');

  useEffect(() => {
    const interval = setInterval(() => {
      setStepIndex((prev) => (prev < PROCESS_STEPS.length - 1 ? prev + 1 : prev));
    }, 2000);
    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    if (hasRun.current) return;
    hasRun.current = true;
    sessionStorage.removeItem('generationError');

    const processPoster = async () => {
      try {
        const image = sessionStorage.getItem('scannedImage');
        const theme = JSON.parse(sessionStorage.getItem('selectedTheme') || '{}');
        const userName = sessionStorage.getItem('userName') || '';
        const userPhone = sessionStorage.getItem('userPhone') || '';
        const userGender = sessionStorage.getItem('userGender') || 'Male';
        const guestId = sessionStorage.getItem('guestId');

        const result = await generateFinalImage(image, theme, userName, userGender, userPhone, guestId);

        sessionStorage.setItem('finalImageUrl', result.imageUrl);
        sessionStorage.setItem('cloudinaryUrl', result.cloudinaryUrl || '');
        sessionStorage.setItem('qrCodeUrl', result.qrCodeUrl || '');
        sessionStorage.setItem('generatedPrompt', theme.title || '');
        sessionStorage.setItem('tokenUsage', JSON.stringify(result.usage || {}));

        navigate('/result');
      } catch (error) {
        console.error('Poster Generation Error:', error);
        sessionStorage.setItem('generationError', error?.response?.data?.detail || error.message || 'Generation failed.');
        navigate('/result');
      }
    };

    processPoster();
  }, [navigate]);

  return (
    <Box
      sx={{
        width: '100%',
        minHeight: '100dvh',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        position: 'relative',
        overflowX: 'hidden',
        px: { xs: 2, sm: 3 },
        py: 3,
        boxSizing: 'border-box',
      }}
    >
      <div className="cinema-bg" />

      <Box
        sx={{
          zIndex: 2,
          width: '100%',
          maxWidth: '400px',
          p: { xs: 3, sm: 4 },
          bgcolor: 'rgba(36, 26, 20, 0.88)',
          backdropFilter: 'blur(8px)',
          border: '1px solid rgba(200, 155, 60, 0.35)',
          borderRadius: 2,
          boxShadow: '0 12px 32px rgba(0, 0, 0, 0.35)',
          boxSizing: 'border-box',
        }}
      >
        {selectedTheme?.movie && (
          <Typography
            variant="caption"
            sx={{
              color: '#C89B3C',
              fontWeight: 700,
              letterSpacing: '1px',
              textTransform: 'uppercase',
              display: 'block',
              mb: 0.75,
            }}
          >
            {selectedTheme.movie}
          </Typography>
        )}

        <Typography
          variant="h5"
          sx={{
            color: '#F7EFE6',
            fontWeight: 700,
            mb: 3,
          }}
        >
          Creating Your Portrait
        </Typography>

        <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1.75 }}>
          {PROCESS_STEPS.map((label, idx) => {
            const isDone = idx < stepIndex;
            const isActive = idx === stepIndex;

            return (
              <Box
                key={label}
                sx={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: 1.5,
                  py: 0.4,
                }}
              >
                <Box
                  sx={{
                    width: 22,
                    height: 22,
                    borderRadius: '50%',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    flexShrink: 0,
                    bgcolor: isDone ? '#C89B3C' : 'transparent',
                    border: isDone
                      ? '1px solid #C89B3C'
                      : isActive
                        ? '2px solid #F7EFE6'
                        : '1px solid #463327',
                    color: '#18110D',
                    fontSize: '0.72rem',
                    fontWeight: 700,
                  }}
                >
                  {isDone ? <Check size={13} strokeWidth={3} /> : null}
                </Box>

                <Typography
                  variant="body1"
                  sx={{
                    fontWeight: isActive ? 700 : 400,
                    color: isDone ? '#C89B3C' : isActive ? '#F7EFE6' : '#B8A394',
                    fontSize: '0.95rem',
                  }}
                >
                  {label}
                </Typography>
              </Box>
            );
          })}
        </Box>
      </Box>
    </Box>
  );
}

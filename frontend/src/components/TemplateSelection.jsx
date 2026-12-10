import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Box, Typography, Button, Card, CardContent, ToggleButton, ToggleButtonGroup } from '@mui/material';
import { ArrowLeft, Music, Compass, Shield, Heart } from 'lucide-react';

export const TOLLYWOOD_TEMPLATES = [
  {
    id: 'rrr-naatu',
    movie: 'RRR',
    title: 'RRR — Naatu Naatu Dance',
    themeLabel: 'Naatu Naatu Dance Theme',
    tagline: 'Iconic hook step at the neoclassical palace courtyard.',
    posters: {
      Male: '/posters/male/rrr-naatu.jpg',
      Female: '/posters/female/rrr-naatu.jpg',
    },
    accentColor: '#C89B3C',
    Icon: Music,
    prompts: {
      Male: 'Keep the exact face and identity of the person in the uploaded image. A vibrant, joyful medium-full cinematic portrait of [subject from reference photo] performing the energetic Naatu Naatu dance hook step with their face clearly visible and facing forward. He is dressed in 1920s British-era formal attire with a crisp cream button-down shirt with rolled-up sleeves, brown suspenders, pleated trousers, and leather dress shoes, kicking up dust on a gravel courtyard. Behind him is a grand neoclassical white palace with columns, seated British officers applauding at garden tables, and traditional Indian dhol drummers. Bright natural sunlight, dynamic motion, photorealistic, 4x6 portrait aspect ratio.',
      Female: 'Keep the exact face and identity of the person in the uploaded image. A vibrant, joyful medium-full cinematic portrait of [subject from reference photo] performing the energetic Naatu Naatu dance hook step with her face clearly visible and facing forward. She is dressed in 1920s period celebration attire—a crisp cream tailored blouse with rolled-up sleeves, brown suspenders, high-waisted pleated trousers, and vintage leather shoes, kicking up dust on a gravel courtyard. Behind her is a grand neoclassical white palace with columns, seated British officers applauding at garden tables, and traditional Indian dhol drummers. Bright natural sunlight, dynamic motion, photorealistic, 4x6 portrait aspect ratio.',
    },
  },
  {
    id: 'jurassic-park',
    movie: 'Jurassic Park',
    title: 'Jurassic Park — Dinosaur Adventure',
    themeLabel: 'Dinosaur Adventure Theme',
    tagline: 'Prehistoric rainforest with a T-Rex and Ford Explorer.',
    posters: {
      Male: '/posters/male/jurassic-park.jpg',
      Female: '/posters/female/jurassic-park.jpg',
    },
    accentColor: '#C89B3C',
    Icon: Compass,
    prompts: {
      Male: 'Keep the exact face and identity of the person in the uploaded image. A thrilling, cinematic adventure portrait of [subject from reference photo] inspired by the movie Jurassic Park. He is wearing 1990s explorer attire—a rugged khaki button-up shirt with rolled-up sleeves, a dark utility vest, cargo trousers, a leather belt, and muddy hiking boots—holding a glowing red emergency flare. Standing in a dense, misty prehistoric tropical rainforest next to a muddy, rain-splattered classic green-and-yellow Jurassic Park Ford Explorer, with a towering Tyrannosaurus Rex emerging from the jungle ferns in the background. Dramatic stormy lighting, rain droplets, atmospheric fog, photorealistic, 4x6 portrait aspect ratio.',
      Female: 'Keep the exact face and identity of the person in the uploaded image. A thrilling, cinematic adventure portrait of [subject from reference photo] inspired by the movie Jurassic Park. She is wearing 1990s explorer attire—a rugged khaki button-up shirt with rolled-up sleeves, a dark utility vest, cargo trousers, a leather belt, and muddy hiking boots—holding a glowing red emergency flare. Standing in a dense, misty prehistoric tropical rainforest next to a muddy, rain-splattered classic green-and-yellow Jurassic Park Ford Explorer, with a towering Tyrannosaurus Rex emerging from the jungle ferns in the background. Dramatic stormy lighting, rain droplets, atmospheric fog, photorealistic, 4x6 portrait aspect ratio.',
    },
  },
  {
    id: 'avengers-endgame',
    movie: 'Avengers: Endgame',
    title: 'Avengers: Endgame — Portal & Assemble',
    themeLabel: 'Portal & Avengers Assemble Theme',
    tagline: 'Step through the golden portal into the Endgame battlefield.',
    posters: {
      Male: '/posters/male/avengers-endgame.jpg',
      Female: '/posters/female/avengers-endgame.jpg',
    },
    accentColor: '#C89B3C',
    Icon: Shield,
    prompts: {
      Male: 'Keep the exact face and identity of the person in the uploaded image. An epic, cinematic superhero movie poster shot of [subject from reference photo] stepping through a glowing, spinning golden-orange Doctor Strange spark portal into the iconic Avengers: Endgame "Avengers Assemble" battlefield. He is wearing battle-damaged, weathered futuristic nano-tech armor with glowing blue arc-reactor accents, standing in a heroic ready-for-battle stance right in front of the large circular golden spark portal. Behind him stretches the massive ruined Endgame battlefield under a smoky, dramatic sky filled with multiple glowing golden portals in the air, futuristic Wakandan and Ravager aircraft emerging from the portals, and an assembled army of armored superheroes standing ready in formation. Warm golden portal rim lighting, swirling fiery sparks, cinematic VFX style, photorealistic, 4x6 portrait aspect ratio.',
      Female: 'Keep the exact face and identity of the person in the uploaded image. An epic, cinematic superhero movie poster shot of [subject from reference photo] stepping through a glowing, spinning golden-orange Doctor Strange spark portal into the iconic Avengers: Endgame "Avengers Assemble" battlefield. She is wearing battle-damaged, weathered futuristic nano-tech armor with glowing blue arc-reactor accents, standing in a heroic ready-for-battle stance right in front of the large circular golden spark portal. Behind her stretches the massive ruined Endgame battlefield under a smoky, dramatic sky filled with multiple glowing golden portals in the air, futuristic Wakandan and Ravager aircraft emerging from the portals, and an assembled army of armored superheroes standing ready in formation. Warm golden portal rim lighting, swirling fiery sparks, cinematic VFX style, photorealistic, 4x6 portrait aspect ratio.',
    },
  },
  {
    id: 'ddlj',
    movie: 'DDLJ',
    title: 'DDLJ — Swiss Alps Mountains',
    themeLabel: 'Swiss Alps Mountains Theme',
    tagline: 'Classic 90s romance in the snow-covered Swiss Alps.',
    posters: {
      Male: '/posters/male/ddlj.jpg',
      Female: '/posters/female/ddlj.jpg',
    },
    accentColor: '#C89B3C',
    Icon: Heart,
    prompts: {
      Male: 'Keep the exact face and identity of the person in the uploaded image. A classic 90s Bollywood romantic cinema portrait of [subject from reference photo] inspired by Dilwale Dulhania Le Jayenge in the Swiss Alps. He is wearing a vintage black leather biker jacket over a crisp white t-shirt, aviator sunglasses tucked into his collar, blue denim jeans, and sturdy winter boots, holding a classic wooden mandolin. Standing on a bright, snow-covered alpine slope surrounded by lush green pine trees and towering, jagged snow-capped mountain peaks under a clear blue sky. Crisp natural sunlight, nostalgic film grain, photorealistic, 4x6 portrait aspect ratio.',
      Female: 'Keep the exact face and identity of the person in the uploaded image. A classic 90s Bollywood romantic cinema portrait of [subject from reference photo] inspired by Dilwale Dulhania Le Jayenge in the Swiss Alps. She is wearing a stylish vintage winter jacket over a crisp white knit sweater, aviator sunglasses tucked into her collar, blue denim jeans, and sturdy winter boots, holding a classic wooden mandolin. Standing on a bright, snow-covered alpine slope surrounded by lush green pine trees and towering, jagged snow-capped mountain peaks under a clear blue sky. Crisp natural sunlight, nostalgic film grain, photorealistic, 4x6 portrait aspect ratio.',
    },
  },
];

function TemplateCard({ tpl, gender, onSelect }) {
  const [imgFailed, setImgFailed] = useState(false);
  const Icon = tpl.Icon;
  const posterUrl = tpl.posters?.[gender] || tpl.posters?.Male;

  return (
    <Card
      onClick={() => onSelect(tpl)}
      sx={{
        height: '100%',
        cursor: 'pointer',
        borderRadius: 2,
        overflow: 'hidden',
        bgcolor: '#241A14',
        border: '1px solid #463327',
        display: 'flex',
        flexDirection: 'column',
        transition: 'border-color 0.2s ease, transform 0.2s ease',
        '&:hover': {
          borderColor: '#C89B3C',
          transform: 'translateY(-4px)',
        },
      }}
    >
      <Box
        sx={{
          position: 'relative',
          aspectRatio: '2 / 3',
          backgroundColor: '#1C130E',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          overflow: 'hidden',
          borderBottom: '1px solid #463327',
        }}
      >
        {!imgFailed && posterUrl && (
          <img
            key={posterUrl}
            src={posterUrl}
            alt={`${tpl.title} (${gender})`}
            onError={() => setImgFailed(true)}
            style={{
              position: 'absolute',
              inset: 0,
              width: '100%',
              height: '100%',
              objectFit: 'cover',
              objectPosition: 'top center',
            }}
          />
        )}

        {imgFailed && (
          <Box sx={{ textAlign: 'center', px: 2 }}>
            <Box
              sx={{
                width: 52,
                height: 52,
                mx: 'auto',
                borderRadius: '50%',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                bgcolor: '#2C1F17',
                border: '1px solid #C89B3C',
                color: '#C89B3C',
                mb: 1.5,
              }}
            >
              <Icon size={24} />
            </Box>
            <Typography
              sx={{
                fontWeight: 700,
                fontSize: '1.05rem',
                color: '#F7EFE6',
              }}
            >
              {tpl.movie}
            </Typography>
            <Typography
              variant="caption"
              sx={{
                color: '#C89B3C',
                display: 'block',
                mt: 0.3,
              }}
            >
              {tpl.themeLabel}
            </Typography>
          </Box>
        )}
      </Box>

      <CardContent sx={{ p: 2.25, flexGrow: 1, display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
        <Box>
          <Typography
            variant="caption"
            sx={{ color: '#C89B3C', fontWeight: 700, display: 'block', mb: 0.5, textTransform: 'uppercase' }}
          >
            {tpl.movie}
          </Typography>
          <Typography
            variant="h6"
            sx={{
              fontWeight: 700,
              fontSize: '1rem',
              color: '#F7EFE6',
              mb: 0.6,
            }}
          >
            {tpl.title}
          </Typography>
          <Typography
            variant="body2"
            sx={{
              color: '#B8A394',
              fontSize: '0.84rem',
              lineHeight: 1.45,
            }}
          >
            {tpl.tagline}
          </Typography>
        </Box>

        <Button
          fullWidth
          variant="contained"
          size="small"
          sx={{
            mt: 2,
            bgcolor: '#FFFFFF',
            color: '#18110D',
            fontWeight: 700,
            py: 0.9,
            '&:hover': {
              bgcolor: '#EDE6DF',
            },
          }}
        >
          Select Theme
        </Button>
      </CardContent>
    </Card>
  );
}

export default function TemplateSelection() {
  const navigate = useNavigate();
  const userName = sessionStorage.getItem('userName') || 'Guest';
  const [userGender, setUserGender] = useState(sessionStorage.getItem('userGender') || 'Male');

  const handleGenderChange = (_, val) => {
    if (val) {
      setUserGender(val);
      sessionStorage.setItem('userGender', val);
    }
  };

  const handleSelect = (tpl) => {
    const promptText = tpl.prompts[userGender] || tpl.prompts.Male;
    sessionStorage.setItem(
      'selectedTheme',
      JSON.stringify({
        id: tpl.id,
        movie: tpl.movie,
        title: tpl.title,
        desc: tpl.themeLabel,
        prompt: promptText,
      })
    );
    navigate('/scan');
  };

  return (
    <Box
      sx={{
        width: '100%',
        minHeight: '100dvh',
        position: 'relative',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        px: { xs: 2, sm: 3, md: 4 },
        py: { xs: 2, sm: 3 },
        boxSizing: 'border-box',
        overflowX: 'hidden',
        overflowY: 'auto',
      }}
    >
      <div className="cinema-bg" />

      {/* Top Bar */}
      <Box
        sx={{
          width: '100%',
          maxWidth: '1240px',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          flexWrap: 'wrap',
          gap: 1.5,
          zIndex: 5,
          mb: 3,
        }}
      >
        <Button
          startIcon={<ArrowLeft size={16} />}
          onClick={() => navigate('/')}
          sx={{ color: '#FFFFFF', '&:hover': { bgcolor: 'rgba(255, 255, 255, 0.08)' } }}
        >
          Back
        </Button>

        <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, flexWrap: 'wrap' }}>
          <Typography variant="body2" sx={{ color: '#B8A394' }}>
            Guest: <strong style={{ color: '#F7EFE6' }}>{userName}</strong>
          </Typography>
          <ToggleButtonGroup
            value={userGender}
            exclusive
            size="small"
            onChange={handleGenderChange}
            sx={{
              '& .MuiToggleButton-root': {
                color: '#B8A394',
                borderColor: '#463327',
                bgcolor: '#241A14',
                fontWeight: 700,
                textTransform: 'none',
                px: 2,
                py: 0.45,
                '&.Mui-selected': {
                  color: '#18110D',
                  bgcolor: '#C89B3C',
                  borderColor: '#C89B3C',
                  '&:hover': { bgcolor: '#DFB75B' },
                },
              },
            }}
          >
            <ToggleButton value="Male">Male</ToggleButton>
            <ToggleButton value="Female">Female</ToggleButton>
          </ToggleButtonGroup>
        </Box>
      </Box>

      {/* Header */}
      <Box sx={{ textAlign: 'center', zIndex: 5, mb: 3.5, maxWidth: 640 }}>
        <Typography
          variant="h3"
          sx={{
            fontWeight: 700,
            color: '#F7EFE6',
            fontSize: { xs: '1.5rem', sm: '2rem' },
            mb: 0.8,
          }}
        >
          Select a Movie Theme
        </Typography>
        <Typography variant="body1" sx={{ color: '#B8A394' }}>
          Choose one of the 4 themes below, then take your photo.
        </Typography>
      </Box>

      {/* 4 Template Cards Grid */}
      <Box
        sx={{
          width: '100%',
          maxWidth: '1240px',
          zIndex: 5,
          display: 'grid',
          gridTemplateColumns: {
            xs: '1fr',
            sm: 'repeat(2, 1fr)',
            lg: 'repeat(4, 1fr)',
          },
          gap: 2.5,
          pb: 4,
        }}
      >
        {TOLLYWOOD_TEMPLATES.map((tpl) => (
          <TemplateCard key={tpl.id} tpl={tpl} gender={userGender} onSelect={handleSelect} />
        ))}
      </Box>
    </Box>
  );
}

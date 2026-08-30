import { useEffect, useMemo, useState } from 'react';
import Particles from '@tsparticles/react';
import { tsParticles } from '@tsparticles/engine';
import { loadSlim } from '@tsparticles/slim';

function ParticleBackground() {
  const [isReady, setIsReady] = useState(false);

  useEffect(() => {
    let isMounted = true;

    loadSlim(tsParticles).then(() => {
      if (isMounted) {
        setIsReady(true);
      }
    });

    return () => {
      isMounted = false;
    };
  }, []);

  const options = useMemo(
    () => ({
      autoPlay: true,
      background: {
        color: {
          value: '#000000'
        },
        opacity: 0
      },
      detectRetina: true,
      fullScreen: {
        enable: false
      },
      fpsLimit: 55,
      interactivity: {
        events: {
          onClick: {
            enable: false
          },
          onHover: {
            enable: false
          },
          resize: {
            enable: true
          }
        }
      },
      particles: {
        color: {
          value: '#FFFFFF'
        },
        links: {
          blink: false,
          color: '#FFFFFF',
          consent: false,
          distance: 210,
          enable: true,
          opacity: 0.5,
          shadow: {
            blur: 12,
            color: '#FFFFFF',
            enable: true
          },
          triangles: {
            enable: false
          },
          width: 1.2,
          warp: false
        },
        move: {
          direction: 'none',
          enable: true,
          noise: {
            enable: true,
            delay: {
              value: 0.9
            }
          },
          outModes: {
            default: 'bounce'
          },
          random: true,
          speed: {
            min: 0.34,
            max: 0.72
          },
          straight: false,
          trail: {
            enable: false
          }
        },
        number: {
          density: {
            enable: true,
            area: 760
          },
          limit: {
            mode: 'delete',
            value: 150
          },
          value: 140
        },
        opacity: {
          value: {
            min: 0.7,
            max: 0.9
          },
          animation: {
            enable: true,
            speed: 0.75,
            sync: false
          }
        },
        shape: {
          type: 'circle'
        },
        size: {
          value: {
            min: 1.4,
            max: 3.4
          },
          animation: {
            enable: true,
            speed: 1,
            sync: false
          }
        }
      },
      pauseOnBlur: true,
      pauseOnOutsideViewport: true
    }),
    []
  );

  if (!isReady) {
    return null;
  }

  return (
    <Particles
      className="pointer-events-none fixed inset-0 z-0 opacity-95"
      id="travelmind-particles"
      options={options}
    />
  );
}

export default ParticleBackground;

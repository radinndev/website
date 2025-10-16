import { Store } from 'lucide-react';

interface NavbarProps {
  onNavigate: (page: string) => void;
  currentPage: string;
}

export default function Navbar({ onNavigate, currentPage }: NavbarProps) {
  const smoothScroll = (targetPosition: number) => {
    const startPosition = window.pageYOffset;
    const distance = targetPosition - startPosition;
    const duration = 1500;
    let start: number | null = null;

    const easeInOutCubic = (t: number): number => {
      return t < 0.5
        ? 4 * t * t * t
        : (t - 1) * (2 * t - 2) * (2 * t - 2) + 1;
    };

    const animation = (currentTime: number) => {
      if (start === null) start = currentTime;
      const timeElapsed = currentTime - start;
      const progress = Math.min(timeElapsed / duration, 1);
      const ease = easeInOutCubic(progress);

      window.scrollTo(0, startPosition + distance * ease);

      if (timeElapsed < duration) {
        requestAnimationFrame(animation);
      }
    };

    requestAnimationFrame(animation);
  };

  const handleFeaturesClick = () => {
    if (currentPage !== 'home') {
      onNavigate('home');
      setTimeout(() => {
        const featuresElement = document.getElementById('features');
        if (featuresElement) {
          smoothScroll(featuresElement.offsetTop - 90);
        }
      }, 100);
    } else {
      const featuresElement = document.getElementById('features');
      if (featuresElement) {
        smoothScroll(featuresElement.offsetTop - 90);
      }
    }
  };

  const handleTosClick = () => {
    onNavigate('tos');
    smoothScroll(0);
  };

  return (
    <nav className="fixed top-0 left-0 right-0 z-50 bg-[rgb(21,19,24)] border-b border-[rgb(32,31,37)]">
      <div className="max-w-7xl mx-auto px-6 h-[90px] flex items-center justify-between">
        {/* Logo */}
        <div className="flex items-center cursor-pointer" onClick={() => onNavigate('home')}>
          <img src="/image.png" alt="Logo" className="h-8" />
        </div>

        {/* Center Links */}
        <div className="flex items-center gap-8">
          <button
            onClick={handleFeaturesClick}
            className="text-[rgb(128,128,128)] text-[14px] font-medium hover:text-[rgb(75,70,175)] transition-colors duration-300"
          >
            Features
          </button>
          <button
            onClick={handleTosClick}
            className="text-[rgb(128,128,128)] text-[14px] font-medium hover:text-[rgb(75,70,175)] transition-colors duration-300"
          >
            ToS
          </button>
        </div>

        {/* Dashboard Button */}
        <button
          onClick={() => onNavigate('dashboard')}
          className="bg-[rgb(75,70,175)] hover:bg-[rgb(50,46,116)] text-white text-[14px] font-medium px-6 h-[41px] rounded-lg transition-colors duration-300"
        >
          Dashboard
        </button>
      </div>
    </nav>
  );
}
